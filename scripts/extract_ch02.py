#!/usr/bin/env python3
"""
Read-only extractor for Chapter 02 (SEAB H2 Physics 9478).
Reads directly from ../../ch02/c02_*.py into web-beta/src/data/ch02.json
without modifying or writing any files (not even __pycache__) in ch02/.
"""
import sys
sys.dont_write_bytecode = True

import os
import re
import json

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
CH02_DIR = os.path.join(ROOT, "ch02")
OUT_PATH = os.path.join(os.path.dirname(__file__), "..", "src", "data", "ch02.json")

sys.path.insert(0, CH02_DIR)

import ch02_lib
from ch02_numbers import S


def parse_md_table(text: str):
    """Parse a markdown pipe table into list of row cell lists (excluding header & separator)."""
    lines = [ln.strip() for ln in text.splitlines() if ln.strip().startswith("|")]
    if len(lines) < 3:
        return []
    rows = []
    for ln in lines[2:]:
        # split by | ignoring leading/trailing |
        cells = [c.strip() for c in ln.strip("|").split("|")]
        rows.append(cells)
    return rows


def extract_m1():
    ch02_lib.WS.clear()
    ch02_lib.KEY.clear()
    ch02_lib.ANS.clear()
    import c02_m1

    ws_full = "\n".join(ch02_lib.WS)
    key_full = "\n".join(ch02_lib.KEY)

    # Radar intro
    m_radar = re.search(r"::: radar\n(.*?)\n:::", ws_full, re.S)
    radar_text = m_radar.group(1).strip() if m_radar else ""
    radar_lines = radar_text.splitlines()
    radar_intro = radar_lines[0].strip() if radar_lines else ""
    exam_focus = []
    for ln in radar_lines[1:]:
        m = re.match(r"^- \*\*(.+?):\*\*\s*(.+)$", ln.strip())
        if m:
            exam_focus.append({"paper": m.group(1).strip(), "focus": m.group(2).strip()})

    # Mark codes & numbers from key_full
    mark_codes = []
    for m in re.finditer(r"^- \[([A-Z]1)\]\s+\*\*(.+?)\*\*:\s*(.+)$", key_full, re.M):
        mark_codes.append({
            "code": m.group(1),
            "name": m.group(2).strip(),
            "description": m.group(3).strip(),
        })
    m_num = re.search(r"\*\*Numbers\.\*\*\s*(.+)", key_full)
    numbers_conv = m_num.group(1).strip() if m_num else ""

    # Section 1.1 Learning Outcomes
    m_lo = re.search(r"## 1\.1 Learning outcomes at a glance(.*?)(?=## 1\.2)", ws_full, re.S)
    lo_rows = parse_md_table(m_lo.group(1)) if m_lo else []
    learning_outcomes = []
    for r in lo_rows:
        if len(r) >= 3:
            learning_outcomes.append({
                "id": r[0].strip(),
                "code": r[1].split()[0].strip("* "),
                "description": re.sub(r"^\*\*[^*]+\*\*\s*", "", r[1]).strip(),
                "testedIn": [x.strip() for x in r[2].split(";") if x.strip()],
            })

    # Section 1.2 Must Master vs Safely Ignore
    m_mm = re.search(r"## 1\.2 Must master vs safely ignore(.*?)(?=## 1\.3)", ws_full, re.S)
    mm_rows = parse_md_table(m_mm.group(1)) if m_mm else []
    must_master = [
        {
            "item": r[0],
            "verdict": r[1].strip("* "),
            "meaning": r[2],
        }
        for r in mm_rows if len(r) >= 3
    ]

    # Section 1.3 Formula Split
    m_fs = re.search(r"## 1\.3 Formula split: given vs must memorise(.*?)(?=## 1\.4)", ws_full, re.S)
    fs_text = m_fs.group(1) if m_fs else ""
    m_fs_note = re.search(r"::: note\n(.*?)\n:::", fs_text, re.S)
    formula_note = m_fs_note.group(1).strip() if m_fs_note else ""
    fs_rows = parse_md_table(fs_text)
    formula_split = [
        {
            "formula": r[0],
            "status": "Given" if "Given" in r[1] else "Must memorise",
            "notes": r[2],
        }
        for r in fs_rows if len(r) >= 3
    ]

    # Definitions
    definitions = [
        {
            "id": f"def-{i+1}",
            "term": term,
            "modelAnswer": S(text).strip(),
            "lines": lines,
        }
        for i, (term, text, lines, _hint) in enumerate(c02_m1.DEFS)
    ]

    return {
        "radarIntro": radar_intro,
        "examFocus": exam_focus,
        "markCodes": mark_codes,
        "numbersConvention": numbers_conv,
        "learningOutcomes": learning_outcomes,
        "mustMaster": must_master,
        "formulaSplitNote": formula_note,
        "formulaSplit": formula_split,
        "definitions": definitions,
    }


def extract_m2():
    ch02_lib.WS.clear()
    ch02_lib.KEY.clear()
    ch02_lib.ANS.clear()

    cyus = []
    orig_cyu = ch02_lib.cyu

    def cap_cyu(title, parts, group):
        cyus.append({
            "title": title,
            "parts": [
                {
                    "label": p["label"],
                    "marks": p["marks"],
                    "prompt": S(p["prompt"]).strip(),
                    "solution": S(p["solution"]).strip(),
                    "finalAnswer": S(p["ans"]).strip(),
                }
                for p in parts
            ],
        })
        return orig_cyu(title, parts, group)

    ch02_lib.cyu = cap_cyu
    try:
        import c02_m2
    finally:
        ch02_lib.cyu = orig_cyu

    ws_full = "\n".join(ch02_lib.WS)
    # Remove module banner
    ws_full = re.sub(r"::: \{\.module .*?\}\n:::\n*", "", ws_full, flags=re.S)
    # Split into 2.1 .. 2.9 sections
    parts = re.split(r"(?=^## 2\.\d )", ws_full, flags=re.M)
    sections = []
    cyu_idx = 0
    for blk in parts:
        blk = blk.strip()
        if not blk.startswith("## 2."):
            continue
        first_line, *rest = blk.splitlines()
        m_hdr = re.match(r"^## (2\.\d)\s+(.+?)\s+—\s+(LO\d+)$", first_line.strip())
        if not m_hdr:
            continue
        sec_id, sec_title, lo = m_hdr.group(1), m_hdr.group(2), m_hdr.group(3)
        body = "\n".join(rest).strip()
        # Strip inline ::: {.cyu ...} ... ::: from body since we store structured cyu
        body = re.sub(r"::: \{\.cyu[\s\S]*?\n:::\s*$", "", body).strip()
        # Note: c02_m2 puts ::: {.cyu ...} with nested ::: {.part ...} ::: inside,
        # so remove everything from ::: {.cyu onward in this section block!
        idx_cyu = body.find("::: {.cyu")
        if idx_cyu != -1:
            body = body[:idx_cyu].strip()
        cyu_obj = cyus[cyu_idx] if cyu_idx < len(cyus) else {"title": "", "parts": []}
        cyu_idx += 1
        sections.append({
            "id": sec_id,
            "lo": lo,
            "title": sec_title,
            "content": body,
            "cyu": cyu_obj,
        })
    return sections


def parse_master_format(radar_text: str, qt_id: str):
    # Normalize QT 2.7 minor typo as instructed: T\,L\sin\theta -> T L \sin\theta
    if qt_id == "QT 2.7":
        radar_text = radar_text.replace(r"$T\,L\sin\theta = \sum W d$", r"$T L \sin\theta = \sum W d$")

    m_spot = re.search(r"\*\*How to Spot It:\*\*\s*(.*?)(?=\n\*\*Step-by-Step Solving Recipe:\*\*)", radar_text, re.S)
    m_recipe = re.search(r"\*\*Step-by-Step Solving Recipe:\*\*\s*(.*?)(?=\n\*\*Standard SEAB Phrasing Template:\*\*)", radar_text, re.S)
    m_seab = re.search(r"\*\*Standard SEAB Phrasing Template:\*\*\s*(.*?)(?=\n\*\*Quick Trap Check:\*\*)", radar_text, re.S)
    m_trap = re.search(r"\*\*Quick Trap Check:\*\*\s*(.*)$", radar_text, re.S)

    how_to_spot = m_spot.group(1).strip() if m_spot else ""

    recipe_raw = m_recipe.group(1).strip() if m_recipe else ""
    recipe = []
    for ln in recipe_raw.splitlines():
        ln = ln.strip()
        m_step = re.match(r"^\d+\.\s+(.*)$", ln)
        if m_step:
            recipe.append(m_step.group(1).strip())

    seab_raw = m_seab.group(1).strip() if m_seab else ""
    seab_items = [s.strip().strip('"') for s in re.split(r'"\s*/\s*"', seab_raw)]
    # Clean any stray leading/trailing quotes
    seab_items = [re.sub(r'^"|"$', '', s).strip() for s in seab_items if s.strip()]

    trap_raw = m_trap.group(1).strip() if m_trap else ""
    # Split (1) ... (2) ...
    traps = [t.strip() for t in re.split(r"\(\d+\)\s*", trap_raw) if t.strip()]

    return {
        "howToSpot": how_to_spot,
        "recipe": recipe,
        "seabPhrasing": seab_items,
        "quickTrapCheck": traps,
    }


def extract_m3():
    import c02_m3intro
    intro_ws = "\n".join(ch02_lib.WS)
    skills_map = {}
    for r in parse_md_table(intro_ws):
        if len(r) >= 4 and r[0].startswith("QT "):
            skills_map[r[0].strip()] = [s.strip() for s in r[2].split(",") if s.strip()]

    qt_modules = [
        "c02_qt21", "c02_qt22", "c02_qt23", "c02_qt24",
        "c02_qt25", "c02_qt26", "c02_qt27", "c02_qt28",
    ]
    qts = []
    for mod_name in qt_modules:
        ch02_lib.WS.clear()
        ch02_lib.KEY.clear()
        captured_qs = []
        orig_q = ch02_lib.question

        def cap_q(id, title, marks, tier, stem, parts, group):
            short_label = id.split()[-1] if " " in id else id
            captured_qs.append({
                "id": id,
                "shortLabel": short_label,
                "title": title,
                "marks": marks,
                "tier": tier,
                "stem": S(stem).strip(),
                "parts": [
                    {
                        "label": p["label"],
                        "marks": p["marks"],
                        **(
                            {"spaceType": "none"}
                            if 'space="none"' in p.get("space", "")
                            else {"spaceType": "grid"}
                            if 'space="grid"' in p.get("space", "")
                            else {}
                        ),
                        "prompt": S(p["prompt"]).strip(),
                        "finalAnswer": S(p["ans"]).strip(),
                        "analysis": S(p["analysis"]).strip(),
                        "strategy": S(p["strategy"]).strip(),
                        "working": S(p["working"]).strip(),
                        "trap": S(p["trap"]).strip(),
                        "takeaway": S(p["takeaway"]).strip(),
                    }
                    for p in parts
                ],
            })
            return orig_q(id, title, marks, tier, stem, parts, group)

        ch02_lib.question = cap_q
        try:
            __import__(mod_name)
        finally:
            ch02_lib.question = orig_q

        ws_text = "\n".join(ch02_lib.WS)
        m_hdr = re.search(r"## (QT 2\.\d)\s+—\s+(.+?)(?:\s+\{\.newpage\})?$", ws_text, re.M)
        qt_id = m_hdr.group(1).strip() if m_hdr else mod_name
        qt_title = m_hdr.group(2).strip() if m_hdr else ""

        m_radar = re.search(r'::: \{\.radar title="Master answering format"\}\n(.*?)\n:::', ws_text, re.S)
        fmt = parse_master_format(m_radar.group(1) if m_radar else "", qt_id)

        qts.append({
            "id": qt_id,
            "slug": qt_id.lower().replace(" ", "-").replace(".", "-"),
            "title": qt_title,
            "skills": skills_map.get(qt_id, []),
            "questionCount": len(captured_qs),
            "totalMarks": sum(q["marks"] for q in captured_qs),
            "format": fmt,
            "questions": captured_qs,
        })

    return qts


def extract_m4():
    ch02_lib.WS.clear()
    ch02_lib.KEY.clear()
    mcqs = []
    structured = []
    orig_mcq = ch02_lib.mcq
    orig_q = ch02_lib.question

    def cap_mcq(id, stem, options, correct, analysis, working, trap, takeaway, ans_note=""):
        working_s = S(working).strip()
        distractors = []
        summary_lines = []
        for ln in working_s.splitlines():
            m_d = re.match(r"^- \*\*([ABCD]) is wrong:\*\*\s*(.+)$", ln.strip())
            if m_d:
                distractors.append({"letter": m_d.group(1), "explanation": m_d.group(2).strip()})
            else:
                summary_lines.append(ln)
        mcqs.append({
            "id": id,
            "marks": 1,
            "stem": S(stem).strip(),
            "options": [
                {"letter": letter, "text": S(opt).strip()}
                for letter, opt in zip(["A", "B", "C", "D"], options)
            ],
            "correct": correct,
            "analysis": S(analysis).strip(),
            "workingSummary": "\n".join(summary_lines).strip(),
            "distractors": distractors,
            "trap": S(trap).strip(),
            "takeaway": S(takeaway).strip(),
        })
        return orig_mcq(id, stem, options, correct, analysis, working, trap, takeaway, ans_note)

    def cap_q(id, title, marks, tier, stem, parts, group):
        structured.append({
            "id": id,
            "shortLabel": id,
            "title": title,
            "marks": marks,
            "tier": tier,
            "stem": S(stem).strip(),
            "parts": [
                {
                    "label": p["label"],
                    "marks": p["marks"],
                    "prompt": S(p["prompt"]).strip(),
                    "finalAnswer": S(p["ans"]).strip(),
                    "analysis": S(p["analysis"]).strip(),
                    "strategy": S(p["strategy"]).strip(),
                    "working": S(p["working"]).strip(),
                    "trap": S(p["trap"]).strip(),
                    "takeaway": S(p["takeaway"]).strip(),
                }
                for p in parts
            ],
        })
        return orig_q(id, title, marks, tier, stem, parts, group)

    ch02_lib.mcq = cap_mcq
    ch02_lib.question = cap_q
    try:
        import c02_m4
    finally:
        ch02_lib.mcq = orig_mcq
        ch02_lib.question = orig_q

    ws_text = "\n".join(ch02_lib.WS)
    m_note = re.search(r"::: note\n(.*?)\n:::", ws_text, re.S)
    intro_note = m_note.group(1).strip() if m_note else ""

    return {
        "introNote": intro_note,
        "mcqs": mcqs,
        "structured": structured[0],
    }


def main():
    m1 = extract_m1()
    m2 = extract_m2()
    m3 = extract_m3()
    m4 = extract_m4()

    data = {
        "chapter": "02",
        "title": "Forces and Moments",
        "syllabus": "SEAB H2 Physics 9478",
        "module1": m1,
        "module2": m2,
        "questionTypes": m3,
        "module4": m4,
    }

    raw_json = json.dumps(data, ensure_ascii=False, indent=2)
    assert "«" not in raw_json and "»" not in raw_json, "Unreplaced «...» token found!"

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        f.write(raw_json + "\n")

    print(f"Wrote {OUT_PATH}")
    print(f"  Definitions: {len(m1['definitions'])}")
    print(f"  Module 2 sections: {len(m2)}")
    print(f"  Question types: {len(m3)}")
    for qt in m3:
        print(f"    {qt['id']}: {qt['questionCount']} Qs, {qt['totalMarks']} marks")
    print(f"  Module 4: {len(m4['mcqs'])} MCQs + {m4['structured']['id']} ({m4['structured']['marks']} marks)")


if __name__ == "__main__":
    main()

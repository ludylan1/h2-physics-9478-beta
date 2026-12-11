import React, { useState, useEffect } from 'react';
import {
  BookOpenCheck,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Filter,
  GraduationCap,
  Layers,
  Radar,
} from 'lucide-react';
import type { Module1Data, Module2Section } from '../types/ch02';
import { InlineRichText, RichContent } from '../components/RichContent';
import { MarksTotalPill } from '../components/MarkBadge';

interface BasicsAndDefsTabProps {
  module1: Module1Data;
  module2: Module2Section[];
}

export const BasicsAndDefsTab: React.FC<BasicsAndDefsTabProps> = ({ module1, module2 }) => {
  const [subView, setSubView] = useState<'m1' | 'm2'>('m1');
  const [verdictFilter, setVerdictFilter] = useState<'all' | 'master' | 'ignore'>('all');
  const [revealedDefs, setRevealedDefs] = useState<Record<string, boolean>>({});
  const [masteredDefs, setMasteredDefs] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('h2phys_ch02_mastered_defs');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [recallNotes, setRecallNotes] = useState<Record<string, string>>({});
  const [cyuPeek, setCyuPeek] = useState<Record<string, boolean>>({});
  const [cyuSol, setCyuSol] = useState<Record<string, boolean>>({});
  const [activeSectionId, setActiveSectionId] = useState<string>(module2[0]?.id ?? '2.1');

  useEffect(() => {
    try {
      localStorage.setItem('h2phys_ch02_mastered_defs', JSON.stringify(masteredDefs));
    } catch {
      // ignore storage errors
    }
  }, [masteredDefs]);

  const allRevealed = module1.definitions.every((d) => revealedDefs[d.id]);
  const masteredCount = module1.definitions.filter((d) => masteredDefs[d.id]).length;

  const toggleAllDefs = () => {
    const nextState = !allRevealed;
    const next: Record<string, boolean> = {};
    for (const d of module1.definitions) {
      next[d.id] = nextState;
    }
    setRevealedDefs(next);
  };

  const filteredMaster = module1.mustMaster.filter((row) => {
    if (verdictFilter === 'master') return row.verdict.toLowerCase().includes('master');
    if (verdictFilter === 'ignore') return row.verdict.toLowerCase().includes('ignore');
    return true;
  });

  const activeSection = module2.find((s) => s.id === activeSectionId) ?? module2[0];

  return (
    <div className="space-y-6">
      {/* Module 1 / Module 2 Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubView('m1')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              subView === 'm1'
                ? 'bg-[#14213D] text-white dark:bg-blue-600'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <Radar className="h-4 w-4" />
            Module 1: Syllabus Radar & Definitions
          </button>
          <button
            type="button"
            onClick={() => setSubView('m2')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              subView === 'm2'
                ? 'bg-[#14213D] text-white dark:bg-blue-600'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <GraduationCap className="h-4 w-4" />
            Module 2: Concepts from Scratch & CYU Drills
          </button>
        </div>
        {subView === 'm1' && (
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 px-2">
            Definitions mastered:{' '}
            <span className="font-bold text-emerald-600 dark:text-emerald-400">
              {masteredCount} / {module1.definitions.length}
            </span>
          </div>
        )}
      </div>

      {subView === 'm1' ? (
        <div className="space-y-8">
          {/* Syllabus Radar & Exam Focus */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center gap-2">
              <Radar className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                SEAB 9478 Syllabus Radar
              </h3>
            </div>
            <div className="mb-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              <InlineRichText text={module1.radarIntro} />
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {module1.examFocus.map((ef, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div className="mb-1 text-xs font-bold uppercase tracking-wide text-blue-700 dark:text-blue-400">
                    {ef.paper}
                  </div>
                  <div className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    <InlineRichText text={ef.focus} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 1.1 Learning Outcomes */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-1 text-lg font-bold text-slate-900 dark:text-white">
              1.1 Learning Outcomes at a Glance (LO1–LO9)
            </h3>
            <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
              Each LO maps directly to a Section 2 teaching block and Check Your Understanding drill.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {module1.learningOutcomes.map((lo) => (
                <div
                  key={lo.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/30"
                >
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="rounded-md bg-[#14213D] px-2 py-0.5 text-xs font-bold text-white dark:bg-blue-600">
                        {lo.id}
                      </span>
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        9478 §{lo.code}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      <InlineRichText text={lo.description} />
                    </p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1 pt-2 border-t border-slate-200/70 dark:border-slate-700/60">
                    {lo.testedIn.map((ref) => (
                      <span
                        key={ref}
                        className="rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-600 border border-slate-200 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300"
                      >
                        {ref}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 1.2 Must Master vs Safely Ignore */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  1.2 Must Master vs Safely Ignore
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Know exactly what SEAB 9478 examines—and what belongs out of scope.
                </p>
              </div>
              <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800">
                <Filter className="ml-2 h-3.5 w-3.5 text-slate-400" />
                {(['all', 'master', 'ignore'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setVerdictFilter(f)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                      verdictFilter === f
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                    }`}
                  >
                    {f === 'all' ? 'All' : f === 'master' ? 'Must master' : 'Safely ignore'}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
                <thead className="bg-slate-50 dark:bg-slate-800/70">
                  <tr>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                      Topic / Concept
                    </th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                      Verdict
                    </th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                      What This Means for You
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredMaster.map((row, idx) => {
                    const isIgnore = row.verdict.toLowerCase().includes('ignore');
                    const isMaster = row.verdict.toLowerCase().includes('master');
                    return (
                      <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                        <td className="px-4 py-3 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
                          <InlineRichText text={row.item} />
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              isIgnore
                                ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                                : isMaster
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                                : 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800'
                            }`}
                          >
                            {row.verdict}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                          <InlineRichText text={row.meaning} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* 1.3 Formula Split */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-2 text-lg font-bold text-slate-900 dark:text-white">
              1.3 Formula Split: Given vs Must Memorise
            </h3>
            <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs sm:text-sm text-blue-900 dark:border-blue-800/70 dark:bg-blue-950/30 dark:text-blue-200">
              <InlineRichText text={module1.formulaSplitNote} />
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
                <thead className="bg-slate-50 dark:bg-slate-800/70">
                  <tr>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                      Formula / Relation
                    </th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                      Data Sheet
                    </th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                      Exam Notes
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {module1.formulaSplit.map((f, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                        <InlineRichText text={f.formula} />
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            f.status === 'Given'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                              : 'bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                          }`}
                        >
                          {f.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                        <InlineRichText text={f.notes} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 1.4 Mandatory Definitions (Tap-to-reveal flashcards) */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  1.4 Mandatory Definitions (Interactive Flashcards)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Test yourself from memory first, then tap to reveal the exact SEAB marking
                  keywords.
                </p>
              </div>
              <button
                type="button"
                onClick={toggleAllDefs}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {allRevealed ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    Hide All Answers
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    Reveal All Answers
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {module1.definitions.map((def, idx) => {
                const isOpen = !!revealedDefs[def.id];
                const isMastered = !!masteredDefs[def.id];
                return (
                  <div
                    key={def.id}
                    className={`rounded-xl border p-4 transition ${
                      isMastered
                        ? 'border-emerald-300 bg-emerald-50/30 dark:border-emerald-800 dark:bg-emerald-950/20'
                        : 'border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/30'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedDefs((prev) => ({ ...prev, [def.id]: !prev[def.id] }))
                        }
                        className="flex flex-1 items-center gap-2 text-left"
                      >
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-violet-100 text-xs font-bold text-violet-800 dark:bg-violet-950 dark:text-violet-300">
                          {idx + 1}
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {def.term}
                        </span>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setMasteredDefs((prev) => ({ ...prev, [def.id]: !prev[def.id] }))
                          }
                          title="Mark definition as mastered"
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold border transition ${
                            isMastered
                              ? 'border-emerald-300 bg-emerald-100 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-200'
                              : 'border-slate-200 bg-white text-slate-500 hover:text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
                          }`}
                        >
                          <Check className="h-3 w-3" />
                          {isMastered ? 'Mastered' : 'Got it'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedDefs((prev) => ({ ...prev, [def.id]: !prev[def.id] }))
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-blue-600 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-900 dark:text-blue-400"
                        >
                          {isOpen ? 'Hide' : 'Reveal'}
                        </button>
                      </div>
                    </div>

                    <textarea
                      rows={2}
                      value={recallNotes[def.id] ?? ''}
                      onChange={(e) =>
                        setRecallNotes((prev) => ({ ...prev, [def.id]: e.target.value }))
                      }
                      placeholder="Try typing or recalling the definition before revealing..."
                      className="mt-3 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    />

                    {isOpen && (
                      <div className="mt-3 rounded-lg border border-violet-200 bg-violet-50/70 p-3 text-sm leading-relaxed text-slate-800 dark:border-violet-800/60 dark:bg-violet-950/30 dark:text-slate-200">
                        <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                          Model Definition (Highlighted = Marking Keywords)
                        </div>
                        <InlineRichText text={def.modelAnswer} highlightKeywords />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      ) : (
        /* Module 2: Concepts from Scratch & CYU micro-drills */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Sidebar Section Selector */}
          <aside className="lg:col-span-4">
            <div className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-2 flex items-center gap-2 px-2 py-1 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Layers className="h-3.5 w-3.5" />
                9 First-Principles Lessons
              </div>
              <div className="space-y-1">
                {module2.map((sec) => {
                  const active = sec.id === activeSection.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => setActiveSectionId(sec.id)}
                      className={`flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs transition ${
                        active
                          ? 'bg-[#14213D] text-white dark:bg-blue-600'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[11px] font-bold ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {sec.id}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold leading-snug">{sec.title}</div>
                        <div
                          className={`mt-0.5 text-[10px] ${
                            active ? 'text-blue-200' : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {sec.lo}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Active Lesson + CYU Micro-Drill */}
          {activeSection && (
            <div className="space-y-6 lg:col-span-8">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      Section {activeSection.id} · {activeSection.lo}
                    </div>
                    <h3 className="mt-0.5 text-xl font-bold text-slate-900 dark:text-white">
                      {activeSection.title}
                    </h3>
                  </div>
                </div>
                <RichContent content={activeSection.content} />
              </article>

              {/* CYU Micro-Drill */}
              <section className="rounded-2xl border border-teal-200 bg-white p-6 shadow-xs dark:border-teal-900/70 dark:bg-slate-900">
                <div className="mb-4 flex items-center gap-2">
                  <BookOpenCheck className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    {activeSection.cyu.title}
                  </h4>
                </div>
                <div className="space-y-4">
                  {activeSection.cyu.parts.map((part) => {
                    const key = `${activeSection.id}-${part.label}`;
                    const showPeek = !!cyuPeek[key];
                    const showSol = !!cyuSol[key];
                    return (
                      <div
                        key={key}
                        className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/30"
                      >
                        <div className="mb-2 flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2">
                            <span className="rounded-md bg-teal-600 px-2 py-0.5 text-xs font-bold text-white">
                              {part.label}
                            </span>
                            <div className="text-sm font-medium text-slate-800 dark:text-slate-100">
                              <InlineRichText text={part.prompt} />
                            </div>
                          </div>
                          <MarksTotalPill marks={part.marks} compact />
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setCyuPeek((prev) => ({ ...prev, [key]: !prev[key] }))
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            {showPeek ? (
                              <>
                                <EyeOff className="h-3.5 w-3.5" />
                                Hide Final Answer
                              </>
                            ) : (
                              <>
                                <Eye className="h-3.5 w-3.5" />
                                Show Final Answer
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setCyuSol((prev) => ({ ...prev, [key]: !prev[key] }))
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300"
                          >
                            {showSol ? (
                              <>
                                <ChevronUp className="h-3.5 w-3.5" />
                                Hide Worked Solution
                              </>
                            ) : (
                              <>
                                <ChevronDown className="h-3.5 w-3.5" />
                                Worked Solution
                              </>
                            )}
                          </button>
                        </div>

                        {showPeek && (
                          <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-xs sm:text-sm text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">
                            <span className="font-bold">Final Answer: </span>
                            <InlineRichText text={part.finalAnswer} />
                          </div>
                        )}

                        {showSol && (
                          <div className="mt-3 rounded-lg border border-blue-200 bg-white p-3.5 text-sm dark:border-blue-900 dark:bg-slate-900">
                            <RichContent content={part.solution} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

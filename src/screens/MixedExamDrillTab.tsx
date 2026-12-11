import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  EyeOff,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { Module4Data } from '../types/ch02';
import { InlineRichText, RichContent } from '../components/RichContent';
import { MarksTotalPill } from '../components/MarkBadge';

interface MixedExamDrillTabProps {
  module4: Module4Data;
}

const TWENTY_FIVE_MIN = 25 * 60;

export const MixedExamDrillTab: React.FC<MixedExamDrillTabProps> = ({ module4 }) => {
  // Timer state
  const [secondsLeft, setSecondsLeft] = useState(TWENTY_FIVE_MIN);
  const [timerRunning, setTimerRunning] = useState(false);

  // MCQ state
  const [mcqSelections, setMcqSelections] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [mcqRevealed, setMcqRevealed] = useState<Record<string, boolean>>({});
  const [mcqDetailsOpen, setMcqDetailsOpen] = useState<Record<string, boolean>>({});

  // Structured M4.4 state
  const [m44Notes, setM44Notes] = useState<Record<string, string>>({});
  const [m44Peek, setM44Peek] = useState<Record<string, boolean>>({});
  const [m44Layers, setM44Layers] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const mcqScore = module4.mcqs.reduce((acc, q) => {
    if (mcqRevealed[q.id] && mcqSelections[q.id] === q.correct) return acc + 1;
    return acc;
  }, 0);

  const toggleLayer = (partLabel: string, layer: string, defaultOpen = false) => {
    const key = `${partLabel}-${layer}`;
    setM44Layers((prev) => {
      const current = key in prev ? prev[key] : defaultOpen;
      return { ...prev, [key]: !current };
    });
  };

  const isLayerOpen = (partLabel: string, layer: string, defaultOpen = false) => {
    const key = `${partLabel}-${layer}`;
    return key in m44Layers ? m44Layers[key] : defaultOpen;
  };

  return (
    <div className="space-y-6">
      {/* Unlabelled Timed Practice Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            Unlabelled Exam Drill · 14 Marks Total
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Module 4: Mixed Exam Practice
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 max-w-2xl">
            <InlineRichText text={module4.introNote} />
          </p>
        </div>

        {/* Optional 25-min Timer */}
        <div className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-700 dark:bg-slate-800/70">
          <Clock
            className={`h-4 w-4 ${
              secondsLeft < 180 ? 'text-rose-600' : 'text-blue-600 dark:text-blue-400'
            }`}
          />
          <span className="font-mono text-base font-bold text-slate-900 dark:text-white">
            {formattedTime}
          </span>
          <button
            type="button"
            onClick={() => setTimerRunning((r) => !r)}
            aria-label={timerRunning ? 'Pause timer' : 'Start timer'}
            className="ml-1 rounded-lg bg-[#14213D] p-1.5 text-white hover:bg-blue-700 dark:bg-blue-600"
          >
            {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setTimerRunning(false);
              setSecondsLeft(TWENTY_FIVE_MIN);
            }}
            aria-label="Reset timer"
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Section A: MCQs M4.1 - M4.3 */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            Part A — Multiple-Choice Questions (M4.1–M4.3)
          </h4>
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Checked Score: {mcqScore} / {module4.mcqs.length}
          </span>
        </div>

        {module4.mcqs.map((mcq) => {
          const selected = mcqSelections[mcq.id];
          const revealed = !!mcqRevealed[mcq.id];
          const detailsOpen = !!mcqDetailsOpen[mcq.id];
          const isCorrect = selected === mcq.correct;

          return (
            <div
              key={mcq.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="rounded-lg bg-[#14213D] px-2.5 py-1 text-xs font-bold text-white dark:bg-blue-600">
                  {mcq.id}
                </span>
                <MarksTotalPill marks={mcq.marks} compact />
              </div>

              <RichContent content={mcq.stem} className="mb-4 text-sm sm:text-base" />

              {/* Options Grid */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {mcq.options.map((opt) => {
                  const isSel = selected === opt.letter;
                  const isAns = mcq.correct === opt.letter;

                  let btnClass =
                    'border-slate-200 bg-slate-50/70 hover:border-blue-300 hover:bg-blue-50/40 dark:border-slate-700 dark:bg-slate-800/40 dark:hover:border-blue-600';
                  if (revealed) {
                    if (isAns) {
                      btnClass =
                        'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-100';
                    } else if (isSel && !isAns) {
                      btnClass =
                        'border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-500 dark:bg-rose-950/40 dark:text-rose-100';
                    } else {
                      btnClass =
                        'border-slate-200 bg-slate-50/40 opacity-75 dark:border-slate-800 dark:bg-slate-900';
                    }
                  } else if (isSel) {
                    btnClass =
                      'border-blue-500 bg-blue-50/80 ring-1 ring-blue-500 dark:border-blue-400 dark:bg-blue-950/40';
                  }

                  return (
                    <button
                      key={opt.letter}
                      type="button"
                      onClick={() => {
                        setMcqSelections((prev) => ({ ...prev, [mcq.id]: opt.letter }));
                        setMcqRevealed((prev) => ({ ...prev, [mcq.id]: true }));
                      }}
                      className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left text-sm transition ${btnClass}`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-bold text-xs ${
                            revealed && isAns
                              ? 'bg-emerald-600 text-white'
                              : revealed && isSel && !isAns
                              ? 'bg-rose-600 text-white'
                              : isSel
                              ? 'bg-blue-600 text-white'
                              : 'bg-white border border-slate-200 text-slate-700 dark:bg-slate-800 dark:border-slate-600 dark:text-slate-200'
                          }`}
                        >
                          {opt.letter}
                        </span>
                        <span className="font-medium">
                          <InlineRichText text={opt.text} />
                        </span>
                      </div>

                      {revealed && isAns && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      )}
                      {revealed && isSel && !isAns && (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Instant Distractor & Solution Feedback */}
              {revealed && (
                <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold">
                      {isCorrect ? (
                        <span className="text-emerald-700 dark:text-emerald-300">
                          Correct! Answer is {mcq.correct}.
                        </span>
                      ) : (
                        <span className="text-rose-700 dark:text-rose-300">
                          You chose {selected} — correct answer is {mcq.correct}.
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setMcqDetailsOpen((prev) => ({ ...prev, [mcq.id]: !prev[mcq.id] }))
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      {detailsOpen ? 'Hide Full Breakdown' : 'Show Analysis, Trap & Takeaway'}
                      {detailsOpen ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="text-sm">
                    <RichContent content={mcq.workingSummary} />
                  </div>

                  {/* Distractor explanations */}
                  <div className="space-y-1.5 border-t border-slate-200 pt-2.5 dark:border-slate-700">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Why the other options are wrong
                    </div>
                    {mcq.distractors.map((d) => (
                      <div
                        key={d.letter}
                        className={`rounded-lg px-2.5 py-1.5 text-xs ${
                          selected === d.letter
                            ? 'bg-rose-100/80 text-rose-950 font-medium dark:bg-rose-950/50 dark:text-rose-200'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <span className="font-bold">{d.letter} is wrong: </span>
                        <InlineRichText text={d.explanation} />
                      </div>
                    ))}
                  </div>

                  {detailsOpen && (
                    <div className="space-y-2.5 border-t border-slate-200 pt-3 dark:border-slate-700">
                      <div className="rounded-lg bg-white p-3 text-xs dark:bg-slate-900">
                        <span className="font-bold text-slate-900 dark:text-white">
                          Question Analysis:{' '}
                        </span>
                        <InlineRichText text={mcq.analysis} />
                      </div>
                      <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200">
                        <span className="font-bold">Examiner Trap: </span>
                        <InlineRichText text={mcq.trap} />
                      </div>
                      <div className="rounded-lg border border-teal-200 bg-teal-50/70 p-3 text-xs text-teal-950 dark:border-teal-800/60 dark:bg-teal-950/30 dark:text-teal-200">
                        <span className="font-bold">Pattern Takeaway: </span>
                        <InlineRichText text={mcq.takeaway} />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Section B: Unlabelled Structured Question M4.4 */}
      <div className="space-y-4 pt-2">
        <h4 className="text-base font-bold text-slate-900 dark:text-white">
          Part B — Structured Question ({module4.structured.id})
        </h4>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <span className="rounded-lg bg-[#14213D] px-2.5 py-1 text-xs font-bold text-white dark:bg-blue-600">
              {module4.structured.id}
            </span>
            <MarksTotalPill marks={module4.structured.marks} />
          </div>

          <RichContent content={module4.structured.stem} className="mb-6" />

          <div className="space-y-5">
            {module4.structured.parts.map((part) => {
              const peek = !!m44Peek[part.label];
              const solOpen = isLayerOpen(part.label, 'panel', false);
              return (
                <div
                  key={part.label}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/30"
                >
                  <div className="mb-2 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs font-bold text-white dark:bg-slate-700">
                        {part.label}
                      </span>
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        <InlineRichText text={part.prompt} />
                      </div>
                    </div>
                    <MarksTotalPill marks={part.marks} compact />
                  </div>

                  <textarea
                    rows={3}
                    value={m44Notes[part.label] ?? ''}
                    onChange={(e) =>
                      setM44Notes((prev) => ({ ...prev, [part.label]: e.target.value }))
                    }
                    placeholder="Write your working or key equations here before checking..."
                    className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  />

                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setM44Peek((prev) => ({ ...prev, [part.label]: !prev[part.label] }))
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      {peek ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      {peek ? 'Hide Final Answer' : 'Show Final Answer'}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleLayer(part.label, 'panel', false)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300"
                    >
                      {solOpen ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                      {solOpen ? 'Hide 5-Layer Solution' : 'Self-Check 5-Layer Solution'}
                    </button>
                  </div>

                  {peek && (
                    <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-xs sm:text-sm text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">
                      <span className="font-bold">Final Answer: </span>
                      <InlineRichText text={part.finalAnswer} />
                    </div>
                  )}

                  {solOpen && (
                    <div className="mt-3 space-y-2 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900">
                      <div className="rounded-lg border border-blue-200 bg-blue-50/40 p-3 dark:border-blue-900/60 dark:bg-blue-950/20">
                        <div className="mb-1.5 text-xs font-bold uppercase tracking-wide text-blue-700 dark:text-blue-300">
                          Full Model Working
                        </div>
                        <RichContent content={part.working} className="text-sm" />
                      </div>
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/50">
                        <span className="font-bold text-slate-900 dark:text-white">
                          Keyword Spotting:{' '}
                        </span>
                        <InlineRichText text={part.analysis} />
                      </div>
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/50">
                        <span className="font-bold text-slate-900 dark:text-white">
                          Strategy:{' '}
                        </span>
                        <InlineRichText text={part.strategy} />
                      </div>
                      <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700 dark:text-amber-400" />
                        <div>
                          <span className="font-bold">Examiner Trap: </span>
                          <InlineRichText text={part.trap} />
                        </div>
                      </div>
                      <div className="flex items-start gap-2 rounded-lg border border-teal-200 bg-teal-50/70 p-3 text-xs text-teal-950 dark:border-teal-800/60 dark:bg-teal-950/30 dark:text-teal-200">
                        <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700 dark:text-teal-400" />
                        <div>
                          <span className="font-bold">Pattern Takeaway: </span>
                          <InlineRichText text={part.takeaway} />
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 pt-1 text-[11px] text-slate-400">
                        <Sparkles className="h-3 w-3" />
                        SEAB 9478 5-Layer Worked Key
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Eye,
  EyeOff,
  FileCheck2,
  Lightbulb,
  ListChecks,
  PenTool,
  Quote,
  SearchCheck,
  Sparkles,
} from 'lucide-react';
import type { QuestionTypeItem } from '../types/ch02';
import { InlineRichText, RichContent } from '../components/RichContent';
import { MarksTotalPill } from '../components/MarkBadge';
import { TierBadge } from '../components/TierBadge';

type QtTab = 'format' | 'attempt' | 'key';

interface QuestionTypeViewProps {
  qt: QuestionTypeItem;
  allQts: QuestionTypeItem[];
  onBack: () => void;
  onSelectQt: (qtId: string) => void;
}

export const QuestionTypeView: React.FC<QuestionTypeViewProps> = ({
  qt,
  allQts,
  onBack,
  onSelectQt,
}) => {
  // Always open Tab 1 ('format') first by default whenever entering or switching QT
  const [activeTab, setActiveTab] = useState<QtTab>('format');

  // Scratchpad & Final Answer peek state (persisted in localStorage per part)
  const [scratchpad, setScratchpad] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem('h2phys_ch02_scratchpad');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [peekAnswer, setPeekAnswer] = useState<Record<string, boolean>>({});
  const [selfChecked, setSelfChecked] = useState<Record<string, boolean>>({});

  // 5-layer accordion state in Answer Key:
  // Keyed by `${q.id}::${part.label}::${layer}`, where 'working' defaults to true and others default to false
  const [layerState, setLayerState] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveTab('format');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [qt.id]);

  useEffect(() => {
    try {
      localStorage.setItem('h2phys_ch02_scratchpad', JSON.stringify(scratchpad));
    } catch {
      // ignore storage errors
    }
  }, [scratchpad]);

  const currentIdx = allQts.findIndex((x) => x.id === qt.id);
  const prevQt = currentIdx > 0 ? allQts[currentIdx - 1] : null;
  const nextQt = currentIdx < allQts.length - 1 ? allQts[currentIdx + 1] : null;

  const isLayerOpen = (qId: string, partLabel: string, layer: string) => {
    const key = `${qId}::${partLabel}::${layer}`;
    if (key in layerState) return layerState[key];
    return layer === 'working';
  };

  const toggleLayer = (qId: string, partLabel: string, layer: string) => {
    const key = `${qId}::${partLabel}::${layer}`;
    setLayerState((prev) => ({
      ...prev,
      [key]: !(key in prev ? prev[key] : layer === 'working'),
    }));
  };

  const setQuestionAllLayers = (qId: string, partLabels: string[], expandAll: boolean) => {
    setLayerState((prev) => {
      const next = { ...prev };
      for (const lbl of partLabels) {
        for (const layer of ['analysis', 'strategy', 'working', 'trap', 'takeaway']) {
          next[`${qId}::${lbl}::${layer}`] = expandAll ? true : layer === 'working';
        }
      }
      return next;
    });
  };

  const jumpToQuestionInKey = (qId: string) => {
    setActiveTab('key');
    window.setTimeout(() => {
      const el = document.getElementById(`key-${qId.replace(/\s+/g, '-')}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Top Back + Prev/Next Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Question Types
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!prevQt}
            onClick={() => prevQt && onSelectQt(prevQt.id)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            {prevQt ? prevQt.id : 'Prev'}
          </button>
          <button
            type="button"
            disabled={!nextQt}
            onClick={() => nextQt && onSelectQt(nextQt.id)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {nextQt ? nextQt.id : 'Next'}
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* QT Hero Header */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-[#14213D] px-2.5 py-1 text-xs font-bold text-white dark:bg-blue-600">
              {qt.id}
            </span>
            {qt.skills.map((sk) => (
              <span
                key={sk}
                className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {sk}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {qt.questionCount} {qt.questionCount === 1 ? 'Question' : 'Questions'}
            </span>
            <MarksTotalPill marks={qt.totalMarks} />
          </div>
        </div>
        <h1 className="mt-2.5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
          {qt.title}
        </h1>
      </div>

      {/* Exact 3-Tab Switcher */}
      <div className="mb-6 grid grid-cols-3 gap-1.5 rounded-2xl border border-slate-200 bg-slate-100/90 p-1.5 dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setActiveTab('format')}
          className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-semibold transition ${
            activeTab === 'format'
              ? 'bg-white text-[#14213D] shadow-xs dark:bg-blue-600 dark:text-white'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          <BookOpen className="h-4 w-4 shrink-0" />
          <span className="truncate">Format to Answer All Qns</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('attempt')}
          className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-semibold transition ${
            activeTab === 'attempt'
              ? 'bg-white text-[#14213D] shadow-xs dark:bg-blue-600 dark:text-white'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          <PenTool className="h-4 w-4 shrink-0" />
          <span className="truncate">Attempt These Qns</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('key')}
          className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-semibold transition ${
            activeTab === 'key'
              ? 'bg-white text-[#14213D] shadow-xs dark:bg-blue-600 dark:text-white'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          <FileCheck2 className="h-4 w-4 shrink-0" />
          <span className="truncate">Answer Key</span>
        </button>
      </div>

      {/* TAB 1: Format to Answer All Qns (Default) */}
      {activeTab === 'format' && (
        <div className="space-y-5">
          {/* Card 1: How to Spot It */}
          <section className="rounded-2xl border border-blue-200 bg-white p-6 shadow-xs dark:border-blue-900/60 dark:bg-slate-900">
            <div className="mb-3 flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                <SearchCheck className="h-4 w-4" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Playbook Step 1 of 4
                </div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  How to Spot It
                </h2>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              <InlineRichText text={qt.format.howToSpot} />
            </p>
          </section>

          {/* Card 2: Step-by-Step Solving Recipe */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
                <ListChecks className="h-4 w-4" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Playbook Step 2 of 4
                </div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Step-by-Step Solving Recipe
                </h2>
              </div>
            </div>
            <ol className="space-y-3">
              {qt.format.recipe.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#14213D] text-xs font-bold text-white dark:bg-blue-600">
                    {idx + 1}
                  </span>
                  <div className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    <InlineRichText text={step} />
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Card 3: Standard SEAB Phrasing Template */}
          <section className="rounded-2xl border border-violet-200 bg-white p-6 shadow-xs dark:border-violet-900/60 dark:bg-slate-900">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-400">
                <Quote className="h-4 w-4" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                  Playbook Step 3 of 4 · Highlighted = Marking Keywords
                </div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Standard SEAB Phrasing Template
                </h2>
              </div>
            </div>
            <div className="space-y-3">
              {qt.format.seabPhrasing.map((phrase, idx) => (
                <blockquote
                  key={idx}
                  className="rounded-xl border-l-4 border-violet-500 bg-violet-50/50 p-4 text-sm leading-relaxed text-slate-800 dark:bg-violet-950/25 dark:text-slate-200"
                >
                  “<InlineRichText text={phrase} highlightKeywords />”
                </blockquote>
              ))}
            </div>
          </section>

          {/* Card 4: Quick Trap Check */}
          <section className="rounded-2xl border border-amber-200 bg-amber-50/60 p-6 shadow-xs dark:border-amber-900/60 dark:bg-amber-950/25">
            <div className="mb-3 flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  Playbook Step 4 of 4
                </div>
                <h2 className="text-base font-bold text-amber-950 dark:text-amber-100">
                  Quick Trap Check
                </h2>
              </div>
            </div>
            <ul className="space-y-2">
              {qt.format.quickTrapCheck.map((trap, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-amber-950 dark:text-amber-200"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-200/80 text-[11px] font-bold text-amber-900 dark:bg-amber-800 dark:text-amber-100">
                    {idx + 1}
                  </span>
                  <span>
                    <InlineRichText text={trap} />
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* CTA Button: Start Practicing -> */}
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab('attempt');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              Start Practicing
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: Attempt These Qns */}
      {activeTab === 'attempt' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            Attempt every sub-part before peeking. Target exam pace:{' '}
            <strong className="text-slate-800 dark:text-slate-200">1.5 minutes per mark</strong>.
          </div>

          {qt.questions.map((q) => (
            <section
              key={q.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-lg bg-[#14213D] px-2.5 py-1 text-xs font-bold text-white dark:bg-blue-600">
                    {q.id}
                  </span>
                  {q.title && (
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {q.title}
                    </h2>
                  )}
                  <TierBadge tier={q.tier} />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">
                    ~{Math.round(q.marks * 1.5)} min
                  </span>
                  <MarksTotalPill marks={q.marks} />
                </div>
              </div>

              <RichContent content={q.stem} className="mb-6" />

              <div className="space-y-4">
                {q.parts.map((part) => {
                  const key = `${q.id}::${part.label}`;
                  const isPeek = !!peekAnswer[key];
                  const isDone = !!selfChecked[key];

                  return (
                    <div
                      key={key}
                      className={`rounded-xl border p-4 transition ${
                        isDone
                          ? 'border-emerald-300 bg-emerald-50/25 dark:border-emerald-800 dark:bg-emerald-950/20'
                          : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-800/30'
                      }`}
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
                        rows={part.spaceType === 'grid' ? 3 : 2}
                        value={scratchpad[key] ?? ''}
                        onChange={(e) =>
                          setScratchpad((prev) => ({ ...prev, [key]: e.target.value }))
                        }
                        placeholder={
                          part.spaceType === 'none'
                            ? 'Sketch on paper or jot force labels here...'
                            : 'Scratchpad: write your working, equations, or key points...'
                        }
                        className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      />

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setPeekAnswer((prev) => ({ ...prev, [key]: !prev[key] }))
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            {isPeek ? (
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
                              setSelfChecked((prev) => ({ ...prev, [key]: !prev[key] }))
                            }
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                              isDone
                                ? 'border-emerald-300 bg-emerald-100 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-200'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {isDone ? 'Attempted' : 'Mark Attempted'}
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => jumpToQuestionInKey(q.id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                        >
                          See Worked Solution
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>

                      {isPeek && (
                        <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-xs sm:text-sm text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">
                          <span className="font-bold">Final Answer: </span>
                          <InlineRichText text={part.finalAnswer} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* TAB 3: Answer Key (5-Layer Worked Solutions) */}
      {activeTab === 'key' && (
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50/60 px-4 py-3 text-xs text-blue-900 dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-blue-200">
            <div>
              <strong>5-Layer Worked Key:</strong> Full Model Working is expanded by default. Open
              the other layers to see keyword spotting, strategy, traps, and reusable takeaways.
            </div>
          </div>

          {qt.questions.map((q) => {
            const partLabels = q.parts.map((p) => p.label);
            return (
              <section
                key={q.id}
                id={`key-${q.id.replace(/\s+/g, '-')}`}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-lg bg-[#14213D] px-2.5 py-1 text-xs font-bold text-white dark:bg-blue-600">
                      {q.id}
                    </span>
                    {q.title && (
                      <h2 className="text-base font-bold text-slate-900 dark:text-white">
                        {q.title}
                      </h2>
                    )}
                    <TierBadge tier={q.tier} />
                    <MarksTotalPill marks={q.marks} compact />
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setQuestionAllLayers(q.id, partLabels, true)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      Expand All 5 Layers
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuestionAllLayers(q.id, partLabels, false)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400"
                    >
                      Reset Default
                    </button>
                  </div>
                </div>

                {/* Question Stem Reference */}
                <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/30">
                  <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Question Context
                  </div>
                  <RichContent content={q.stem} className="text-sm" />
                </div>

                {/* Sub-parts with 5-Layer Accordions */}
                <div className="space-y-6">
                  {q.parts.map((part) => {
                    const layers: {
                      key: 'analysis' | 'strategy' | 'working' | 'trap' | 'takeaway';
                      title: string;
                      icon: React.ReactNode;
                      wrapperClass: string;
                      headerClass: string;
                      body: string;
                    }[] = [
                      {
                        key: 'analysis',
                        title: '1. Question Analysis & Keyword Spotting',
                        icon: <SearchCheck className="h-3.5 w-3.5" />,
                        wrapperClass:
                          'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-800/30',
                        headerClass: 'text-slate-800 dark:text-slate-200',
                        body: part.analysis,
                      },
                      {
                        key: 'strategy',
                        title: '2. Thought Process & Strategy',
                        icon: <Compass className="h-3.5 w-3.5" />,
                        wrapperClass:
                          'border-indigo-200/80 bg-indigo-50/40 dark:border-indigo-900/60 dark:bg-indigo-950/20',
                        headerClass: 'text-indigo-900 dark:text-indigo-200',
                        body: part.strategy,
                      },
                      {
                        key: 'working',
                        title: '3. Full Model Working',
                        icon: <Sparkles className="h-3.5 w-3.5" />,
                        wrapperClass:
                          'border-blue-300 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-950/25',
                        headerClass: 'text-blue-900 dark:text-blue-200',
                        body: part.working,
                      },
                      {
                        key: 'trap',
                        title: '4. Examiner Trap',
                        icon: <AlertTriangle className="h-3.5 w-3.5" />,
                        wrapperClass:
                          'border-amber-200 bg-amber-50/60 dark:border-amber-900/60 dark:bg-amber-950/25',
                        headerClass: 'text-amber-900 dark:text-amber-200',
                        body: part.trap,
                      },
                      {
                        key: 'takeaway',
                        title: '5. Pattern Takeaway',
                        icon: <Lightbulb className="h-3.5 w-3.5" />,
                        wrapperClass:
                          'border-teal-200 bg-teal-50/60 dark:border-teal-900/60 dark:bg-teal-950/25',
                        headerClass: 'text-teal-900 dark:text-teal-200',
                        body: part.takeaway,
                      },
                    ];

                    return (
                      <div
                        key={part.label}
                        className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                      >
                        <div className="mb-3 flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5">
                            <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs font-bold text-white dark:bg-slate-700">
                              {part.label}
                            </span>
                            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                              <InlineRichText text={part.prompt} />
                            </div>
                          </div>
                          <MarksTotalPill marks={part.marks} compact />
                        </div>

                        <div className="space-y-2">
                          {layers.map((layer) => {
                            const open = isLayerOpen(q.id, part.label, layer.key);
                            return (
                              <div
                                key={layer.key}
                                className={`rounded-xl border transition ${layer.wrapperClass}`}
                              >
                                <button
                                  type="button"
                                  onClick={() => toggleLayer(q.id, part.label, layer.key)}
                                  aria-expanded={open}
                                  className={`flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs font-bold ${layer.headerClass}`}
                                >
                                  <span className="flex items-center gap-2">
                                    {layer.icon}
                                    {layer.title}
                                  </span>
                                  {open ? (
                                    <ChevronUp className="h-4 w-4 shrink-0 opacity-75" />
                                  ) : (
                                    <ChevronDown className="h-4 w-4 shrink-0 opacity-75" />
                                  )}
                                </button>
                                {open && (
                                  <div className="border-t border-black/5 bg-white/80 px-4 py-3 text-sm dark:border-white/5 dark:bg-slate-900/70">
                                    <RichContent content={layer.body} />
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};

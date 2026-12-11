import React, { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { SYLLABUS_CHAPTERS, SYLLABUS_SECTIONS } from '../data/syllabus9478';

interface ChaptersHomeProps {
  onOpenChapter02: () => void;
}

export const ChaptersHome: React.FC<ChaptersHomeProps> = ({ onOpenChapter02 }) => {
  const [selectedSection, setSelectedSection] = useState<string>('All');

  const filtered =
    selectedSection === 'All'
      ? SYLLABUS_CHAPTERS
      : SYLLABUS_CHAPTERS.filter((c) => c.section === selectedSection);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Hero Banner */}
      <div className="mb-8 rounded-2xl border border-slate-200 bg-gradient-to-br from-[#14213D] via-[#1B2E54] to-[#1F3A5F] p-6 text-white shadow-sm sm:p-8 dark:border-slate-800">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-blue-200">
              <Sparkles className="h-3.5 w-3.5" />
              SEAB H2 Physics (9478) Mastery Library
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Master Every Question Type from First Principles
            </h1>
            <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
              Built directly around the 2026 SEAB 9478 syllabus: learn the exact answering playbook,
              practise graded questions with instant answer peeks, and review 5-layer examiner mark
              schemes.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenChapter02}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-300"
          >
            Open Chapter 02 Beta
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Section Filter Pills */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            20-Chapter Syllabus Map
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Select Chapter 02 to launch the interactive beta module. Remaining chapters are in
            production.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SYLLABUS_SECTIONS.map((sec) => {
            const active = selectedSection === sec;
            return (
              <button
                key={sec}
                type="button"
                onClick={() => setSelectedSection(sec)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-[#14213D] text-white dark:bg-blue-600'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {sec}
              </button>
            );
          })}
        </div>
      </div>

      {/* 20-Chapter Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((ch) => {
          if (ch.live) {
            return (
              <button
                key={ch.number}
                type="button"
                onClick={onOpenChapter02}
                className="group relative flex flex-col justify-between rounded-2xl border-2 border-blue-500/80 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-600 hover:shadow-md dark:border-blue-500 dark:bg-slate-900"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#14213D] px-2.5 py-1 text-xs font-bold text-white dark:bg-blue-600">
                      <BookOpen className="h-3.5 w-3.5" />
                      CH {ch.number}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Beta Live
                    </span>
                  </div>

                  <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    {ch.section}
                  </div>
                  <h3 className="mt-1 text-base font-bold text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                    {ch.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {ch.summary}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {ch.tags?.map((t) => (
                      <span
                        key={t}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400">
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Ready to Study
                    </span>
                    <span className="inline-flex items-center gap-1 transition-transform group-hover:translate-x-0.5">
                      Open <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </button>
            );
          }

          return (
            <div
              key={ch.number}
              aria-disabled="true"
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-slate-50/70 p-5 opacity-75 select-none dark:border-slate-800 dark:bg-slate-900/50"
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-lg bg-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                    CH {ch.number}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                    <Lock className="h-3 w-3" />
                    Coming Soon
                  </span>
                </div>

                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {ch.section}
                </div>
                <h3 className="mt-1 text-base font-bold text-slate-700 dark:text-slate-300">
                  {ch.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {ch.summary}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200/70 text-[11px] font-medium text-slate-400 dark:border-slate-800 dark:text-slate-500">
                Unlocks in upcoming syllabus release
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

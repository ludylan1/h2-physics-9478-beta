import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  Clock,
  Layers,
  Target,
} from 'lucide-react';
import type { Chapter02Data } from '../types/ch02';
import { MarksTotalPill } from '../components/MarkBadge';
import { TierBadge } from '../components/TierBadge';
import { BasicsAndDefsTab } from './BasicsAndDefsTab';
import { MixedExamDrillTab } from './MixedExamDrillTab';

export type DashboardTab = 'qts' | 'basics' | 'drill';

interface Chapter02DashboardProps {
  data: Chapter02Data;
  activeTab: DashboardTab;
  onChangeTab: (tab: DashboardTab) => void;
  onOpenQt: (qtId: string) => void;
  onBackHome: () => void;
}

export const Chapter02Dashboard: React.FC<Chapter02DashboardProps> = ({
  data,
  activeTab,
  onChangeTab,
  onOpenQt,
  onBackHome,
}) => {
  const totalQtMarks = data.questionTypes.reduce((sum, qt) => sum + qt.totalMarks, 0);
  const totalQtQuestions = data.questionTypes.reduce((sum, qt) => sum + qt.questionCount, 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Chapter Header */}
      <div className="mb-6">
        <button
          type="button"
          onClick={onBackHome}
          className="mb-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Chapters
        </button>

        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-[#14213D] px-2.5 py-0.5 text-xs font-bold text-white dark:bg-blue-600">
                CHAPTER 02
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                Beta Live
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {data.syllabus}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {data.title}
            </h1>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-800/60">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Question Types
              </div>
              <div className="font-bold text-slate-900 dark:text-white">
                {data.questionTypes.length} Playbooks · {totalQtQuestions} Qns
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-800/60">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Total Practice
              </div>
              <div className="font-bold text-slate-900 dark:text-white">
                {totalQtMarks + 14} Marks
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Screen 2 Top Navigation Tabs */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <button
          type="button"
          onClick={() => onChangeTab('qts')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            activeTab === 'qts'
              ? 'bg-[#14213D] text-white shadow-xs dark:bg-blue-600'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <Layers className="h-4 w-4" />
          Question Types
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
              activeTab === 'qts'
                ? 'bg-white/20 text-white'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            8
          </span>
        </button>

        <button
          type="button"
          onClick={() => onChangeTab('basics')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            activeTab === 'basics'
              ? 'bg-[#14213D] text-white shadow-xs dark:bg-blue-600'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <BookMarked className="h-4 w-4" />
          Basics & Definitions
        </button>

        <button
          type="button"
          onClick={() => onChangeTab('drill')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            activeTab === 'drill'
              ? 'bg-[#14213D] text-white shadow-xs dark:bg-blue-600'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <Clock className="h-4 w-4" />
          Mixed Exam Drill
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
              activeTab === 'drill'
                ? 'bg-white/20 text-white'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            M4.1–M4.4
          </span>
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'qts' && (
        <div className="space-y-5">
          {/* Study tip banner */}
          <div className="flex flex-col gap-2 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-blue-900/60 dark:bg-blue-950/30">
            <div className="flex items-start gap-2.5 text-xs sm:text-sm text-blue-950 dark:text-blue-200">
              <Target className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
              <div>
                <strong>How to master Module 3:</strong> Open any Question Type to study its{' '}
                <strong>4-part Master Answering Format</strong> first, then drill graded{' '}
                <em>Foundation → Standard → Challenge</em> questions at ~1.5 min/mark.
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <TierBadge tier="Foundation" />
              <TierBadge tier="Standard" />
              <TierBadge tier="Challenge" />
            </div>
          </div>

          {/* 8 Clickable Question-Type Cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {data.questionTypes.map((qt) => {
              const tiers = Array.from(
                new Set(qt.questions.map((q) => q.tier).filter(Boolean))
              );
              return (
                <button
                  key={qt.id}
                  type="button"
                  onClick={() => onOpenQt(qt.id)}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-[#14213D] px-2.5 py-1 text-xs font-bold text-white group-hover:bg-blue-600 transition dark:bg-blue-600">
                        {qt.id}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {qt.questionCount} {qt.questionCount === 1 ? 'Question' : 'Questions'}
                        </span>
                        <MarksTotalPill marks={qt.totalMarks} compact />
                      </div>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                      {qt.title}
                    </h3>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {tiers.map((tier) => (
                        <TierBadge key={tier} tier={tier} />
                      ))}
                      {qt.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-blue-600 dark:border-slate-800 dark:text-blue-400">
                    <span>Open Playbook & Practice</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'basics' && (
        <BasicsAndDefsTab module1={data.module1} module2={data.module2} />
      )}

      {activeTab === 'drill' && <MixedExamDrillTab module4={data.module4} />}
    </div>
  );
};

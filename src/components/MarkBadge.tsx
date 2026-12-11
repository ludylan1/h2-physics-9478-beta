import React from 'react';

const MARK_STYLES: Record<string, { bg: string; title: string }> = {
  M1: {
    bg: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
    title: 'Method mark: correct equation, substitution or principle',
  },
  A1: {
    bg: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    title: 'Accuracy mark: correct answer and unit following method mark',
  },
  B1: {
    bg: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800',
    title: 'Independent mark: correct statement, feature or value',
  },
  C1: {
    bg: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800',
    title: 'Compensation mark: correct intermediate value',
  },
};

export const MarkBadge: React.FC<{ code: string }> = ({ code }) => {
  const style = MARK_STYLES[code] ?? MARK_STYLES.B1;
  return (
    <span
      title={style.title}
      className={`inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded text-[11px] font-bold font-mono border align-baseline select-none ${style.bg}`}
    >
      [{code}]
    </span>
  );
};

export const MarksTotalPill: React.FC<{ marks: number; compact?: boolean }> = ({
  marks,
  compact = false,
}) => (
  <span
    className={`inline-flex items-center rounded-full font-semibold border border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 ${
      compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'
    }`}
  >
    {marks} {marks === 1 ? 'mark' : 'marks'}
  </span>
);

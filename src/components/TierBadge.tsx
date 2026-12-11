import React from 'react';
import type { Tier } from '../types/ch02';

const TIER_CLASSES: Record<Tier, string> = {
  Foundation:
    'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800',
  Standard:
    'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
  Challenge:
    'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800',
};

export const TierBadge: React.FC<{ tier: Tier | null | undefined }> = ({ tier }) => {
  if (!tier) return null;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${TIER_CLASSES[tier]}`}
    >
      {tier}
    </span>
  );
};

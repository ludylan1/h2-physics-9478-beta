import React from 'react';
import { Atom, ChevronRight, Moon, Sun } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
}

interface NavbarProps {
  breadcrumbs: BreadcrumbItem[];
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onGoHome: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  breadcrumbs,
  darkMode,
  onToggleDarkMode,
  onGoHome,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onGoHome}
            className="flex shrink-0 items-center gap-2 rounded-lg text-left transition hover:opacity-85"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#14213D] text-white shadow-xs dark:bg-blue-600">
              <Atom className="h-4 w-4" />
            </div>
            <div className="hidden sm:block">
              <div className="text-sm font-bold tracking-tight text-[#14213D] dark:text-white">
                H2 Physics 9478
              </div>
              <div className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Mastery Playbook
              </div>
            </div>
          </button>

          {breadcrumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1 text-xs sm:text-sm">
              {breadcrumbs.map((bc, idx) => (
                <React.Fragment key={idx}>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  {bc.onClick ? (
                    <button
                      type="button"
                      onClick={bc.onClick}
                      className="truncate font-medium text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
                    >
                      {bc.label}
                    </button>
                  ) : (
                    <span className="truncate font-semibold text-slate-900 dark:text-white">
                      {bc.label}
                    </span>
                  )}
                </React.Fragment>
              ))}
            </nav>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleDarkMode}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {darkMode ? (
            <>
              <Sun className="h-3.5 w-3.5 text-amber-400" />
              <span className="hidden sm:inline">Light</span>
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5 text-slate-600" />
              <span className="hidden sm:inline">Dark</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};

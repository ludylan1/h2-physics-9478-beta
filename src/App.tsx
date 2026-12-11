import React, { useState, useEffect } from 'react';
import rawData from './data/ch02.json';
import type { Chapter02Data } from './types/ch02';
import { Navbar, type BreadcrumbItem } from './components/Navbar';
import { ChaptersHome } from './screens/ChaptersHome';
import { Chapter02Dashboard, type DashboardTab } from './screens/Chapter02Dashboard';
import { QuestionTypeView } from './screens/QuestionTypeView';

const ch02Data = rawData as Chapter02Data;

type RouteState =
  | { screen: 'home' }
  | { screen: 'ch02'; tab: DashboardTab }
  | { screen: 'qt'; qtId: string };

function parseHash(): RouteState {
  const hash = window.location.hash.replace(/^#/, '');
  if (hash.startsWith('/ch02/qt/')) {
    const slug = hash.slice('/ch02/qt/'.length);
    const found = ch02Data.questionTypes.find(
      (q) => q.slug === slug || q.id.toLowerCase() === decodeURIComponent(slug).toLowerCase()
    );
    if (found) return { screen: 'qt', qtId: found.id };
  }
  if (hash === '/ch02/basics') return { screen: 'ch02', tab: 'basics' };
  if (hash === '/ch02/drill') return { screen: 'ch02', tab: 'drill' };
  if (hash === '/ch02' || hash === '/ch02/') return { screen: 'ch02', tab: 'qts' };
  return { screen: 'home' };
}

function toHash(route: RouteState): string {
  if (route.screen === 'home') return '#/';
  if (route.screen === 'qt') {
    const found = ch02Data.questionTypes.find((q) => q.id === route.qtId);
    return `#/ch02/qt/${found ? found.slug : encodeURIComponent(route.qtId)}`;
  }
  if (route.tab === 'basics') return '#/ch02/basics';
  if (route.tab === 'drill') return '#/ch02/drill';
  return '#/ch02';
}

export const App: React.FC = () => {
  const [route, setRoute] = useState<RouteState>(() => parseHash());
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('h2phys_theme') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('h2phys_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode]);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (next: RouteState) => {
    const nextHash = toHash(next);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const breadcrumbs: BreadcrumbItem[] = (() => {
    if (route.screen === 'home') {
      return [{ label: 'Syllabus Chapters' }];
    }
    if (route.screen === 'ch02') {
      return [
        { label: 'Chapters', onClick: () => navigate({ screen: 'home' }) },
        { label: 'Ch 02: Forces & Moments' },
      ];
    }
    return [
      { label: 'Chapters', onClick: () => navigate({ screen: 'home' }) },
      { label: 'Ch 02', onClick: () => navigate({ screen: 'ch02', tab: 'qts' }) },
      { label: route.qtId },
    ];
  })();

  const activeQt =
    route.screen === 'qt'
      ? ch02Data.questionTypes.find((q) => q.id === route.qtId) ?? ch02Data.questionTypes[0]
      : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Navbar
        breadcrumbs={breadcrumbs}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onGoHome={() => navigate({ screen: 'home' })}
      />

      <main className="pb-16">
        {route.screen === 'home' && (
          <ChaptersHome onOpenChapter02={() => navigate({ screen: 'ch02', tab: 'qts' })} />
        )}

        {route.screen === 'ch02' && (
          <Chapter02Dashboard
            data={ch02Data}
            activeTab={route.tab}
            onChangeTab={(tab) => navigate({ screen: 'ch02', tab })}
            onOpenQt={(qtId) => navigate({ screen: 'qt', qtId })}
            onBackHome={() => navigate({ screen: 'home' })}
          />
        )}

        {route.screen === 'qt' && activeQt && (
          <QuestionTypeView
            qt={activeQt}
            allQts={ch02Data.questionTypes}
            onBack={() => navigate({ screen: 'ch02', tab: 'qts' })}
            onSelectQt={(qtId) => navigate({ screen: 'qt', qtId })}
          />
        )}
      </main>
    </div>
  );
};

export default App;

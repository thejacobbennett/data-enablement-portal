import { LifeBuoy } from 'lucide-react';
import { useEffect, useState } from 'react';

import { NavRail } from '@/components/NavRail';
import { ThemeToggle, ToastHost } from '@/components/ui';
import { APP_NAME } from '@/data/content';
import { dictionaryTableFromHash, hrefFor, modelKeyFromHash, pageFromHash, type Page } from '@/lib/routes';
import { AboutPage } from '@/pages/AboutPage';
import { DataModelsPage, HomePage, InDevelopmentPage, ReportSpacesPage, ToolsPage } from '@/pages/CatalogPages';
import { DictionaryPage } from '@/pages/DictionaryPage';
import { LearnPage } from '@/pages/LearnPage';
import { ModelViewPage } from '@/pages/ModelViewPage';
import { RequestPage } from '@/pages/RequestPage';

const TITLES: Record<Page, string> = {
  home: 'Home',
  tools: 'Analytical Tools',
  'report-spaces': 'Report Spaces',
  'data-models': 'Data Models',
  'in-development': 'Under Construction',
  request: 'Get Help',
  learn: 'Learn',
  about: 'About',
};

function useHash(): string {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const on = () => setHash(window.location.hash);
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return hash;
}

function RequestBanner() {
  return (
    <aside className="card mt-12 flex flex-wrap items-center gap-4 p-5">
      <LifeBuoy aria-hidden className="size-6 text-accent" />
      <p className="min-w-0 flex-1 text-ink-muted">Can't find what you need, or need a change to a report or model?</p>
      <a href={hrefFor('request')} className="rounded-md bg-accent px-4 py-2 text-sm font-bold text-on-accent hover:bg-accent-strong">
        Get help →
      </a>
    </aside>
  );
}

export default function App() {
  const hash = useHash();
  const page = pageFromHash(hash);
  const modelKey = page === 'data-models' ? modelKeyFromHash(hash) : null;
  const dictTable = modelKey ? dictionaryTableFromHash(hash) : null;
  const view = modelKey ? `${modelKey}/${dictTable ?? ''}` : page;

  useEffect(() => {
    document.title = `${modelKey ? (dictTable != null ? 'Data dictionary' : 'Model view') : TITLES[page]} · ${APP_NAME}`;
    window.scrollTo(0, 0);
  }, [page, modelKey, dictTable]);

  return (
    <div className="flex min-h-full flex-col bg-page text-ink md:flex-row">
      <NavRail current={page} />
      <main className="min-w-0 flex-1 px-4 py-5 md:px-8 md:py-6" key={view}>
        <div className="mb-4 hidden justify-end md:flex">
          <ThemeToggle />
        </div>
        {page === 'home' && <HomePage />}
        {page === 'tools' && <ToolsPage />}
        {page === 'report-spaces' && <ReportSpacesPage />}
        {page === 'data-models' && (modelKey ? dictTable != null ? <DictionaryPage modelKey={modelKey} table={dictTable} /> : <ModelViewPage modelKey={modelKey} /> : <DataModelsPage />)}
        {page === 'in-development' && <InDevelopmentPage />}
        {page === 'request' && <RequestPage />}
        {page === 'learn' && <LearnPage />}
        {page === 'about' && <AboutPage />}
        {page !== 'request' && <RequestBanner />}
        <footer className="mt-10 border-t border-divider pt-4 text-xs text-ink-muted">{APP_NAME} · Demo build with fictional data · Bulldog Analytics</footer>
      </main>
      <ToastHost />
    </div>
  );
}

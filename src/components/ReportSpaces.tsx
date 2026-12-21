import { Database, ExternalLink, Eye, LayoutGrid, Search, Star, Users, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { modelByKey } from '@/data/models';
import { FUNCTIONS, SEGMENTS, segmentName, type BusinessFunction, type SegmentCode } from '@/data/org';
import { querySpaces, reportById, REPORT_SPACES, spaceUsage, type Report, type ReportSpace } from '@/data/reports';
import { toggleFavorite, useFavorites } from '@/lib/favorites';
import { modelViewHref } from '@/lib/routes';
import { demoToast } from '@/lib/toast';
import { cn, formatDate, formatNumber } from '@/lib/utils';

import { inputClass, Pill, SectionHeader } from './ui';

function UsageLine({ views, users }: { views: number; users: number }) {
  return (
    <p className="flex items-center gap-3 text-xs text-ink-muted">
      <span className="inline-flex items-center gap-1">
        <Eye aria-hidden className="size-3.5" /> {formatNumber(views)} views
      </span>
      <span className="inline-flex items-center gap-1">
        <Users aria-hidden className="size-3.5" /> {formatNumber(users)} users
      </span>
      <span>· 30 days</span>
    </p>
  );
}

function ReportSpaceCard({ rs, onOpen }: { rs: ReportSpace; onOpen: () => void }) {
  const favorites = useFavorites();
  const fav = favorites.includes(rs.key);
  const usage = spaceUsage(rs);
  return (
    <article className="card group flex flex-col p-5 transition-colors hover:border-accent/60">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow">{segmentName(rs.segment)}</p>
          <h3 className="mt-1 text-lg font-bold">{rs.title}</h3>
        </div>
        <button
          type="button"
          aria-pressed={fav}
          aria-label={fav ? `Remove ${rs.title} from favourites` : `Add ${rs.title} to favourites`}
          onClick={() => toggleFavorite(rs.key)}
          className="rounded p-1 text-ink-muted hover:text-accent"
        >
          <Star aria-hidden className={cn('size-5', fav && 'fill-accent text-accent')} />
        </button>
      </div>
      <p className="mt-2 flex-1 text-sm text-ink-muted">{rs.description}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {rs.functions.slice(0, 4).map((f) => (
          <Pill key={f}>{f}</Pill>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-divider pt-3">
        <UsageLine views={usage.views} users={usage.users} />
        <button type="button" onClick={onOpen} className="shrink-0 text-sm font-semibold text-accent hover:underline">
          {rs.reportIds.length} reports →
        </button>
      </div>
    </article>
  );
}

function ReportRow({ report }: { report: Report }) {
  return (
    <li className="rounded-lg border border-card-border p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              demoToast(`“${report.name}”`);
            }}
            className="inline-flex items-center gap-1.5 font-semibold hover:text-accent"
          >
            {report.name} <ExternalLink aria-hidden className="size-3.5" />
          </a>
          <p className="mt-0.5 text-sm text-ink-muted">{report.description}</p>
        </div>
        <span className="shrink-0 text-xs text-ink-muted">Updated {formatDate(report.updated)}</span>
      </div>
      <p className="mt-2 text-xs text-ink-muted">
        <span className="font-semibold text-ink">Pages:</span> {report.pages.join(' · ')}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
        <Database aria-hidden className="size-3.5 text-ink-muted" />
        {report.models.map((k) => (
          <a key={k} href={modelViewHref(k)} className="text-blue hover:underline">
            {modelByKey(k)?.name ?? k}
          </a>
        ))}
        <span className="ml-auto">
          <UsageLine views={report.usage.views} users={report.usage.users} />
        </span>
      </div>
    </li>
  );
}

export function ReportSpaceDrawer({ rs, onClose }: { rs: ReportSpace; onClose: () => void }) {
  const [audience, setAudience] = useState<string>('all');
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  const ids = audience === 'all' ? rs.reportIds : (rs.audiences.find((a) => a.name === audience)?.reportIds ?? []);
  const reports = ids.map(reportById).filter((x): x is Report => !!x);
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-scrim" aria-hidden onClick={onClose} />
      <aside role="dialog" aria-modal="true" aria-labelledby="drawer-title" className="relative flex h-full w-full max-w-2xl animate-rise flex-col overflow-y-auto border-l border-card-border bg-page p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">
              {rs.kind} · {segmentName(rs.segment)}
            </p>
            <h2 id="drawer-title" className="mt-1 text-2xl font-bold">
              {rs.title} Report Space
            </h2>
            <p className="mt-1 text-sm text-ink-muted">{rs.description}</p>
            <p className="mt-1 text-xs text-ink-muted">Workspace: {rs.workspace}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded p-1 hover:bg-surface">
            <X aria-hidden className="size-6" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => demoToast(`The ${rs.title} Report Space`)}
          className="mt-4 inline-flex w-fit items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-bold text-on-accent hover:bg-accent-strong"
        >
          Open Report Space <ExternalLink aria-hidden className="size-4" />
        </button>
        <div role="group" aria-label="Audience" className="mt-6 flex flex-wrap gap-2">
          {['all', ...rs.audiences.map((a) => a.name)].map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={audience === name}
              onClick={() => setAudience(name)}
              className={cn('rounded-full border px-3 py-1 text-xs font-semibold', audience === name ? 'border-accent bg-accent-tint text-ink' : 'border-card-border text-ink-muted hover:text-ink')}
            >
              {name === 'all' ? `All reports (${rs.reportIds.length})` : name}
            </button>
          ))}
        </div>
        <ul className="mt-4 space-y-3">
          {reports.map((rep) => (
            <ReportRow key={rep.id} report={rep} />
          ))}
        </ul>
      </aside>
    </div>
  );
}

export function ReportSpaceGrid({ variant = 'full' }: { variant?: 'full' | 'preview' }) {
  const [text, setText] = useState('');
  const [segment, setSegment] = useState<SegmentCode | 'all'>('all');
  const [fn, setFn] = useState<BusinessFunction | 'all'>('all');
  const [openKey, setOpenKey] = useState<string | null>(null);
  const favorites = useFavorites();

  const results = useMemo(() => querySpaces(REPORT_SPACES, { text, segment, fn }), [text, segment, fn]);
  const shown =
    variant === 'preview'
      ? [...REPORT_SPACES].sort((a, b) => Number(favorites.includes(b.key)) - Number(favorites.includes(a.key)) || spaceUsage(b).views - spaceUsage(a).views).slice(0, 3)
      : [...results].sort((a, b) => Number(favorites.includes(b.key)) - Number(favorites.includes(a.key)));
  const open = REPORT_SPACES.find((rs) => rs.key === openKey);

  return (
    <section className="mt-10" aria-labelledby="report-spaces-heading">
      <SectionHeader id="report-spaces-heading" title={variant === 'preview' ? 'Report Spaces' : `${results.length} Report Spaces`} more={variant === 'preview' ? { page: 'report-spaces', label: 'Browse all Report Spaces' } : undefined} />
      {variant === 'full' && (
        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_auto_auto]">
          <label className="relative">
            <span className="sr-only">Search Report Spaces</span>
            <Search aria-hidden className="absolute top-2.5 left-3 size-4 text-ink-muted" />
            <input className={cn(inputClass, 'pl-9')} placeholder="Search by name, report or page" value={text} onChange={(e) => setText(e.target.value)} />
          </label>
          <select aria-label="Business segment" className={inputClass} value={segment} onChange={(e) => setSegment(e.target.value as SegmentCode | 'all')}>
            <option value="all">All segments</option>
            {SEGMENTS.map((s) => (
              <option key={s.code} value={s.code}>
                {s.name}
              </option>
            ))}
          </select>
          <select aria-label="Function" className={inputClass} value={fn} onChange={(e) => setFn(e.target.value as BusinessFunction | 'all')}>
            <option value="all">All functions</option>
            {FUNCTIONS.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </div>
      )}
      {shown.length ? (
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((rs) => (
            <ReportSpaceCard key={rs.key} rs={rs} onOpen={() => setOpenKey(rs.key)} />
          ))}
        </div>
      ) : (
        <p className="card mt-4 flex items-center gap-2 p-6 text-ink-muted">
          <LayoutGrid aria-hidden className="size-5" /> No Report Spaces match. Clear a filter or try another word.
        </p>
      )}
      {open && <ReportSpaceDrawer rs={open} onClose={() => setOpenKey(null)} />}
    </section>
  );
}

import { useState } from 'react';

import { HIGHLIGHT_TABS, HIGHLIGHTS, MONTHLY_USAGE, type HighlightTab } from '@/data/content';
import { REPORT_SPACES, spaceUsage } from '@/data/reports';
import { cn, compact, formatDate, formatNumber } from '@/lib/utils';

import { SectionHeader } from './ui';

export function HighlightsPanel() {
  const [tab, setTab] = useState<HighlightTab>('highlights');
  const current = HIGHLIGHT_TABS.find((t) => t.id === tab)!;
  const item = HIGHLIGHTS[tab][0];
  return (
    <section aria-labelledby="highlights" className="mt-10">
      <h2 id="highlights" className="sr-only">
        Highlights
      </h2>
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <article className="card header-gradient flex min-h-52 flex-col justify-between p-6" aria-label={current.label}>
          <div>
            <p className="eyebrow">{current.label}</p>
            {item ? (
              <>
                <h3 className="mt-2 text-xl font-bold tracking-tight">{item.title}</h3>
                {item.date && <p className="mt-1 text-xs text-ink-muted">{formatDate(item.date)}</p>}
                <p className="mt-2 text-ink-muted">{item.body}</p>
              </>
            ) : (
              <p className="mt-2 text-ink-muted">{current.empty}</p>
            )}
          </div>
          {item?.cta && (
            <a href={item.cta.href} className="mt-4 w-fit rounded-md bg-accent px-4 py-2 text-sm font-bold text-on-accent hover:bg-accent-strong">
              {item.cta.label} →
            </a>
          )}
        </article>
        <div className="grid gap-3">
          {HIGHLIGHT_TABS.filter((t) => t.id !== tab).map((t) => (
            <button key={t.id} type="button" aria-label={`Show ${t.label}`} onClick={() => setTab(t.id)} className="card p-4 text-left hover:border-accent/60">
              <span className="text-xs font-bold tracking-[0.15em] text-ink-muted uppercase">{t.label}</span>
              <span className="mt-1 block font-semibold">{HIGHLIGHTS[t.id][0]?.title ?? t.empty}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AdoptionStrip() {
  const [mode, setMode] = useState<'monthly' | 'cumulative'>('monthly');
  const last = MONTHLY_USAGE[MONTHLY_USAGE.length - 1];
  const totalViews = MONTHLY_USAGE.reduce((n, m) => n + m.views, 0);
  const top = [...REPORT_SPACES].map((rs) => ({ rs, ...spaceUsage(rs) })).sort((a, b) => b.views - a.views).slice(0, 5);
  let running = 0;
  const series = MONTHLY_USAGE.map((m) => ({ ...m, value: mode === 'monthly' ? m.views : (running += m.views) }));
  const max = Math.max(...series.map((s) => s.value));
  const W = 520;
  const H = 150;
  const bw = W / series.length;

  return (
    <section aria-labelledby="adoption" className="mt-10">
      <SectionHeader id="adoption" title="Adoption" />
      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1fr_2fr]">
        <div className="card p-5">
          <h3 className="text-xs font-semibold tracking-[0.15em] text-ink-muted uppercase">At a glance</h3>
          <dl className="mt-3 space-y-3">
            {[
              [formatNumber(last.users), 'Active report viewers · this month'],
              [compact(totalViews), 'Report views · last 12 months'],
              [String(REPORT_SPACES.length), 'Live Report Spaces'],
            ].map(([v, l]) => (
              <div key={l} className="flex flex-col-reverse">
                <dt className="text-xs text-ink-muted">{l}</dt>
                <dd className="font-display text-2xl font-bold">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="card p-5">
          <h3 className="text-xs font-semibold tracking-[0.15em] text-ink-muted uppercase">Most used · 30 days</h3>
          <ol className="mt-3 space-y-2 text-sm">
            {top.map(({ rs, views }) => (
              <li key={rs.key} className="flex items-baseline justify-between gap-3">
                <span className="truncate">{rs.title}</span>
                <span className="shrink-0 text-xs text-ink-muted">{formatNumber(views)} views</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xs font-semibold tracking-[0.15em] text-ink-muted uppercase">{mode === 'monthly' ? 'Monthly views' : 'Cumulative views'} · 2026</h3>
            <div role="group" aria-label="Trend" className="flex rounded border border-card-border text-xs">
              {(['monthly', 'cumulative'] as const).map((m) => (
                <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={cn('px-2 py-1 capitalize', mode === m ? 'bg-accent-tint text-ink' : 'text-ink-muted')}>
                  {m}
                </button>
              ))}
            </div>
          </div>
          <svg viewBox={`0 0 ${W} ${H + 18}`} className="mt-3 w-full" role="img" aria-label="Report views by month">
            {series.map((s, i) => {
              const h = (s.value / max) * H;
              return (
                <g key={s.month}>
                  <rect x={i * bw + 4} y={H - h} width={bw - 8} height={h} rx={3} fill="var(--color-accent)" opacity={i === series.length - 1 ? 1 : 0.65}>
                    <title>
                      {s.month}: {formatNumber(s.value)} views
                    </title>
                  </rect>
                  <text x={i * bw + bw / 2} y={H + 14} textAnchor="middle" fontSize="10" fill="var(--color-ink-muted)">
                    {new Date(`${s.month}-01T00:00:00Z`).toLocaleString('en-US', { month: 'short', timeZone: 'UTC' })}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </section>
  );
}

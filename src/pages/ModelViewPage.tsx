import { ArrowLeft, BookOpen } from 'lucide-react';
import { useState } from 'react';

import { AccessPill, CertificationPill, RequestModelAccess } from '@/components/DataModels';
import { SectionHeader } from '@/components/ui';
import { modelByKey, type DataModel, type TableRole } from '@/data/models';
import { downstreamReports } from '@/data/reports';
import { layoutModel } from '@/lib/diagram';
import { dictionaryHref, hrefFor } from '@/lib/routes';
import { demoToast } from '@/lib/toast';
import { formatDate, formatNumber } from '@/lib/utils';

const ROLE_COLOR: Record<TableRole, string> = { fact: 'var(--color-accent)', dim: 'var(--color-blue)', date: 'var(--color-slate)' };
const ROLE_LABEL: Record<TableRole, string> = { fact: 'Fact', dim: 'Dimension', date: 'Date' };
const ROLE_BADGE: Record<TableRole, string> = { fact: 'F', dim: 'D', date: 'T' };

function Diagram({ model }: { model: DataModel }) {
  const layout = layoutModel(model);
  const [hover, setHover] = useState<string | null>(null);
  const lit = (e: { from: string; to: string }) => !hover || e.from === hover || e.to === hover;
  return (
    <div className="card mt-4 overflow-x-auto p-3">
      <svg viewBox={`0 0 ${layout.width} ${layout.height}`} width={layout.width} height={layout.height} role="img" aria-label={`${model.name} inverted-L star schema diagram`}>
        <defs>
          <marker id="filter-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="var(--color-ink-muted)" />
          </marker>
        </defs>
        {layout.edges.map((e, i) => {
          const [[fx, fy], [dx, dy]] = e.points;
          const mx = (fx + dx) / 2;
          const my = (fy + dy) / 2;
          // Small arrow at the midpoint pointing from the dimension to the fact (filter direction).
          const ux = (fx - dx) / (Math.hypot(fx - dx, fy - dy) || 1);
          const uy = (fy - dy) / (Math.hypot(fx - dx, fy - dy) || 1);
          const on = lit(e);
          const stroke = on && hover ? 'var(--color-accent)' : 'var(--color-ink-muted)';
          const label = (x: number, y: number, t: string) => (
            <text x={x} y={y} fontSize="11" fontWeight={700} textAnchor="middle" dominantBaseline="middle" fill={stroke}>
              {t}
            </text>
          );
          return (
            <g key={i} opacity={on ? 1 : 0.18}>
              <line x1={fx} y1={fy} x2={dx} y2={dy} stroke={stroke} strokeWidth={on && hover ? 2 : 1.4} strokeDasharray={e.active ? undefined : '5 4'}>
                <title>
                  {e.to} (1) → {e.from} (*){e.active ? '' : ' · inactive'}
                  {e.both ? ' · both directions' : ''}
                </title>
              </line>
              <line x1={mx - ux * 4} y1={my - uy * 4} x2={mx + ux * 4} y2={my + uy * 4} stroke="transparent" markerEnd="url(#filter-arrow)" markerStart={e.both ? 'url(#filter-arrow)' : undefined} />
              {label(dx - ux * -12 + uy * 8, dy - uy * -12 - ux * 8, '1')}
              {label(fx - ux * 12 + uy * 8, fy - uy * 12 - ux * 8, '*')}
            </g>
          );
        })}
        {layout.boxes.map((b) => (
          <a key={b.name} href={dictionaryHref(model.key, b.name)} onMouseEnter={() => setHover(b.name)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(b.name)} onBlur={() => setHover(null)}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={10} fill="var(--color-surface)" stroke={hover === b.name ? 'var(--color-accent)' : 'var(--color-card-border)'} strokeWidth={hover === b.name ? 2 : 1} />
            <circle cx={b.x + 18} cy={b.y + b.h / 2} r={10} fill={ROLE_COLOR[b.role]} />
            <text x={b.x + 18} y={b.y + b.h / 2 + 4} fontSize="11" fontWeight={700} textAnchor="middle" fill="#ffffff">
              {ROLE_BADGE[b.role]}
            </text>
            <text x={b.x + 36} y={b.y + b.h / 2 - 3} fontSize="12" fontWeight={700} fill="var(--color-ink)">
              {b.name}
            </text>
            <text x={b.x + 36} y={b.y + b.h / 2 + 12} fontSize="10" fill="var(--color-ink-muted)">
              {ROLE_LABEL[b.role]}
            </text>
          </a>
        ))}
      </svg>
    </div>
  );
}

export function ModelViewPage({ modelKey }: { modelKey: string }) {
  const model = modelByKey(modelKey);
  if (!model)
    return (
      <p className="card p-6">
        No Data Model called “{modelKey}”.{' '}
        <a href={hrefFor('data-models')} className="text-accent hover:underline">
          Back to Data Models
        </a>
      </p>
    );
  const reports = downstreamReports(model.key);
  return (
    <>
      <a href={hrefFor('data-models')} className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink">
        <ArrowLeft aria-hidden className="size-4" /> Data Models
      </a>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Model view · {model.workspace}</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">{model.name}</h1>
          <p className="mt-2 max-w-3xl text-ink-muted">{model.description}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <CertificationPill model={model} />
            <AccessPill model={model} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={dictionaryHref(model.key)} className="inline-flex items-center gap-1.5 rounded-md bg-accent px-4 py-2 text-sm font-bold text-on-accent hover:bg-accent-strong">
            <BookOpen aria-hidden className="size-4" /> Data dictionary
          </a>
          {!model.hasAccess && <RequestModelAccess model={model} />}
        </div>
      </div>

      <dl className="card mt-6 grid grid-cols-2 gap-4 p-5 text-sm md:grid-cols-4">
        {[
          ['Owner', model.owner],
          ['Data steward', model.steward],
          ['Storage mode', model.storageMode],
          ['Size', `${formatNumber(model.sizeMB)} MB`],
          ['Refresh schedule', model.refresh.schedule],
          ['Last refresh', `${formatDate(model.refresh.lastRefresh)} · ${model.refresh.status}`],
          ['Refresh duration', model.refresh.durationMinutes ? `${model.refresh.durationMinutes} min` : '—'],
          ['Sources', model.sources.join(', ')],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs text-ink-muted">{k}</dt>
            <dd className="mt-0.5 font-medium">{v}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-8" aria-labelledby="diagram">
        <SectionHeader id="diagram" title="Diagram" />
        <p className="mt-2 text-sm text-ink-muted">Inverted-L star schema: facts (F) on the left, dimensions (D) along the top, and date dimensions (T) along the bottom. 1 marks the dimension end, * the fact end, and arrows show filter direction. Dashed lines are inactive. Hover a table to highlight its relationships; select it to open the dictionary.</p>
        <Diagram model={model} />
      </section>

      <section className="mt-8" aria-labelledby="tables">
        <SectionHeader id="tables" title={`Tables (${model.tables.length})`} />
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-ink-muted uppercase">
              <tr>
                <th className="px-4 py-2">Table</th>
                <th className="px-4 py-2">Type</th>
                <th className="px-4 py-2 text-right">Rows</th>
                <th className="px-4 py-2 text-right">Columns</th>
                <th className="px-4 py-2 text-right">Measures</th>
              </tr>
            </thead>
            <tbody>
              {model.tables.map((t) => (
                <tr key={t.name} className="border-t border-divider">
                  <td className="px-4 py-2">
                    <a href={dictionaryHref(model.key, t.name)} className="font-semibold hover:text-accent">
                      {t.name}
                    </a>
                    <p className="text-xs text-ink-muted">{t.description}</p>
                  </td>
                  <td className="px-4 py-2" style={{ color: ROLE_COLOR[t.role] }}>
                    {ROLE_LABEL[t.role]}
                  </td>
                  <td className="px-4 py-2 text-right">{formatNumber(t.rows)}</td>
                  <td className="px-4 py-2 text-right">{t.columns.length}</td>
                  <td className="px-4 py-2 text-right">{t.measures.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-8" aria-labelledby="downstream">
        <SectionHeader id="downstream" title={`Downstream reports (${reports.length})`} />
        <ul className="mt-4 grid gap-2 md:grid-cols-2">
          {reports.map((r) => (
            <li key={r.id}>
              <button type="button" onClick={() => demoToast(`“${r.name}”`)} className="card w-full p-3 text-left hover:border-accent/60">
                <span className="block font-semibold">{r.name}</span>
                <span className="block text-xs text-ink-muted">
                  {r.workspace} · {formatNumber(r.usage.views)} views in 30 days
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

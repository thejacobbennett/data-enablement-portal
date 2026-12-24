import { ArrowLeft, Calculator, Columns3, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

import { inputClass } from '@/components/ui';
import { modelByKey } from '@/data/models';
import { metricEvidence } from '@/data/metricEvidence';
import { downstreamReports } from '@/data/reports';
import { dictionaryHref, hrefFor, modelViewHref } from '@/lib/routes';
import { cn } from '@/lib/utils';

interface Field {
  kind: 'measure' | 'column';
  table: string;
  name: string;
  type: string;
  folder: string;
  description: string;
  expression?: string;
}

export function DictionaryPage({ modelKey, table }: { modelKey: string; table: string }) {
  const model = modelByKey(modelKey);
  const [text, setText] = useState('');
  const fields = useMemo<Field[]>(() => {
    if (!model) return [];
    return model.tables.flatMap((t) => [
      ...t.measures.map((m) => ({ kind: 'measure' as const, table: t.name, name: m.name, type: m.type, folder: m.folder, description: m.description, expression: m.expression })),
      ...t.columns.map((c) => ({ kind: 'column' as const, table: t.name, name: c.name, type: c.type, folder: c.folder ?? '', description: c.description })),
    ]);
  }, [model]);

  if (!model)
    return (
      <p className="card p-6">
        No Data Model called “{modelKey}”.{' '}
        <a href={hrefFor('data-models')} className="text-accent hover:underline">
          Back to Data Models
        </a>
      </p>
    );

  const needle = text.trim().toLowerCase();
  const shown = fields.filter((f) => (!table || f.table === table) && (!needle || `${f.name} ${f.description} ${f.folder}`.toLowerCase().includes(needle)));

  return (
    <>
      <a href={modelViewHref(model.key)} className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink">
        <ArrowLeft aria-hidden className="size-4" /> {model.name}
      </a>
      <p className="eyebrow mt-3">Data dictionary</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight">{model.name}</h1>
      <section className="card mt-4 p-4 text-sm">
        <h2 className="font-semibold">Analytical evidence</h2>
        <p className="mt-1 text-ink-muted">Fictional catalogue metadata only; not engine-validated. Review source, ownership and refresh in the <a href={modelViewHref(model.key)} className="text-accent underline">model view</a>. This model has {downstreamReports(model.key).length} downstream report references, not verified measure-level lineage.</p>
      </section>
      <div className="mt-6 grid gap-6 lg:grid-cols-[240px_1fr]">
        <nav aria-label="Tables" className="space-y-1">
          <a href={dictionaryHref(model.key)} className={cn('block rounded-md px-3 py-1.5 text-sm', !table ? 'bg-accent-tint font-semibold' : 'text-ink-muted hover:text-ink')}>
            All tables ({fields.length})
          </a>
          {model.tables.map((t) => (
            <a key={t.name} href={dictionaryHref(model.key, t.name)} className={cn('block truncate rounded-md px-3 py-1.5 text-sm', table === t.name ? 'bg-accent-tint font-semibold' : 'text-ink-muted hover:text-ink')}>
              {t.name}
            </a>
          ))}
        </nav>
        <div className="min-w-0">
          {table && <p className="mb-3 text-sm text-ink-muted">{model.tables.find((t) => t.name === table)?.description}</p>}
          <label className="relative block max-w-md">
            <span className="sr-only">Search fields</span>
            <Search aria-hidden className="absolute top-2.5 left-3 size-4 text-ink-muted" />
            <input className={cn(inputClass, 'pl-9')} placeholder="Search fields" value={text} onChange={(e) => setText(e.target.value)} />
          </label>
          <ul className="mt-4 space-y-2">
            {shown.map((f) => {
              const evidence = f.kind === 'measure' ? metricEvidence(model.key, f.table, f.name) : undefined;
              return (
              <li key={`${f.table}/${f.kind}/${f.name}`} className="card p-4">
                <div className="flex flex-wrap items-center gap-2">
                  {f.kind === 'measure' ? <Calculator aria-hidden className="size-4 text-accent" /> : <Columns3 aria-hidden className="size-4 text-blue" />}
                  <span className="font-semibold">{f.name}</span>
                  <span className="text-xs text-ink-muted">
                    {f.table}
                    {f.folder && ` · ${f.folder}`} · {f.type}
                  </span>
                </div>
                <p className="mt-1 text-sm text-ink-muted">{f.description}</p>
                {f.expression && <pre className="mt-2 overflow-x-auto rounded-md bg-page px-3 py-2 text-xs text-ink-muted">{f.expression}</pre>}
                {f.kind === 'measure' && (
                  <details className="mt-3 border-t border-line pt-2 text-sm">
                    <summary className="cursor-pointer font-medium text-accent">Analytical evidence {evidence ? '· worked example' : '· not documented'}</summary>
                    {evidence ? (
                      <div className="mt-3 space-y-2 text-ink-muted">
                        {([['Purpose', evidence.purpose], ['Source', evidence.source], ['Assumptions', evidence.assumption], ['Scope and exclusions', evidence.scope], ['Validation status', evidence.validation], ['Sensitivity', evidence.sensitivity]]).map(([label, value]) => <p key={label}><b className="text-ink">{label}:</b> {value}</p>)}
                        <a href={evidence.caseUrl} target="_blank" rel="noreferrer" className="text-accent underline">Reproduce the independent finance lab (separate synthetic data)</a>
                      </div>
                    ) : <p className="mt-2 text-ink-muted">No measure-level assumptions, exclusions or validation evidence supplied in this prototype. Confirm these with the model steward before relying on the measure.</p>}
                  </details>
                )}
              </li>
            ); })}
            {!shown.length && <li className="card p-4 text-ink-muted">No fields match.</li>}
          </ul>
        </div>
      </div>
    </>
  );
}

import { BadgeCheck, BookOpen, CheckCircle2, ChevronDown, Clock, Database, ExternalLink, FileBarChart, Lock, Network, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

import { filterModels, measureCount, MODEL_WORKSPACES, MODELS, type DataModel } from '@/data/models';
import { downstreamLabel, downstreamReports } from '@/data/reports';
import { dictionaryHref, modelViewHref } from '@/lib/routes';
import { demoToast, showToast } from '@/lib/toast';
import { cn, formatDate } from '@/lib/utils';

import { inputClass, Pill, SectionHeader } from './ui';

export function CertificationPill({ model }: { model: DataModel }) {
  const tone = model.certification === 'Certified' ? 'teal' : model.certification === 'Promoted' ? 'blue' : 'muted';
  return (
    <Pill tone={tone}>
      <BadgeCheck aria-hidden className="size-3.5" /> {model.certification}
    </Pill>
  );
}

export function AccessPill({ model }: { model: DataModel }) {
  return model.hasAccess ? (
    <Pill tone="pos">
      <CheckCircle2 aria-hidden className="size-3.5" /> Has access
    </Pill>
  ) : (
    <Pill tone="slate">
      <Lock aria-hidden className="size-3.5" /> No access
    </Pill>
  );
}

export function RequestModelAccess({ model }: { model: DataModel }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  if (!open)
    return (
      <button type="button" className="rounded-md border border-accent px-3 py-1.5 text-sm font-semibold text-accent hover:bg-accent-tint" onClick={() => setOpen(true)}>
        Request access
      </button>
    );
  return (
    <div className="w-full rounded-md border border-card-border p-3">
      <label className="block text-xs text-ink-muted" htmlFor={`reason-${model.key}`}>
        What will you use it for? (helps the model owner approve faster)
      </label>
      <textarea id={`reason-${model.key}`} rows={3} className={cn(inputClass, 'mt-1')} value={reason} onChange={(e) => setReason(e.target.value)} />
      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          className="rounded-md bg-accent px-3 py-1.5 text-sm font-bold text-on-accent hover:bg-accent-strong"
          onClick={() => {
            setOpen(false);
            setReason('');
            showToast(`Demo: an access request for ${model.name} would go to ${model.owner}.`);
          }}
        >
          Send request
        </button>
        <button type="button" className="text-sm text-ink-muted hover:text-ink" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
    </div>
  );
}

function Downstream({ model }: { model: DataModel }) {
  const [open, setOpen] = useState(false);
  const reports = downstreamReports(model.key);
  return (
    <div className="mt-3 border-t border-divider pt-3">
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 text-sm font-semibold text-ink-muted hover:text-ink">
        <FileBarChart aria-hidden className="size-4" />
        {downstreamLabel(reports.length)}
        <ChevronDown aria-hidden className={cn('size-4 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <ul className="mt-2 space-y-1 text-sm">
          {reports.map((r) => (
            <li key={r.id} className="flex flex-wrap items-baseline gap-x-2">
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  demoToast(`“${r.name}”`);
                }}
                className="inline-flex items-center gap-1 hover:text-accent"
              >
                {r.name} <ExternalLink aria-hidden className="size-3" />
              </a>
              <span className="text-xs text-ink-muted">{r.workspace}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ModelCard({ model }: { model: DataModel }) {
  return (
    <article className="card flex flex-col p-5" aria-label={model.name}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="flex items-center gap-2 text-lg font-bold">
          <Database aria-hidden className="size-5 text-accent" /> {model.name}
        </h3>
        <div className="flex flex-wrap gap-1.5">
          <CertificationPill model={model} />
          <AccessPill model={model} />
        </div>
      </div>
      <p className="mt-2 flex-1 text-sm text-ink-muted">{model.description}</p>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-xs sm:grid-cols-4">
        <div>
          <dt className="text-ink-muted">Owner</dt>
          <dd>{model.owner}</dd>
        </div>
        <div>
          <dt className="text-ink-muted">Tables · measures</dt>
          <dd>
            {model.tables.length} · {measureCount(model)}
          </dd>
        </div>
        <div>
          <dt className="text-ink-muted">Storage</dt>
          <dd>{model.storageMode}</dd>
        </div>
        <div>
          <dt className="inline-flex items-center gap-1 text-ink-muted">
            <Clock aria-hidden className="size-3" /> Refreshed
          </dt>
          <dd>{formatDate(model.refresh.lastRefresh)}</dd>
        </div>
      </dl>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <a href={modelViewHref(model.key)} className="inline-flex items-center gap-1.5 rounded-md border border-card-border px-3 py-1.5 text-sm font-semibold hover:border-accent">
          <Network aria-hidden className="size-4" /> Model view
        </a>
        <a href={dictionaryHref(model.key)} className="inline-flex items-center gap-1.5 rounded-md border border-card-border px-3 py-1.5 text-sm font-semibold hover:border-accent">
          <BookOpen aria-hidden className="size-4" /> Data dictionary
        </a>
        {!model.hasAccess && <RequestModelAccess model={model} />}
      </div>
      <Downstream model={model} />
    </article>
  );
}

export function DataModelsSection({ variant = 'full' }: { variant?: 'full' | 'preview' }) {
  const [text, setText] = useState('');
  const filtered = useMemo(() => filterModels(MODELS, text), [text]);

  if (variant === 'preview') {
    const top = [...MODELS].sort((a, b) => downstreamReports(b.key).length - downstreamReports(a.key).length).slice(0, 4);
    return (
      <section className="mt-10" aria-labelledby="models-preview">
        <SectionHeader id="models-preview" title="Data Models" more={{ page: 'data-models', label: 'See all Data Models' }} />
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {top.map((m) => (
            <li key={m.key}>
              <a href={modelViewHref(m.key)} className="card flex items-center gap-3 p-4 hover:border-accent/60">
                <Database aria-hidden className="size-5 shrink-0 text-accent" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{m.name}</span>
                  <span className="block truncate text-xs text-ink-muted">{m.description}</span>
                </span>
                <span className="shrink-0 text-xs text-ink-muted">{downstreamLabel(downstreamReports(m.key).length)}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <>
      <label className="relative mt-8 block max-w-xl">
        <span className="sr-only">Search Data Models</span>
        <Search aria-hidden className="absolute top-2.5 left-3 size-4 text-ink-muted" />
        <input className={cn(inputClass, 'pl-9')} placeholder="Search by model, table, owner or description" value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      {MODEL_WORKSPACES.map((ws) => {
        const models = filtered.filter((m) => m.workspace === ws);
        if (!models.length) return null;
        return (
          <section key={ws} className="mt-8" aria-label={ws}>
            <SectionHeader title={`${ws} (${models.length})`} />
            <div className="mt-4 grid gap-4 xl:grid-cols-2">
              {models.map((m) => (
                <ModelCard key={m.key} model={m} />
              ))}
            </div>
          </section>
        );
      })}
      {!filtered.length && <p className="card mt-6 p-6 text-ink-muted">No Data Models match “{text}”.</p>}
    </>
  );
}

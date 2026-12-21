import type { ReactNode } from 'react';
import { Bot, BookOpen, Calculator, FileSpreadsheet, FlaskConical, LayoutTemplate, PlusCircle, Sparkles, Wallet, type LucideIcon } from 'lucide-react';

import { EXTERNAL, INTERNAL_TOOLS, IN_DEVELOPMENT, PLATFORM_TOOLS, type BuildStatus, type InDevelopmentItem, type Tool } from '@/data/content';
import { segmentName } from '@/data/org';
import { hrefFor } from '@/lib/routes';
import { demoToast } from '@/lib/toast';

import { Pill, SectionHeader } from './ui';

const TOOL_ICONS: Record<string, LucideIcon> = {
  'reporting-studio': LayoutTemplate,
  'data-dictionary': BookOpen,
  'budget-builder': Wallet,
  'pricing-calculator': Calculator,
  'request-new-data': PlusCircle,
  'data-agents': Bot,
  copilot: Sparkles,
  excel: FileSpreadsheet,
};

function Tile({ icon: Icon, title, description, tags, action }: { icon: LucideIcon; title: string; description: string; tags?: string[]; action: ReactNode }) {
  return (
    <article className="card flex flex-col p-5" aria-label={title}>
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-lg bg-accent-tint">
          <Icon aria-hidden className="size-5 text-accent" />
        </span>
        <h3 className="font-bold">{title}</h3>
      </div>
      <p className="mt-3 flex-1 text-sm text-ink-muted">{description}</p>
      {tags && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <Pill key={t}>{t}</Pill>
          ))}
        </div>
      )}
      <div className="mt-4">{action}</div>
    </article>
  );
}

function ToolAction({ tool }: { tool: Tool }) {
  if (tool.key === 'data-dictionary')
    return (
      <a href={hrefFor('data-models')} className="text-sm font-semibold text-accent hover:underline">
        Browse Data Models →
      </a>
    );
  if (tool.key === 'request-new-data')
    return (
      <a href={hrefFor('request')} className="text-sm font-semibold text-accent hover:underline">
        Start a request →
      </a>
    );
  return (
    <button type="button" onClick={() => demoToast(tool.title)} className="text-sm font-semibold text-accent hover:underline">
      Open {tool.title} →
    </button>
  );
}

export function InternalToolsSection({ more }: { more?: boolean }) {
  const items = more ? INTERNAL_TOOLS.slice(0, 3) : INTERNAL_TOOLS;
  return (
    <section aria-labelledby="internal-tools" className="mt-10">
      <SectionHeader id="internal-tools" title="Internal tools" more={more ? { page: 'tools', label: 'Explore analytical tools' } : undefined} />
      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((t) => (
          <Tile key={t.key} icon={TOOL_ICONS[t.key] ?? Sparkles} title={t.title} description={t.description} tags={[segmentName(t.segment), ...t.functions]} action={<ToolAction tool={t} />} />
        ))}
      </div>
    </section>
  );
}

export function PlatformToolsSection() {
  return (
    <section aria-labelledby="platform-tools" className="mt-10">
      <SectionHeader id="platform-tools" title="Platform tools" />
      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {PLATFORM_TOOLS.map((t) => (
          <Tile
            key={t.key}
            icon={TOOL_ICONS[t.key] ?? Sparkles}
            title={t.title}
            description={t.description}
            action={
              <a href={t.url} {...EXTERNAL} className="text-sm font-semibold text-accent hover:underline">
                Learn how →
              </a>
            }
          />
        ))}
      </div>
    </section>
  );
}

const STATUS_TONE: Record<BuildStatus, 'teal' | 'slate' | 'muted'> = { Pilot: 'teal', Building: 'slate', Planned: 'muted' };

function InDevCard({ item }: { item: InDevelopmentItem }) {
  return (
    <Tile
      icon={FlaskConical}
      title={item.title}
      description={item.description}
      tags={[segmentName(item.segment), ...item.functions]}
      action={
        <div className="flex items-center justify-between gap-3">
          <Pill tone={STATUS_TONE[item.status]}>{item.status}</Pill>
          <button type="button" onClick={() => demoToast('Demo requests')} className="text-sm font-semibold text-accent hover:underline">
            Ask for a demo →
          </button>
        </div>
      }
    />
  );
}

export function InDevelopmentSections() {
  const analytics = IN_DEVELOPMENT.filter((i) => i.kind !== 'dataModel');
  const models = IN_DEVELOPMENT.filter((i) => i.kind === 'dataModel');
  return (
    <>
      <section aria-labelledby="in-dev-analytics" className="mt-10">
        <SectionHeader id="in-dev-analytics" title="Reports & analytical tools" />
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {analytics.map((i) => (
            <InDevCard key={i.key} item={i} />
          ))}
        </div>
      </section>
      <section aria-labelledby="in-dev-models" className="mt-10">
        <SectionHeader id="in-dev-models" title="Data models to build on" />
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {models.map((i) => (
            <InDevCard key={i.key} item={i} />
          ))}
        </div>
      </section>
    </>
  );
}

export function InDevelopmentPreview() {
  return (
    <section aria-labelledby="in-dev-preview" className="mt-10">
      <SectionHeader id="in-dev-preview" title="Under construction" more={{ page: 'in-development', label: 'See everything under construction' }} />
      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {IN_DEVELOPMENT.filter((i) => i.status === 'Pilot').map((i) => (
          <InDevCard key={i.key} item={i} />
        ))}
      </div>
    </section>
  );
}

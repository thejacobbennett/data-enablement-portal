import { BarChart3, GraduationCap, Layers, type LucideIcon } from 'lucide-react';

import { Hero } from '@/components/ui';
import { EXTERNAL } from '@/data/content';

const CAREER_PATH = 'https://learn.microsoft.com/en-us/training/career-paths/data-analyst';

const TOOLS: readonly { name: string; description: string; href: string; icon: LucideIcon; color: string }[] = [
  {
    name: 'Power BI',
    description: 'Build reports and dashboards on trusted semantic models.',
    href: 'https://learn.microsoft.com/en-us/training/powerplatform/power-bi',
    icon: BarChart3,
    color: 'var(--color-accent)',
  },
  {
    name: 'Fabric',
    description: 'Lakehouses, pipelines and notebooks behind the data.',
    href: 'https://learn.microsoft.com/en-us/training/fabric/',
    icon: Layers,
    color: 'var(--color-teal)',
  },
];

export function LearnPage() {
  return (
    <>
      <Hero title="Learn" subtitle="Training for Power BI and Fabric on Microsoft Learn." />

      <section className="card mt-10 flex flex-wrap items-center gap-6 p-6">
        <div className="flex size-20 shrink-0 items-center justify-center rounded-xl border border-accent/40 bg-accent/10">
          <GraduationCap aria-hidden className="size-10 text-accent" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="eyebrow">Your next step</p>
          <h2 className="mt-1 text-xl font-bold">Data analyst career path</h2>
          <p className="mt-1 text-sm text-ink-muted">Prepare, model, visualise and analyse data with Power BI.</p>
          <p className="mt-1 text-xs text-ink-muted">Self-paced · Provided by Microsoft Learn</p>
        </div>
        <a href={CAREER_PATH} {...EXTERNAL} className="rounded-md bg-accent px-4 py-2 text-sm font-bold text-on-accent hover:bg-accent-strong">
          Start the career path →
        </a>
      </section>

      <section className="mt-10" aria-labelledby="tools">
        <div className="flex items-center gap-4">
          <h2 id="tools" className="text-lg font-bold">
            Tools
          </h2>
          <div className="h-px flex-1 bg-divider" />
        </div>
        <div className="mt-4 grid gap-3">
          {TOOLS.map(({ name, description, href, icon: Icon, color }) => (
            <article key={name} aria-label={name} className="card flex flex-wrap items-center gap-4 px-5 py-4">
              <Icon aria-hidden className="size-6" style={{ color }} />
              <div className="min-w-0 flex-1">
                <h3 className="font-bold">{name}</h3>
                <p className="text-sm text-ink-muted">{description}</p>
              </div>
              <a href={href} {...EXTERNAL} className="text-sm font-medium text-accent hover:underline">
                Explore on Microsoft Learn →
              </a>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

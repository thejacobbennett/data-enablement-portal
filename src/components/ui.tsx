import { Moon, Sun } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';

import { hrefFor, type Page } from '@/lib/routes';
import { toggleTheme, useTheme } from '@/lib/theme';
import { subscribeToast } from '@/lib/toast';
import { cn } from '@/lib/utils';

const brand = (file: string) => `${import.meta.env.BASE_URL}brand/${file}`;

/** The Bulldog Analytics paw badge (maroon paw with a bar chart on a white disc). */
export function BrandMark({ className }: { className?: string }) {
  return <img src={brand('paw-badge.png')} alt="" aria-hidden className={cn('rounded-full', className)} />;
}

/** Badge, the white script "Bulldog Analytics" logo and the bold app name, for the maroon rail. */
export function BrandLockup({ compact = false }: { compact?: boolean }) {
  if (compact)
    return (
      <span className="flex items-center gap-2">
        <BrandMark className="size-8" />
        <span className="text-sm font-bold text-rail-ink">BDA Enablement Portal</span>
      </span>
    );
  return (
    <span className="flex flex-col items-center gap-2 text-center">
      <BrandMark className="size-12" />
      <img src={brand('header-logo-white.png')} alt="Bulldog Analytics" className="w-20" />
      <span className="text-[11px] leading-tight font-bold text-rail-ink">
        BDA Enablement
        <br />
        Portal
      </span>
    </span>
  );
}

/** Sun / moon button that flips the theme; the choice persists in localStorage. */
export function ThemeToggle() {
  const dark = useTheme() === 'dark';
  return (
    <button
      type="button"
      onClick={() => toggleTheme()}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Light mode' : 'Dark mode'}
      className="rounded-full border border-card-border bg-surface p-2 text-ink shadow-sm hover:border-accent"
    >
      {dark ? <Sun aria-hidden className="size-4" /> : <Moon aria-hidden className="size-4" />}
    </button>
  );
}

/** Page title block: eyebrow, large title, subtitle, on a subtle maroon-tinted gradient. */
export function Hero({ eyebrow, title, subtitle, bold = false }: { eyebrow?: string; title: string; subtitle: string; bold?: boolean }) {
  return (
    <section className="card header-gradient animate-rise px-6 py-6 sm:px-8 sm:py-8">
      {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
      <h1 className={cn('text-3xl tracking-tight sm:text-4xl', bold && 'font-bold')}>{title}</h1>
      <p className="mt-2 max-w-3xl text-ink-muted">{subtitle}</p>
    </section>
  );
}

export function SectionHeader({ id, title, more }: { id?: string; title: ReactNode; more?: { page: Page; label: string } }) {
  return (
    <div className="flex items-center gap-4">
      <h2 id={id} className="text-lg font-bold">
        {title}
      </h2>
      <div className="h-px flex-1 bg-divider" />
      {more && (
        <a href={hrefFor(more.page)} className="text-sm font-medium text-accent hover:underline">
          {more.label} →
        </a>
      )}
    </div>
  );
}

export function Pill({ children, tone = 'muted' }: { children: ReactNode; tone?: 'muted' | 'accent' | 'teal' | 'slate' | 'blue' | 'pos' | 'neg' }) {
  const tones = {
    muted: 'border-card-border text-ink-muted',
    accent: 'border-accent/60 bg-accent/10 text-accent',
    teal: 'border-teal/60 bg-teal/10 text-teal',
    slate: 'border-slate/60 bg-slate/10 text-ink',
    blue: 'border-blue/60 bg-blue/10 text-blue',
    pos: 'border-pos/40 bg-pos-bg text-pos',
    neg: 'border-neg/40 bg-neg-bg text-neg',
  };
  return <span className={cn('inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold', tones[tone])}>{children}</span>;
}

export function DemoNotice() {
  return (
    <p className="card mt-6 px-4 py-2 text-xs text-ink-muted">
      <strong className="font-semibold text-ink">Demo data.</strong> Every company, model, report and figure in this portal is fictional. Report links are placeholders.
    </p>
  );
}

/** Renders the current toast, if any. Mount once at the app root. */
export function ToastHost() {
  const [message, setMessage] = useState<string | null>(null);
  useEffect(() => subscribeToast(setMessage), []);
  if (!message) return null;
  return (
    <div role="status" className="fixed right-4 bottom-4 z-50 max-w-sm animate-rise card px-4 py-3 text-sm">
      {message}
    </div>
  );
}

export const inputClass = 'w-full rounded-md border border-card-border bg-surface px-3 py-2 text-sm placeholder:text-ink-muted focus:border-accent focus:outline-none';

import { Database, FlaskConical, GraduationCap, House, Info, LayoutGrid, LifeBuoy, Menu, Wrench, X, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

import { hrefFor, type Page } from '@/lib/routes';
import { cn } from '@/lib/utils';

import { BrandLockup, ThemeToggle } from './ui';

const GROUPS: { page: Page; label: string; icon: LucideIcon }[][] = [
  [{ page: 'home', label: 'Home', icon: House }],
  [
    { page: 'report-spaces', label: 'Report Spaces', icon: LayoutGrid },
    { page: 'data-models', label: 'Data Models', icon: Database },
    { page: 'tools', label: 'Analytical Tools', icon: Wrench },
    { page: 'in-development', label: 'Under Construction', icon: FlaskConical },
  ],
  [
    { page: 'request', label: 'Get Help', icon: LifeBuoy },
    { page: 'learn', label: 'Learn', icon: GraduationCap },
    { page: 'about', label: 'About', icon: Info },
  ],
];

/** Desktop: a fixed maroon rail. Below `md`: a maroon top bar with a menu button and the theme toggle. */
export function NavRail({ current }: { current: Page }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onHash = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('hashchange', onHash);
    document.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('hashchange', onHash);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-rail-border bg-rail px-4 py-2 text-rail-ink md:hidden">
        <button type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((o) => !o)} className="rounded p-1.5 hover:bg-rail-active">
          {open ? <X aria-hidden className="size-6" /> : <Menu aria-hidden className="size-6" />}
        </button>
        <a href={hrefFor('home')} aria-label="Home">
          <BrandLockup compact />
        </a>
        <ThemeToggle />
      </header>
      {open && (
        <div className="fixed inset-x-0 top-[49px] bottom-0 z-30 md:hidden">
          <div className="absolute inset-0 bg-scrim" aria-hidden onClick={() => setOpen(false)} />
          <nav aria-label="Main" className="relative animate-rise bg-rail px-3 py-3 text-rail-ink">
            {GROUPS.map((group, g) => (
              <ul key={g} className={cn('space-y-1', g > 0 && 'mt-2 border-t border-rail-border pt-2')}>
                {group.map(({ page, label, icon: Icon }) => (
                  <li key={page}>
                    <a
                      href={hrefFor(page)}
                      aria-current={page === current ? 'page' : undefined}
                      className={cn('flex items-center gap-3 rounded-full px-4 py-2.5 font-medium', page === current ? 'bg-rail-active text-rail-ink' : 'text-rail-ink-muted hover:bg-rail-active/50 hover:text-rail-ink')}
                    >
                      <Icon aria-hidden className="size-5" />
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            ))}
          </nav>
        </div>
      )}

      <aside className="sticky top-0 hidden h-screen w-28 shrink-0 flex-col items-center border-r border-rail-border bg-rail py-5 text-rail-ink md:flex">
        <a href={hrefFor('home')} aria-label="Home" className="mb-6">
          <BrandLockup />
        </a>
        <nav aria-label="Main" className="flex flex-col items-center gap-1.5">
          {GROUPS.map((group, g) => (
            <div key={g} className="flex flex-col items-center gap-1.5">
              {g > 0 && <hr className="my-1.5 w-12 border-rail-border" />}
              {group.map(({ page, label, icon: Icon }) => {
                const active = page === current;
                return (
                  <a
                    key={page}
                    href={hrefFor(page)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex w-22 flex-col items-center gap-1 rounded-2xl py-2 text-center text-[11px] leading-tight font-semibold transition-colors',
                      active ? 'bg-rail-active text-rail-ink shadow-md' : 'text-rail-ink-muted hover:bg-rail-active/40 hover:text-rail-ink',
                    )}
                  >
                    <Icon aria-hidden className="size-5" />
                    {label}
                  </a>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}

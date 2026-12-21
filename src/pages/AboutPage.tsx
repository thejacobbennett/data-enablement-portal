import { Hero, SectionHeader } from '@/components/ui';
import { APP_NAME, PILLARS } from '@/data/content';
import { MODELS } from '@/data/models';
import { COMPANIES, ORG_NAME, SEGMENTS } from '@/data/org';
import { REPORT_SPACES, REPORTS } from '@/data/reports';
import { hrefFor, type Page } from '@/lib/routes';

const SECTIONS: { page: Page; name: string; what: string }[] = [
  { page: 'home', name: 'Home', what: 'Highlights and announcements, a preview of each section, platform adoption and where report viewers are.' },
  { page: 'report-spaces', name: 'Report Spaces', what: 'Every published app, searchable by name, report or page and filterable by segment and function. Open one to see its audiences, reports, pages, usage and the models each report uses. Star the ones you use most.' },
  { page: 'data-models', name: 'Data Models', what: 'The semantic models reports are built on: certification, owner, refresh, access, and every downstream report. Each model has a Model view (diagram, tables, refresh details) and a searchable data dictionary.' },
  { page: 'tools', name: 'Analytical Tools', what: 'Internal tools plus the Fabric and Power BI features that help people self-serve.' },
  { page: 'in-development', name: 'Under Construction', what: 'Reports, tools and models in pilot, being built or planned.' },
  { page: 'request', name: 'Get Help', what: 'A short guided form that turns a request into a structured ticket for the data team.' },
  { page: 'learn', name: 'Learn', what: 'Training paths for Power BI and Fabric on Microsoft Learn.' },
];

export function AboutPage() {
  return (
    <>
      <Hero title="About" subtitle={`What the ${APP_NAME} is, what's in it, and how it's built.`} />

      <section className="mt-10 max-w-3xl" aria-labelledby="what">
        <p className="eyebrow">Read me</p>
        <h2 id="what" className="mt-2 text-2xl font-bold tracking-tight">
          One front door for an organisation's data and analytics.
        </h2>
        <p className="mt-3 text-ink-muted">
          The {APP_NAME} is a reference design for an enablement portal: the place business users go to find the right report, understand the data model behind it, ask for access or help, and
          learn the tools. It is a demo built by Bulldog Analytics. It shows how a central data team can make its catalogue, standards and support visible to everyone they serve.
        </p>
      </section>

      <section className="mt-10" aria-labelledby="sections">
        <SectionHeader id="sections" title="What's inside" />
        <dl className="mt-4 grid gap-3 md:grid-cols-2">
          {SECTIONS.map((s) => (
            <div key={s.page} className="card p-4">
              <dt>
                <a href={hrefFor(s.page)} className="font-bold hover:text-accent">
                  {s.name} →
                </a>
              </dt>
              <dd className="mt-1 text-sm text-ink-muted">{s.what}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-10" aria-labelledby="demo-data">
        <SectionHeader id="demo-data" title="About the demo data" />
        <div className="card mt-4 p-5 text-sm text-ink-muted">
          <p>
            Everything here describes <strong className="text-ink">{ORG_NAME}</strong>, a fictional manufacturer with {COMPANIES.length} companies in {SEGMENTS.length} segments (
            {SEGMENTS.map((s) => s.name).join(', ')}). The catalogue holds {MODELS.length} Data Models, {REPORTS.length} reports and {REPORT_SPACES.length} Report Spaces. Each report names the
            models it is built on, so downstream lists, Report Spaces and usage all agree.
          </p>
          <p className="mt-2">
            Report links, access requests and help requests are placeholders: they show a notice instead of opening anything. Favourites and draft requests are stored only in your browser.
          </p>
        </div>
      </section>

      <section className="mt-10" aria-labelledby="principles">
        <SectionHeader id="principles" title="Delivery principles" />
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {PILLARS.map((p) => (
            <article key={p.name} className="card p-5">
              <span className="text-sm font-bold" style={{ color: p.color }}>
                {p.number}
              </span>
              <h3 className="mt-1 text-lg font-bold">{p.name}</h3>
              <p className="mt-2 text-sm text-ink-muted">{p.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-10" aria-labelledby="stack">
        <SectionHeader id="stack" title="How it's built" />
        <ul className="card mt-4 list-disc space-y-1 p-5 pl-9 text-sm text-ink-muted">
          <li>React 19, TypeScript and Vite, styled with Tailwind CSS 4. Icons from Lucide.</li>
          <li>A static single-page app with hash routing: no server, no sign-in, deployable to any static host.</li>
          <li>All content lives in typed fixtures under src/data, with tests that keep models, reports and Report Spaces consistent.</li>
          <li>In a real deployment the fixtures would be replaced by a catalogue sync from the BI platform's admin APIs and the semantic models' own metadata.</li>
        </ul>
      </section>

      <section className="card mt-10 p-5">
        <p className="text-ink-muted">Questions, or interested in a portal like this for your team?</p>
        <a href="https://bulldog-analytics.com" target="_blank" rel="noopener noreferrer" className="mt-2 inline-block font-medium text-accent hover:underline">
          Visit Bulldog Analytics →
        </a>
      </section>
    </>
  );
}

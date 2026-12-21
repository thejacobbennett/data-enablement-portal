# BDA Enablement Portal

A reference design for a data and analytics enablement portal: one front door where business users find the right report, see the data model behind it, ask for access or help, and learn the tools.

It is a demo. Every company, model, report and number describes **Bulldog Analytics (demo organisation)**, a fictional multi-segment manufacturer. Report links, access requests and help requests show a notice instead of opening anything.

## Sections

| Page | What it shows |
| --- | --- |
| Home | Highlights and announcements, previews of each section, platform adoption, viewer locations |
| Report Spaces | Published apps, searchable by name, report or page, filterable by segment and function. A drawer lists each space's audiences, reports, pages, usage and source models. Favourites are kept in the browser. |
| Data Models | Semantic models with certification, owner, refresh, access state and downstream reports |
| Model view | Diagram (facts left, dimensions top, dates bottom), tables, refresh details, downstream reports |
| Data dictionary | Every table, column and measure (with DAX) for a model, searchable |
| Analytical Tools | Internal tools plus Fabric and Power BI features |
| Under Construction | Reports, tools and models in pilot, building or planned |
| Get Help | A five-step guided request; drafts are saved in the browser |
| Learn | Microsoft Learn paths for Power BI and Fabric |
| About | What the portal is, the demo data, delivery principles and the stack |

## Demo data

All fixtures are typed TypeScript in `src/data`:

- `org.ts`: 8 companies in 4 segments, business functions and owning teams
- `models.ts`: 13 star-schema models built from shared conformed dimensions, with tables, columns, measures (with DAX), relationships, refresh and access state
- `reports.ts`: 44 reports, each naming the models it reads from, and 11 Report Spaces with audiences
- `content.ts`: tools, items under construction, highlights, adoption trend, viewer locations
- `request.ts`: the Get Help questions

Models' downstream lists, Report Spaces and usage figures are all derived from the same report records. `src/data/fixtures.test.ts` checks that they stay consistent: every report's models exist, every relationship joins real columns, every report sits in exactly one Report Space and is visible to at least one audience.

## Run it

Requires Node 20+ and pnpm.

```sh
pnpm install
pnpm dev       # http://localhost:5173
pnpm test      # fixture integrity and page render tests
pnpm build     # type-check and build to dist/
```

The build is a static site with hash routing. Host `dist/` anywhere (GitHub Pages, Azure Static Web Apps, Netlify).

## Stack

React 19, TypeScript, Vite, Tailwind CSS 4, Lucide icons, Raleway and Space Grotesk via `@fontsource` (self-hosted, no font CDN). No backend and no sign-in.

## Taking it further

In a real deployment, replace the fixtures with a catalogue sync from the BI platform's admin APIs (workspaces, apps, reports, dataset lineage, usage) and each model's own metadata (`INFO.VIEW` functions), and route Get Help and access requests to a ticketing system.

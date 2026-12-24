# BDA Data Enablement Portal

**A reference implementation of an enterprise analytics enablement hub: one place to discover trusted reports, understand semantic models, find analytical tools, and get help.**

[**Live app → thejacobbennett.github.io/data-enablement-portal/**](https://thejacobbennett.github.io/data-enablement-portal/) · No sign-in required

![Data Enablement Portal home with announcements, internal tools, and fictional-data disclaimer](docs/screenshots/data-enablement-home.jpg)

## Why it exists

A well-governed data platform is only useful if people can find, understand, and confidently use what is available. This portal demonstrates how an analytics enablement team can make self-service analytics easier without sacrificing visibility into ownership, model lineage, and data quality.

## What it demonstrates

| Capability | What you can do |
| --- | --- |
| **Analytics discovery** | Browse, search, and filter published Report Spaces by business segment and function; discover reports, audiences, usage, and source models. |
| **Semantic model catalogue** | Explore model certification, ownership, refresh details, access state, and downstream report dependencies. |
| **Model lineage and data dictionary** | Explore consistent inverted-L star-schema diagrams (facts left, dimensions top, dates bottom; right-angle relationship lines) and search tables, columns, and measures, including their DAX definitions. |
| **Adoption and enablement** | See platform usage, announcements, viewer geography, analytical tools, and learning resources. |
| **Guided support** | Work through a structured request for help or access, with drafts saved in the browser. |
| **Delivery transparency** | See reports, tools, and models in pilot, development, or planning. |

**Demo scope:** Bulldog Analytics is represented by a fictional multi-segment manufacturer. All companies, reports, models, and usage figures are synthetic. Report links, access requests, and help requests show notices rather than connecting to production services.

## Analytical integrity

Open the Finance Model's data dictionary, select `FACT_Financials`, and expand **Gross Margin % → Analytical evidence**. The example documents business purpose, source, formula, scope, exclusions, validation status, and sensitivity; the supporting revenue/COGS expressions are illustrative. Undocumented measures are explicitly marked rather than presented as tested.

- Model ownership, sources, last-refresh values, certification, and model-level downstream dependencies are fictional metadata. They are not observed production status or measure-level impact analysis.
- The portal's sample date dimension uses a calendar fiscal year; its metadata must not be treated as the same dataset as the Finance Insights reporting demo.
- `pnpm test` checks fixture relationships and rendering, including evidence status. It does not execute DAX, test RLS, or reconcile a real ledger.
- The [independent finance lab](https://github.com/thejacobbennett/enterprise-analytics-playbook/blob/main/reference-implementations/finance-model/defensibility-case.md) demonstrates numerical reproduction. See the [Enterprise Analytics Playbook](https://github.com/thejacobbennett/enterprise-analytics-playbook), [Finance Insights](https://github.com/thejacobbennett/finance-insights-reporting), and [Reporting Studio](https://github.com/thejacobbennett/reporting-studio) for complementary implementation examples.

## App preview

![Searchable report catalogue organized by business segment and function](docs/screenshots/data-enablement-catalog.jpg)

*Searchable report catalogue organized by business segment and function.*

![Finance semantic model ownership, refresh and inverted-L star-schema relationships](docs/screenshots/data-enablement-finance-model.jpg)

*Finance semantic model ownership, refresh and inverted-L star-schema relationships.*

![Searchable finance model dictionary with DAX definitions](docs/screenshots/data-enablement-dictionary.jpg)

*Searchable finance model dictionary with DAX definitions.*

*Screenshots captured from the live public app on December 21, 2026, using illustrative demo data.*

## How it's built

- **React 19, TypeScript, Vite, Tailwind CSS:** static, responsive application with hash routing.
- **Data-driven catalogue:** typed fixtures model 8 companies across 4 segments, 13 star-schema semantic models, 44 reports, and 11 Report Spaces.
- **Consistent lineage:** report usage, downstream dependencies, and Report Spaces are derived from shared model and report records.
- **Data quality:** Vitest fixture integrity and render tests verify that references, model relationships, and report audiences remain consistent.
- **No backend or sign-in:** favourites and request drafts are stored on the current device.

## Sections

| Page | What it shows |
| --- | --- |
| Home | Highlights and announcements, previews of each section, platform adoption, viewer locations |
| Report Spaces | Published apps, searchable by name, report or page, filterable by segment and function. A drawer lists each space's audiences, reports, pages, usage and source models. Favourites are kept in the browser. |
| Data Models | Semantic models with certification, owner, refresh, access state and downstream reports |
| Model view | Diagram (facts left, dimensions top, dates bottom; orthogonal relationships), tables, refresh details, downstream reports |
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

The public demo is published automatically from `main` by [the GitHub Pages workflow](.github/workflows/deploy-pages.yml), which installs dependencies, runs tests and builds the app before deployment.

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


/**
 * Hand-written portal content: tools, items under construction, highlights, the
 * adoption trend and the delivery principles. All fictional demo content.
 */
import type { BusinessFunction, SegmentCode } from './org';

export const APP_NAME = 'BDA Enablement Portal';
export const TEAM_NAME = 'Data & Analytics';

/** Props for a link that leaves the app. */
export const EXTERNAL = { target: '_blank', rel: 'noopener noreferrer' } as const;

export interface Tool {
  key: string;
  title: string;
  description: string;
  segment: SegmentCode;
  functions: BusinessFunction[];
}

export const INTERNAL_TOOLS: Tool[] = [
  { key: 'reporting-studio', title: 'Reporting Studio', description: 'Start a report on a standard layout template and check it against the report standards before you publish.', segment: 'CORP', functions: ['Finance', 'IT'] },
  { key: 'data-dictionary', title: 'Data Dictionary', description: 'Look up any table, column or measure in the Data Models, with plain-language descriptions.', segment: 'CORP', functions: ['IT'] },
  { key: 'budget-builder', title: 'Budget Builder', description: 'Build and submit department budgets against the Finance Model, with prior-year actuals alongside.', segment: 'CORP', functions: ['Finance'] },
  { key: 'pricing-calculator', title: 'Pricing Calculator', description: 'Quote margin per unit for a customer and product using current standard cost and freight.', segment: 'IM', functions: ['Sales', 'Finance'] },
  { key: 'request-new-data', title: 'Request New Data', description: 'Ask for a new source, table or field to be added to a Data Model.', segment: 'CORP', functions: ['IT'] },
];

export interface PlatformTool {
  key: string;
  title: string;
  description: string;
  url: string;
}

export const PLATFORM_TOOLS: PlatformTool[] = [
  { key: 'data-agents', title: 'Fabric Data Agents', description: 'Ask questions of a Data Model in plain language and get answers grounded in its measures.', url: 'https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent' },
  { key: 'copilot', title: 'Copilot in Power BI and Fabric', description: 'Summarise a report page, draft DAX or build a page from a prompt.', url: 'https://learn.microsoft.com/en-us/power-bi/create-reports/copilot-introduction' },
  { key: 'excel', title: 'Analyze in Excel', description: 'Pivot a Data Model in Excel with live, refreshable connections.', url: 'https://learn.microsoft.com/en-us/power-bi/collaborate-share/service-analyze-in-excel' },
];

export type BuildStatus = 'Pilot' | 'Building' | 'Planned';

export interface InDevelopmentItem {
  key: string;
  title: string;
  description: string;
  status: BuildStatus;
  kind: 'report' | 'tool' | 'dataModel';
  segment: SegmentCode;
  functions: BusinessFunction[];
}

export const IN_DEVELOPMENT: InDevelopmentItem[] = [
  { key: 'rolling-forecast', title: 'Rolling Forecast Workbench', description: 'Driver-based monthly reforecast with scenario comparison, written back to the Finance Model.', status: 'Pilot', kind: 'tool', segment: 'CORP', functions: ['Finance'] },
  { key: 'exec-finance', title: 'Executive Finance Reporting', description: 'A redesigned executive pack with narrative commentary and drill to journal detail.', status: 'Pilot', kind: 'report', segment: 'CORP', functions: ['Finance'] },
  { key: 'is-analysis', title: 'Income Statement Analysis', description: 'Revenue, expense, margin and unit economics analysis across segments and periods, with what-if scenarios.', status: 'Pilot', kind: 'report', segment: 'CORP', functions: ['Finance'] },
  { key: 'bs-analysis', title: 'Balance Sheet Analysis', description: 'Working capital and balance trends with variance explanations.', status: 'Building', kind: 'report', segment: 'CORP', functions: ['Finance'] },
  { key: 'governance-atlas', title: 'Governance Atlas', description: 'Lineage from source to report, with owners and certification status for every asset.', status: 'Building', kind: 'tool', segment: 'CORP', functions: ['IT'] },
  { key: 'es-inventory', title: 'ES Inventory Optimisation', description: 'Safety stock and reorder point recommendations for component plants.', status: 'Building', kind: 'report', segment: 'ES', functions: ['Supply Chain'] },
  { key: 'field-scheduling', title: 'Field Crew Utilisation', description: 'Crew hours, travel time and billable utilisation for Field Services.', status: 'Planned', kind: 'report', segment: 'FS', functions: ['Operations'] },
  { key: 'customer-profitability-model', title: 'Customer Profitability Model', description: 'Cost-to-serve by customer, combining sales, freight, receivables and service cost.', status: 'Building', kind: 'dataModel', segment: 'CORP', functions: ['Sales', 'Finance'] },
  { key: 'quality-model', title: 'Quality Model', description: 'Non-conformances, returns and cost of quality by plant and product.', status: 'Planned', kind: 'dataModel', segment: 'CORP', functions: ['Operations', 'Engineering'] },
  { key: 'energy-model', title: 'Energy & Emissions Model', description: 'Utility usage and Scope 1 and 2 emissions by site.', status: 'Planned', kind: 'dataModel', segment: 'CORP', functions: ['Operations', 'Safety'] },
];

export type HighlightTab = 'highlights' | 'announcements' | 'new' | 'events';

export interface Highlight {
  title: string;
  body: string;
  date?: string;
  cta?: { label: string; href: string };
}

export const HIGHLIGHT_TABS: { id: HighlightTab; label: string; empty: string }[] = [
  { id: 'highlights', label: 'Highlights', empty: 'Nothing highlighted right now.' },
  { id: 'announcements', label: 'Announcements', empty: 'No announcements right now.' },
  { id: 'new', label: 'New', empty: 'Nothing new this month.' },
  { id: 'events', label: 'Calendar', empty: 'No upcoming events.' },
];

export const HIGHLIGHTS: Record<HighlightTab, Highlight[]> = {
  highlights: [
    {
      title: 'Start your next report on solid ground.',
      body: 'Pick a layout template, name your pages and export a report shell already styled to the report standards. Look up any field in the Data Dictionary, then run the standards check before you publish.',
      cta: { label: 'See analytical tools', href: '#/tools' },
    },
  ],
  announcements: [
    { title: 'Legacy Sales Model goes read-only in January', body: 'Reports on the Legacy Sales Model keep working, but new reports should use the Sales Model. Ask us for help moving a report across.', date: '2026-12-15' },
  ],
  new: [
    { title: 'Customer 360 report', body: 'Sales, open receivables and delivery performance for any customer on one page, in the Commercial Report Space.', date: '2026-12-02', cta: { label: 'Open Report Spaces', href: '#/report-spaces' } },
  ],
  events: [
    { title: 'Office hours: building on the Finance Model', body: 'Bring a question or a half-built report. Every other Thursday, 2:00 PM.', date: '2027-01-08' },
  ],
};

/** Monthly report viewers and views across the platform, oldest first. */
export const MONTHLY_USAGE: { month: string; users: number; views: number }[] = [
  { month: '2026-01', users: 412, views: 18_400 },
  { month: '2026-02', users: 438, views: 19_950 },
  { month: '2026-03', users: 471, views: 22_310 },
  { month: '2026-04', users: 486, views: 23_080 },
  { month: '2026-05', users: 520, views: 25_640 },
  { month: '2026-06', users: 534, views: 24_910 },
  { month: '2026-07', users: 551, views: 26_220 },
  { month: '2026-08', users: 589, views: 28_870 },
  { month: '2026-09', users: 612, views: 30_450 },
  { month: '2026-10', users: 640, views: 32_180 },
  { month: '2026-11', users: 668, views: 33_960 },
  { month: '2026-12', users: 655, views: 31_020 },
];

/**
 * Where report viewers are, last 30 days (fictional). `state` is the full US state name used to
 * shade the map; places outside the US have no state and are listed beside the map.
 */
export interface ViewerPlace {
  label: string;
  state?: string;
  lat: number;
  lon: number;
  users: number;
}

export const VIEWER_PLACES: ViewerPlace[] = [
  { label: 'Houston, TX', state: 'Texas', lat: 29.76, lon: -95.37, users: 142 },
  { label: 'Dallas, TX', state: 'Texas', lat: 32.78, lon: -96.8, users: 61 },
  { label: 'Chicago, IL', state: 'Illinois', lat: 41.88, lon: -87.63, users: 118 },
  { label: 'Charlotte, NC', state: 'North Carolina', lat: 35.23, lon: -80.84, users: 96 },
  { label: 'Atlanta, GA', state: 'Georgia', lat: 33.75, lon: -84.39, users: 52 },
  { label: 'Denver, CO', state: 'Colorado', lat: 39.74, lon: -104.99, users: 64 },
  { label: 'Pittsburgh, PA', state: 'Pennsylvania', lat: 40.44, lon: -79.99, users: 38 },
  { label: 'Jackson, MS', state: 'Mississippi', lat: 32.3, lon: -90.18, users: 47 },
  { label: 'Baton Rouge, LA', state: 'Louisiana', lat: 30.45, lon: -91.19, users: 33 },
  { label: 'Tulsa, OK', state: 'Oklahoma', lat: 36.15, lon: -95.99, users: 22 },
  { label: 'Phoenix, AZ', state: 'Arizona', lat: 33.45, lon: -112.07, users: 18 },
  { label: 'Seattle, WA', state: 'Washington', lat: 47.61, lon: -122.33, users: 14 },
  { label: 'Columbus, OH', state: 'Ohio', lat: 39.96, lon: -83.0, users: 27 },
  { label: 'Nashville, TN', state: 'Tennessee', lat: 36.16, lon: -86.78, users: 31 },
  { label: 'Toronto, Canada', lat: 43.65, lon: -79.38, users: 58 },
  { label: 'Monterrey, Mexico', lat: 25.69, lon: -100.32, users: 47 },
  { label: 'Stuttgart, Germany', lat: 48.78, lon: 9.18, users: 39 },
];

export interface Pillar {
  number: string;
  name: string;
  description: string;
  color: string;
}

export const PILLARS: readonly Pillar[] = [
  { number: '01', name: 'Trusted Data', description: 'Governed, secure and reliable analytical foundations.', color: 'var(--color-blue)' },
  { number: '02', name: 'Reusable Models', description: 'Shared semantic models, KPIs and business logic.', color: 'var(--color-teal)' },
  { number: '03', name: 'Agile Delivery', description: 'Faster iteration through collaboration and repeatable delivery practices.', color: 'var(--color-mauve)' },
  { number: '04', name: 'Managed Self-Service', description: 'Business teams answer more questions independently within clear guardrails.', color: 'var(--color-slate)' },
];

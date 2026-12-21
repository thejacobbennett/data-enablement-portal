/**
 * Fictional reports and the Report Spaces (published apps) that hold them. Every report
 * names the Data Model(s) it is built on, so a model's downstream list and a Report
 * Space's contents come from the same records. Links are placeholders: nothing opens.
 */
import type { BusinessFunction, SegmentCode } from './org';
import { TEAMS } from './org';

export interface Report {
  id: string;
  name: string;
  description: string;
  /** Keys of the Data Models this report reads from. */
  models: string[];
  segment: SegmentCode;
  functions: BusinessFunction[];
  pages: string[];
  owner: string;
  workspace: string;
  updated: string;
  /** Last 30 days. */
  usage: { views: number; users: number };
}

function r(
  id: string,
  name: string,
  description: string,
  models: string[],
  segment: SegmentCode,
  functions: BusinessFunction[],
  pages: string[],
  owner: string,
  workspace: string,
  updated: string,
  views: number,
  users: number,
): Report {
  return { id, name, description, models, segment, functions, pages, owner, workspace, updated, usage: { views, users } };
}

const W = {
  im: 'Industrial Materials Reporting',
  es: 'Engineered Solutions Reporting',
  fs: 'Field Services Reporting',
  fin: 'Corporate Finance Reporting',
  exec: 'Executive Reporting',
  com: 'Commercial Reporting',
  sc: 'Supply Chain Reporting',
  hr: 'People Reporting',
  ehs: 'EHS Reporting',
  it: 'IT Reporting',
  cap: 'Capital Reporting',
} as const;

export const REPORTS: Report[] = [
  // Industrial Materials
  r('im-income', 'IM Income Statement', 'Segment P&L with budget and prior-year variance by product line.', ['finance'], 'IM', ['Finance'], ['Summary', 'By Product Line', 'Variance Bridge', 'Journal Detail'], TEAMS.finance, W.im, '2026-12-18', 1260, 74),
  r('im-sales', 'IM Sales Performance', 'Volume, price and margin by customer and product family.', ['sales'], 'IM', ['Sales'], ['Overview', 'Customers', 'Products', 'Price / Volume / Mix'], TEAMS.sales, W.im, '2026-12-17', 2140, 118),
  r('im-unit-economics', 'IM Unit Economics', 'Margin per pound and per unit across plants and product lines.', ['sales', 'finance'], 'IM', ['Finance', 'Sales'], ['Per Unit', 'By Plant', 'Trend'], TEAMS.finance, W.im, '2026-12-11', 640, 39),
  r('im-inventory', 'IM Inventory Health', 'Stock value, days of supply and slow-moving material by plant.', ['inventory'], 'IM', ['Supply Chain'], ['Overview', 'Days of Supply', 'Slow Moving'], TEAMS.supply, W.im, '2026-12-19', 980, 52),
  r('im-production', 'IM Plant Maintenance', 'Planned versus reactive work and downtime for compounding lines.', ['maintenance'], 'IM', ['Operations', 'Engineering'], ['Work Orders', 'Downtime', 'Cost'], TEAMS.ops, W.im, '2026-12-15', 410, 27),
  // Engineered Solutions
  r('es-income', 'ES Income Statement', 'Segment P&L with budget and plan comparison.', ['finance'], 'ES', ['Finance'], ['Summary', 'By Company', 'Variance Bridge'], TEAMS.finance, W.es, '2026-12-18', 1080, 61),
  r('es-sales', 'ES Sales Performance', 'Orders and invoiced sales by region, customer and product line.', ['sales'], 'ES', ['Sales'], ['Overview', 'Regions', 'Customers', 'Targets'], TEAMS.sales, W.es, '2026-12-16', 1690, 95),
  r('es-ar', 'ES Receivables Dashboard', 'Open AR, aging and collections for the segment companies.', ['receivables'], 'ES', ['Finance'], ['Aging', 'Past Due', 'Collections'], TEAMS.finance, W.es, '2026-12-20', 720, 33),
  r('es-procurement', 'ES Supplier Performance', 'On-time delivery and lead time for component suppliers.', ['procurement'], 'ES', ['Supply Chain'], ['Scorecard', 'Lead Time', 'Spend'], TEAMS.supply, W.es, '2026-12-12', 530, 29),
  r('es-engineering', 'ES Engineering Change Tracker', 'Engineering cost and maintenance impact of design changes.', ['maintenance', 'capital'], 'ES', ['Engineering'], ['Changes', 'Cost Impact'], TEAMS.ops, W.es, '2026-11-30', 190, 14),
  // Field Services
  r('fs-income', 'FS Income Statement', 'Service P&L by region with labour and materials cost.', ['finance'], 'FS', ['Finance'], ['Summary', 'By Region', 'Cost Breakdown'], TEAMS.finance, W.fs, '2026-12-18', 640, 38),
  r('fs-jobs', 'FS Job Profitability', 'Revenue, cost and margin per completed job.', ['sales', 'finance'], 'FS', ['Finance', 'Operations'], ['Jobs', 'By Crew Region', 'Trend'], TEAMS.ops, W.fs, '2026-12-14', 870, 46),
  r('fs-safety', 'FS Safety Scorecard', 'Recordables, TRIR and observations for field crews.', ['safety'], 'FS', ['Safety'], ['Scorecard', 'Incidents', 'Observations'], TEAMS.ops, W.fs, '2026-12-19', 560, 41),
  r('fs-fleet', 'FS Fleet & Equipment', 'Vehicle and equipment maintenance cost and availability.', ['maintenance'], 'FS', ['Operations'], ['Availability', 'Cost', 'Work Orders'], TEAMS.ops, W.fs, '2026-12-09', 300, 19),
  // Corporate finance
  r('fin-consolidated', 'Consolidated Income Statement', 'Enterprise P&L across all companies with currency translation.', ['finance'], 'CORP', ['Finance'], ['Consolidated', 'By Segment', 'By Company', 'Currency View'], TEAMS.finance, W.fin, '2026-12-19', 3120, 142),
  r('fin-balance-sheet', 'Balance Sheet Analysis', 'Period-end balances, working capital and trend.', ['finance'], 'CORP', ['Finance'], ['Balance Sheet', 'Working Capital', 'Trend'], TEAMS.finance, W.fin, '2026-12-19', 1410, 66),
  r('fin-cash-flow', 'Cash Flow Analysis', 'Indirect cash flow and free cash flow by segment.', ['finance', 'receivables', 'payables'], 'CORP', ['Finance'], ['Cash Flow', 'Free Cash Flow', 'Drivers'], TEAMS.finance, W.fin, '2026-12-17', 890, 44),
  r('fin-opex', 'Operating Expense Review', 'Department spend against budget by cost center.', ['finance'], 'CORP', ['Finance'], ['By Department', 'By Cost Center', 'Variance'], TEAMS.finance, W.fin, '2026-12-16', 1750, 128),
  r('fin-ar', 'Enterprise Receivables', 'Open AR, DSO and past due by customer across the enterprise.', ['receivables'], 'CORP', ['Finance'], ['Aging', 'DSO', 'Top Past Due', 'Collections'], TEAMS.finance, W.fin, '2026-12-20', 1320, 58),
  r('fin-ap', 'Payables & Payment Compliance', 'Open AP, DPO and on-time payment by vendor category.', ['payables'], 'CORP', ['Finance', 'Supply Chain'], ['Open AP', 'Payment Compliance', 'DPO'], TEAMS.finance, W.fin, '2026-12-18', 760, 31),
  r('fin-close', 'Month-End Close Tracker', 'Journal volume and late postings during close.', ['finance'], 'CORP', ['Finance'], ['Close Calendar', 'Late Postings'], TEAMS.finance, W.fin, '2026-12-05', 420, 22),
  // Executive
  r('exec-scorecard', 'Executive Scorecard', 'Monthly KPIs: revenue, margin, cash, safety and headcount.', ['finance', 'sales', 'safety', 'workforce'], 'CORP', ['Finance', 'Sales', 'Safety', 'HR'], ['Scorecard', 'Segment Detail', 'Commentary'], TEAMS.bi, W.exec, '2026-12-19', 2280, 47),
  r('exec-segment-review', 'Segment Performance Review', 'Side-by-side segment results against budget and prior year.', ['finance', 'sales'], 'CORP', ['Finance', 'Sales'], ['Segments', 'Bridge', 'Outlook'], TEAMS.bi, W.exec, '2026-12-18', 1640, 39),
  r('exec-board', 'Board Pack', 'Quarterly board materials: financials, capital and risk.', ['finance', 'capital'], 'CORP', ['Finance', 'Capital Projects'], ['Financials', 'Capital', 'Outlook'], TEAMS.bi, W.exec, '2026-10-28', 310, 12),
  // Commercial
  r('com-pipeline', 'Sales vs Target', 'Attainment by territory, rep team and product line.', ['sales'], 'CORP', ['Sales'], ['Attainment', 'Territories', 'Product Lines'], TEAMS.sales, W.com, '2026-12-20', 2560, 133),
  r('com-customer-360', 'Customer 360', 'Sales, receivables and delivery performance for one customer.', ['sales', 'receivables', 'logistics'], 'CORP', ['Sales', 'Finance'], ['Profile', 'Sales History', 'Open AR', 'Deliveries'], TEAMS.sales, W.com, '2026-12-19', 3040, 171),
  r('com-pricing', 'Price Realisation', 'Price versus list and price/volume/mix by product family.', ['sales'], 'CORP', ['Sales', 'Finance'], ['Price vs List', 'PVM', 'Discounts'], TEAMS.sales, W.com, '2026-12-13', 980, 57),
  r('com-history', 'Sales History (Pre-2023)', 'Archive of sales from the retired order system.', ['legacy-sales'], 'CORP', ['Sales'], ['History', 'Customers'], TEAMS.bi, W.com, '2025-07-02', 140, 11),
  r('com-marketing', 'Campaign & Lead Performance', 'Leads, conversion and influenced sales by campaign.', ['sales'], 'CORP', ['Marketing', 'Sales'], ['Campaigns', 'Funnel', 'Influenced Sales'], TEAMS.sales, W.com, '2026-12-10', 450, 26),
  // Supply chain
  r('sc-inventory', 'Enterprise Inventory', 'Inventory value, turns and coverage across all plants.', ['inventory'], 'CORP', ['Supply Chain'], ['Overview', 'Turns', 'Coverage', 'Slow Moving'], TEAMS.supply, W.sc, '2026-12-20', 1530, 84),
  r('sc-procurement', 'Procurement Spend', 'Spend by vendor and category with supplier scorecards.', ['procurement', 'payables'], 'CORP', ['Supply Chain', 'Finance'], ['Spend Cube', 'Supplier Scorecard', 'Lead Time'], TEAMS.supply, W.sc, '2026-12-18', 1120, 63),
  r('sc-freight', 'Freight & Logistics', 'Freight cost per hundredweight and on-time delivery by lane and carrier.', ['logistics'], 'CORP', ['Supply Chain', 'Operations'], ['Freight Cost', 'Carriers', 'On-Time Delivery', 'Lanes'], TEAMS.supply, W.sc, '2026-12-19', 860, 49),
  r('sc-demand', 'Demand & Supply Balance', 'Sales trend against stock on hand and open purchase orders.', ['sales', 'inventory', 'procurement'], 'CORP', ['Supply Chain', 'Sales'], ['Balance', 'Shortages', 'Excess'], TEAMS.supply, W.sc, '2026-12-14', 690, 35),
  // People
  r('hr-workforce', 'Workforce Overview', 'Headcount, FTE and span of control by department.', ['workforce'], 'CORP', ['HR'], ['Headcount', 'Departments', 'Trend'], TEAMS.people, W.hr, '2026-12-15', 940, 58),
  r('hr-turnover', 'Turnover & Retention', 'Hires, terminations and turnover rate.', ['workforce'], 'CORP', ['HR'], ['Turnover', 'Hires', 'Tenure'], TEAMS.people, W.hr, '2026-12-15', 610, 37),
  r('hr-labor-cost', 'Labor Cost Analysis', 'Payroll cost and overtime against budget by cost center.', ['workforce', 'finance'], 'CORP', ['HR', 'Finance'], ['Labor Cost', 'Overtime', 'Budget'], TEAMS.people, W.hr, '2026-12-08', 380, 21),
  // EHS / operational excellence
  r('ehs-safety', 'Enterprise Safety Dashboard', 'Recordables, TRIR, near misses and observations by site.', ['safety'], 'CORP', ['Safety'], ['Scorecard', 'Incidents', 'Near Misses', 'Observations'], TEAMS.ops, W.ehs, '2026-12-20', 2060, 156),
  r('ehs-leading', 'Leading Indicators', 'Observation quality and at-risk behaviour trends.', ['safety'], 'CORP', ['Safety', 'Operations'], ['Observations', 'At-Risk Trend'], TEAMS.ops, W.ehs, '2026-12-12', 720, 64),
  r('ops-reliability', 'Asset Reliability', 'Downtime, planned maintenance share and cost by plant.', ['maintenance'], 'CORP', ['Operations', 'Engineering'], ['Reliability', 'Downtime', 'Planned vs Reactive'], TEAMS.ops, W.ehs, '2026-12-17', 830, 51),
  r('ops-excellence', 'Operational Excellence Expense', 'Spend on continuous-improvement programmes against plan.', ['finance', 'capital'], 'CORP', ['Operations', 'Finance'], ['Programmes', 'Spend'], TEAMS.ops, W.ehs, '2026-12-03', 260, 18),
  // IT
  r('it-service-desk', 'Service Desk Performance', 'Ticket volume, resolution time and SLA attainment.', ['service-desk'], 'CORP', ['IT'], ['Volume', 'Resolution', 'SLA', 'Categories'], TEAMS.it, W.it, '2026-12-21', 690, 42),
  r('it-analytics-usage', 'Analytics Platform Usage', 'Report views, active users and refresh health across the platform.', ['service-desk'], 'CORP', ['IT'], ['Adoption', 'Refresh Health', 'Capacity'], TEAMS.bi, W.it, '2026-12-21', 520, 23),
  // Capital
  r('cap-portfolio', 'Capital Portfolio', 'Approved budget, spend and forecast by project and category.', ['capital'], 'CORP', ['Capital Projects', 'Finance'], ['Portfolio', 'Projects', 'Forecast'], TEAMS.finance, W.cap, '2026-12-19', 1010, 54),
  r('cap-project-detail', 'Project Cost Detail', 'Actuals and commitments down to the purchase order.', ['capital', 'procurement'], 'CORP', ['Capital Projects'], ['Cost Detail', 'Commitments'], TEAMS.finance, W.cap, '2026-12-19', 570, 33),
];

export function reportById(id: string): Report | undefined {
  return REPORTS.find((rep) => rep.id === id);
}

/** Reports built on a model, sorted by workspace then name. */
export function downstreamReports(modelKey: string): Report[] {
  return REPORTS.filter((rep) => rep.models.includes(modelKey)).sort((a, b) => a.workspace.localeCompare(b.workspace) || a.name.localeCompare(b.name));
}

export function downstreamLabel(n: number): string {
  return `${n} downstream report${n === 1 ? '' : 's'}`;
}

// ---------- Report Spaces ----------

export interface Audience {
  name: string;
  reportIds: string[];
}

export interface ReportSpace {
  key: string;
  title: string;
  description: string;
  segment: SegmentCode;
  functions: BusinessFunction[];
  kind: 'Org app' | 'Workspace app';
  workspace: string;
  audiences: Audience[];
  reportIds: string[];
}

function space(key: string, title: string, description: string, segment: SegmentCode, workspace: string, audiences: Audience[], kind: ReportSpace['kind'] = 'Org app'): ReportSpace {
  const reportIds = REPORTS.filter((rep) => rep.workspace === workspace).map((rep) => rep.id);
  const functions = [...new Set(REPORTS.filter((rep) => rep.workspace === workspace).flatMap((rep) => rep.functions))];
  return { key, title, description, segment, workspace, kind, audiences, reportIds, functions };
}

const ids = (workspace: string) => REPORTS.filter((rep) => rep.workspace === workspace).map((rep) => rep.id);

export const REPORT_SPACES: ReportSpace[] = [
  space('industrial-materials', 'Industrial Materials', 'Financials, sales, inventory and plant maintenance for the Industrial Materials segment.', 'IM', W.im, [
    { name: 'Segment Leadership', reportIds: ids(W.im) },
    { name: 'Plant Managers', reportIds: ['im-inventory', 'im-production', 'im-unit-economics'] },
    { name: 'Sales Team', reportIds: ['im-sales', 'im-unit-economics'] },
  ]),
  space('engineered-solutions', 'Engineered Solutions', 'Financials, sales, receivables and supplier performance for Engineered Solutions.', 'ES', W.es, [
    { name: 'Segment Leadership', reportIds: ids(W.es) },
    { name: 'Commercial', reportIds: ['es-sales', 'es-ar'] },
    { name: 'Operations & Engineering', reportIds: ['es-procurement', 'es-engineering'] },
  ]),
  space('field-services', 'Field Services', 'Service P&L, job profitability, crew safety and fleet for Field Services.', 'FS', W.fs, [
    { name: 'Segment Leadership', reportIds: ids(W.fs) },
    { name: 'Regional Managers', reportIds: ['fs-jobs', 'fs-safety', 'fs-fleet'] },
  ]),
  space('corporate-finance', 'Corporate Finance', 'Consolidated statements, cash flow, opex, receivables, payables and close.', 'CORP', W.fin, [
    { name: 'Finance Leadership', reportIds: ids(W.fin) },
    { name: 'Controllers', reportIds: ['fin-consolidated', 'fin-balance-sheet', 'fin-close', 'fin-opex'] },
    { name: 'Budget Owners', reportIds: ['fin-opex'] },
    { name: 'Credit & Collections', reportIds: ['fin-ar'] },
  ]),
  space('executive', 'Executive', 'Enterprise scorecard, segment reviews and board materials.', 'CORP', W.exec, [{ name: 'Executive Team', reportIds: ids(W.exec) }, { name: 'Board Support', reportIds: ['exec-board'] }]),
  space('commercial', 'Commercial', 'Targets, customer 360, pricing, marketing and sales history.', 'CORP', W.com, [
    { name: 'Sales Leadership', reportIds: ids(W.com) },
    { name: 'Account Managers', reportIds: ['com-pipeline', 'com-customer-360', 'com-pricing'] },
    { name: 'Marketing', reportIds: ['com-marketing', 'com-customer-360'] },
  ]),
  space('supply-chain', 'Supply Chain', 'Inventory, procurement, freight and demand-supply balance.', 'CORP', W.sc, [
    { name: 'Supply Chain Leadership', reportIds: ids(W.sc) },
    { name: 'Buyers', reportIds: ['sc-procurement', 'sc-demand'] },
    { name: 'Logistics', reportIds: ['sc-freight'] },
  ]),
  space('people', 'People', 'Workforce, turnover and labour cost.', 'CORP', W.hr, [{ name: 'HR Business Partners', reportIds: ids(W.hr) }, { name: 'People Leaders', reportIds: ['hr-workforce', 'hr-turnover'] }]),
  space('ehs-opex', 'Safety & Operational Excellence', 'Safety performance, leading indicators, reliability and improvement spend.', 'CORP', W.ehs, [
    { name: 'EHS Team', reportIds: ['ehs-safety', 'ehs-leading'] },
    { name: 'Operations Leadership', reportIds: ids(W.ehs) },
    { name: 'All Employees', reportIds: ['ehs-safety'] },
  ]),
  space('it', 'IT', 'Service desk performance and analytics platform usage.', 'CORP', W.it, [{ name: 'IT', reportIds: ids(W.it) }], 'Workspace app'),
  space('capital-projects', 'Capital Projects', 'Capital portfolio, project spend and forecast.', 'CORP', W.cap, [{ name: 'Capital Planning', reportIds: ids(W.cap) }, { name: 'Project Managers', reportIds: ['cap-project-detail'] }]),
];

export interface SpaceUsage {
  views: number;
  /** Approximate distinct users: the largest single-report audience plus a share of the rest. */
  users: number;
}

export function spaceUsage(rs: ReportSpace): SpaceUsage {
  const reps = rs.reportIds.map(reportById).filter((x): x is Report => !!x);
  const views = reps.reduce((n, x) => n + x.usage.views, 0);
  const sorted = reps.map((x) => x.usage.users).sort((a, b) => b - a);
  const users = sorted.length ? sorted[0] + Math.round(sorted.slice(1).reduce((n, u) => n + u, 0) * 0.25) : 0;
  return { views, users };
}

export interface SpaceQuery {
  text?: string;
  segment?: SegmentCode | 'all';
  fn?: BusinessFunction | 'all';
}

/** Report Spaces whose title, description, audiences or report names/pages match. */
export function querySpaces(spaces: ReportSpace[], q: SpaceQuery): ReportSpace[] {
  const needle = (q.text ?? '').trim().toLowerCase();
  return spaces.filter((rs) => {
    if (q.segment && q.segment !== 'all' && rs.segment !== q.segment) return false;
    if (q.fn && q.fn !== 'all' && !rs.functions.includes(q.fn)) return false;
    if (!needle) return true;
    const reps = rs.reportIds.map(reportById).filter((x): x is Report => !!x);
    const hay = [rs.title, rs.description, ...rs.audiences.map((a) => a.name), ...reps.flatMap((x) => [x.name, ...x.pages])].join(' ').toLowerCase();
    return hay.includes(needle);
  });
}

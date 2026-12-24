/**
 * Fictional semantic models. Each one is a star schema built from a shared set of
 * conformed dimensions, so the Model view, data dictionary and downstream report
 * lists all have something realistic to show. None of these models exist.
 */
import { TEAMS } from './org';

export type DataType = 'Text' | 'Whole number' | 'Decimal' | 'Currency' | 'Date' | 'True/False' | 'Percentage';

export interface Column {
  name: string;
  type: DataType;
  description: string;
  folder?: string;
}

export interface Measure {
  name: string;
  folder: string;
  description: string;
  type: DataType;
  expression: string;
}

export type TableRole = 'fact' | 'dim' | 'date';

export interface Table {
  name: string;
  role: TableRole;
  description: string;
  rows: number;
  columns: Column[];
  measures: Measure[];
}

export interface Relationship {
  fromTable: string;
  fromColumn: string;
  toTable: string;
  toColumn: string;
  /** Many-to-one unless set. */
  cardinality?: 'many-one' | 'one-one';
  active: boolean;
  bothDirections: boolean;
}

export type Certification = 'Certified' | 'Promoted' | 'Legacy';

export interface DataModel {
  key: string;
  name: string;
  description: string;
  workspace: string;
  owner: string;
  steward: string;
  certification: Certification;
  /** Whether the demo viewer "has access" (fixed per model so the UI shows both states). */
  hasAccess: boolean;
  refresh: { schedule: string; lastRefresh: string; durationMinutes: number; status: 'Succeeded' | 'Failed' };
  storageMode: 'Import' | 'DirectQuery' | 'Direct Lake';
  sizeMB: number;
  sources: string[];
  tables: Table[];
  relationships: Relationship[];
}

// ---------- Shared building blocks ----------

const key = (name: string, description: string): Column => ({ name, type: 'Text', description });
const text = (name: string, description: string, folder?: string): Column => ({ name, type: 'Text', description, folder });
const num = (name: string, description: string): Column => ({ name, type: 'Decimal', description });
const money = (name: string, description: string): Column => ({ name, type: 'Currency', description });
const date = (name: string, description: string): Column => ({ name, type: 'Date', description });
const m = (name: string, folder: string, description: string, expression: string, type: DataType = 'Currency'): Measure => ({ name, folder, description, expression, type });

const DIM_DATE: Table = {
  name: 'DIM_Date',
  role: 'date',
  description: 'Calendar and fiscal calendar, one row per day. Fiscal year starts in January.',
  rows: 4383,
  columns: [
    date('Date', 'Calendar date.'),
    num('Year', 'Calendar year.'),
    text('Month', 'Month name, sorted by month number.'),
    text('Fiscal Period', 'Fiscal period, 001 to 012.', 'Fiscal'),
    text('Fiscal Year', 'Fiscal year, e.g. FY2026.', 'Fiscal'),
    text('Quarter', 'Calendar quarter, Q1 to Q4.'),
    { name: 'Is Current Period', type: 'True/False', description: 'True for the latest closed fiscal period.', folder: 'Flags' },
  ],
  measures: [],
};

const DIM_COMPANY: Table = {
  name: 'DIM_Company',
  role: 'dim',
  description: 'Legal entities and the business segment each belongs to.',
  rows: 8,
  columns: [key('Company Code', 'Four-digit company code.'), text('Company', 'Legal entity name.'), text('Business Segment', 'Reporting segment.'), text('Local Currency', 'Company functional currency.')],
  measures: [],
};

const DIM_PROFIT_CENTER: Table = {
  name: 'DIM_ProfitCenter',
  role: 'dim',
  description: 'Profit center hierarchy: segment, product line, region.',
  rows: 24,
  columns: [key('Profit Center Code', 'Profit center key.'), text('Profit Center', 'Profit center name.'), text('Product Line', 'Level 3 of the hierarchy.', 'Hierarchy'), text('Region', 'Level 4 of the hierarchy.', 'Hierarchy')],
  measures: [],
};

const DIM_COST_CENTER: Table = {
  name: 'DIM_CostCenter',
  role: 'dim',
  description: 'Cost center hierarchy by department.',
  rows: 83,
  columns: [key('Cost Center Code', 'Cost center key.'), text('Cost Center', 'Cost center name.'), text('Department', 'Owning department.', 'Hierarchy'), text('Cost Center Manager', 'Responsible manager (fictional).')],
  measures: [],
};

const DIM_GL: Table = {
  name: 'DIM_GLAccount',
  role: 'dim',
  description: 'Chart of accounts with income statement and balance sheet roll-ups.',
  rows: 101,
  columns: [key('GL Account', 'Six-digit account number.'), text('GL Account Name', 'Account description.'), text('Statement Line', 'Income statement or balance sheet line.', 'Hierarchy'), text('Account Class', 'Revenue, COGS, Opex, Asset, Liability or Equity.', 'Hierarchy')],
  measures: [],
};

const DIM_CUSTOMER: Table = {
  name: 'DIM_Customer',
  role: 'dim',
  description: 'Sold-to customers with industry and sales territory.',
  rows: 2140,
  columns: [key('Customer ID', 'Customer number.'), text('Customer', 'Customer name.'), text('Industry', 'Customer industry.'), text('Sales Territory', 'Territory assigned to the account.'), text('Account Manager', 'Assigned account manager (fictional).')],
  measures: [],
};

const DIM_PRODUCT: Table = {
  name: 'DIM_Product',
  role: 'dim',
  description: 'Materials and finished goods with product hierarchy.',
  rows: 1875,
  columns: [key('Material', 'Material number.'), text('Material Description', 'Material name.'), text('Product Family', 'Product family.', 'Hierarchy'), text('Product Line', 'Product line.', 'Hierarchy'), text('Base UoM', 'Base unit of measure.')],
  measures: [],
};

const DIM_VENDOR: Table = {
  name: 'DIM_Vendor',
  role: 'dim',
  description: 'Suppliers with category and payment terms.',
  rows: 960,
  columns: [key('Vendor ID', 'Vendor number.'), text('Vendor', 'Vendor name.'), text('Vendor Category', 'Spend category.'), text('Payment Terms', 'Standard terms, e.g. Net 30.')],
  measures: [],
};

const DIM_PLANT: Table = {
  name: 'DIM_Plant',
  role: 'dim',
  description: 'Plants, warehouses and service depots.',
  rows: 31,
  columns: [key('Plant', 'Four-character plant code.'), text('Plant Name', 'Site name.'), text('Site Type', 'Plant, warehouse or depot.'), text('State / Province', 'Site location.')],
  measures: [],
};

const DIM_EMPLOYEE: Table = {
  name: 'DIM_Employee',
  role: 'dim',
  description: 'Workers with job, department and employment attributes. No personal data.',
  rows: 3420,
  columns: [key('Employee Key', 'Surrogate key; not an employee number.'), text('Job Family', 'Job family.'), text('Department', 'Home department.'), text('Employment Type', 'Full time, part time or contractor.'), date('Hire Date', 'Most recent hire date.')],
  measures: [],
};

function fact(name: string, description: string, rows: number, columns: Column[], measures: Measure[]): Table {
  return { name, role: 'fact', description, rows, columns, measures };
}

function rel(fromTable: string, toTable: string, column: string, opts: Partial<Pick<Relationship, 'active' | 'bothDirections' | 'toColumn'>> = {}): Relationship {
  return { fromTable, fromColumn: column, toTable, toColumn: opts.toColumn ?? column, active: opts.active ?? true, bothDirections: opts.bothDirections ?? false };
}

// ---------- Models ----------

export const MODELS: DataModel[] = [
  {
    key: 'finance',
    name: 'Finance Model',
    description: 'Consolidated general ledger actuals, budget and plan by company, profit center, cost center and GL account. The foundation for income statement and balance sheet reporting.',
    workspace: 'Enterprise Models',
    owner: TEAMS.finance,
    steward: 'Controller’s Office',
    certification: 'Certified',
    hasAccess: true,
    refresh: { schedule: 'Daily 2:00 AM', lastRefresh: '2026-12-20T08:04:00Z', durationMinutes: 14, status: 'Succeeded' },
    storageMode: 'Import',
    sizeMB: 1840,
    sources: ['ERP general ledger', 'Planning system'],
    tables: [
      fact('FACT_Financials', 'Posted journal lines, plus period-end balances for balance sheet accounts.', 18_400_000, [key('Company Code', 'Company.'), key('GL Account', 'Account.'), key('Profit Center Code', 'Profit center.'), key('Cost Center Code', 'Cost center.'), date('Posting Date', 'Posting date.'), money('Amount (LC)', 'Amount in local currency.'), money('Amount (USD)', 'Amount translated to USD.'), text('Document Type', 'Journal document type.')], [
        m('Amount USD', 'Income Statement', 'Illustrative sum of source-translated USD amounts in the selected account and date context.', 'SUM(FACT_Financials[Amount (USD)])'),
        m('COGS', 'Income Statement', 'Illustrative direct cost from GL accounts classified COGS; positive debit convention.', 'CALCULATE([Amount USD], DIM_GLAccount[Account Class] = "COGS")'),
        m('Revenue', 'Income Statement', 'Net revenue (account class Revenue), sign-flipped.', "-CALCULATE([Amount USD], DIM_GLAccount[Account Class] = \"Revenue\")"),
        m('Gross Margin', 'Income Statement', 'Revenue less cost of goods sold.', '[Revenue] - [COGS]'),
        m('Gross Margin %', 'Income Statement', 'Gross margin over revenue.', 'DIVIDE([Gross Margin], [Revenue])', 'Percentage'),
        m('Operating Income', 'Income Statement', 'Gross margin less operating expense.', '[Gross Margin] - [Opex]'),
        m('EBITDA', 'Income Statement', 'Operating income plus depreciation and amortisation.', '[Operating Income] + [D&A]'),
        m('Total Assets', 'Balance Sheet', 'Period-end asset balance.', 'CALCULATE([Amount USD], DIM_GLAccount[Account Class] = "Asset")'),
        m('Net Working Capital', 'Balance Sheet', 'Current assets less current liabilities.', '[Current Assets] - [Current Liabilities]'),
      ]),
      fact('FACT_Budget', 'Annual budget by month at profit center and GL account grain.', 410_000, [key('Company Code', 'Company.'), key('GL Account', 'Account.'), key('Profit Center Code', 'Profit center.'), date('Period Date', 'First day of the budget month.'), money('Budget (USD)', 'Budget amount.')], [
        m('Revenue Budget', 'Budget', 'Budgeted revenue.', 'CALCULATE(-SUM(FACT_Budget[Budget (USD)]), DIM_GLAccount[Account Class] = "Revenue")'),
        m('Revenue vs Budget', 'Budget', 'Actual less budgeted revenue.', '[Revenue] - [Revenue Budget]'),
        m('Revenue vs Budget %', 'Budget', 'Variance over budget.', 'DIVIDE([Revenue vs Budget], [Revenue Budget])', 'Percentage'),
      ]),
      fact('FACT_Plan', 'Rolling forecast, refreshed monthly.', 380_000, [key('Company Code', 'Company.'), key('GL Account', 'Account.'), key('Profit Center Code', 'Profit center.'), date('Period Date', 'First day of the plan month.'), money('Plan (USD)', 'Plan amount.')], [
        m('Revenue Plan', 'Plan', 'Forecast revenue.', 'CALCULATE(-SUM(FACT_Plan[Plan (USD)]), DIM_GLAccount[Account Class] = "Revenue")'),
      ]),
      DIM_COMPANY,
      DIM_PROFIT_CENTER,
      DIM_COST_CENTER,
      DIM_GL,
      DIM_DATE,
    ],
    relationships: [
      ...['FACT_Financials', 'FACT_Budget', 'FACT_Plan'].flatMap((f) => [rel(f, 'DIM_Company', 'Company Code'), rel(f, 'DIM_GLAccount', 'GL Account'), rel(f, 'DIM_ProfitCenter', 'Profit Center Code')]),
      rel('FACT_Financials', 'DIM_CostCenter', 'Cost Center Code'),
      rel('FACT_Financials', 'DIM_Date', 'Posting Date', { toColumn: 'Date' }),
      rel('FACT_Budget', 'DIM_Date', 'Period Date', { toColumn: 'Date' }),
      rel('FACT_Plan', 'DIM_Date', 'Period Date', { toColumn: 'Date' }),
    ],
  },
  {
    key: 'sales',
    name: 'Sales Model',
    description: 'Invoiced sales, volumes and price by customer, material and profit center, with sales targets. Built for commercial and unit-economics reporting.',
    workspace: 'Enterprise Models',
    owner: TEAMS.sales,
    steward: 'Sales Operations',
    certification: 'Certified',
    hasAccess: true,
    refresh: { schedule: 'Daily 3:00 AM', lastRefresh: '2026-12-20T09:11:00Z', durationMinutes: 22, status: 'Succeeded' },
    storageMode: 'Import',
    sizeMB: 2610,
    sources: ['ERP billing', 'CRM'],
    tables: [
      fact('FACT_Sales', 'Invoice lines.', 9_200_000, [key('Customer ID', 'Customer.'), key('Material', 'Material.'), key('Company Code', 'Company.'), key('Profit Center Code', 'Profit center.'), date('Billing Date', 'Invoice date.'), num('Quantity', 'Billed quantity in base UoM.'), money('Net Sales', 'Net invoiced amount, USD.'), money('Standard Cost', 'Standard cost of the quantity sold.')], [
        m('Net Sales', 'Sales', 'Invoiced sales after discounts.', 'SUM(FACT_Sales[Net Sales])'),
        m('Volume', 'Sales', 'Quantity sold in base unit of measure.', 'SUM(FACT_Sales[Quantity])', 'Decimal'),
        m('Average Price', 'Price', 'Net sales per unit.', 'DIVIDE([Net Sales], [Volume])'),
        m('Contribution Margin', 'Margin', 'Net sales less standard cost.', '[Net Sales] - SUM(FACT_Sales[Standard Cost])'),
        m('Margin per Unit', 'Margin', 'Contribution margin per unit sold.', 'DIVIDE([Contribution Margin], [Volume])'),
        m('Net Sales PY', 'Sales', 'Net sales, same period last year.', 'CALCULATE([Net Sales], SAMEPERIODLASTYEAR(DIM_Date[Date]))'),
        m('Net Sales YoY %', 'Sales', 'Growth over prior year.', 'DIVIDE([Net Sales] - [Net Sales PY], [Net Sales PY])', 'Percentage'),
        m('Active Customers', 'Customers', 'Customers with sales in the period.', 'DISTINCTCOUNT(FACT_Sales[Customer ID])', 'Whole number'),
      ]),
      fact('FACT_SalesTarget', 'Monthly targets by territory and product line.', 24_000, [text('Sales Territory', 'Territory.'), text('Product Line', 'Product line.'), date('Period Date', 'Target month.'), money('Target', 'Sales target, USD.')], [
        m('Sales Target', 'Targets', 'Sales target for the period.', 'SUM(FACT_SalesTarget[Target])'),
        m('Attainment %', 'Targets', 'Net sales over target.', 'DIVIDE([Net Sales], [Sales Target])', 'Percentage'),
      ]),
      DIM_CUSTOMER,
      DIM_PRODUCT,
      DIM_COMPANY,
      DIM_PROFIT_CENTER,
      DIM_DATE,
    ],
    relationships: [
      rel('FACT_Sales', 'DIM_Customer', 'Customer ID'),
      rel('FACT_Sales', 'DIM_Product', 'Material'),
      rel('FACT_Sales', 'DIM_Company', 'Company Code'),
      rel('FACT_Sales', 'DIM_ProfitCenter', 'Profit Center Code'),
      rel('FACT_Sales', 'DIM_Date', 'Billing Date', { toColumn: 'Date' }),
      rel('FACT_SalesTarget', 'DIM_Date', 'Period Date', { toColumn: 'Date' }),
    ],
  },
  {
    key: 'receivables',
    name: 'Accounts Receivable Model',
    description: 'Open items, payments and aging by customer and company. Supports collections, DSO and credit exposure reporting.',
    workspace: 'Enterprise Models',
    owner: TEAMS.finance,
    steward: 'Credit & Collections',
    certification: 'Certified',
    hasAccess: false,
    refresh: { schedule: 'Every 4 hours', lastRefresh: '2026-12-20T16:00:00Z', durationMinutes: 6, status: 'Succeeded' },
    storageMode: 'Import',
    sizeMB: 420,
    sources: ['ERP accounts receivable'],
    tables: [
      fact('FACT_AROpenItems', 'Open receivable items as of each daily snapshot.', 1_150_000, [key('Customer ID', 'Customer.'), key('Company Code', 'Company.'), date('Snapshot Date', 'Snapshot date.'), date('Due Date', 'Net due date.'), money('Open Amount', 'Open amount, USD.'), text('Aging Bucket', 'Current, 1-30, 31-60, 61-90, 90+.')], [
        m('Open AR', 'Receivables', 'Total open receivables.', 'SUM(FACT_AROpenItems[Open Amount])'),
        m('Past Due AR', 'Receivables', 'Open receivables past their due date.', 'CALCULATE([Open AR], FACT_AROpenItems[Aging Bucket] <> "Current")'),
        m('Past Due %', 'Receivables', 'Past due over open AR.', 'DIVIDE([Past Due AR], [Open AR])', 'Percentage'),
        m('DSO', 'Receivables', 'Days sales outstanding, 90-day method.', 'DIVIDE([Open AR], [Net Sales 90D]) * 90', 'Decimal'),
      ]),
      fact('FACT_ARPayments', 'Customer payments applied to invoices.', 640_000, [key('Customer ID', 'Customer.'), key('Company Code', 'Company.'), date('Payment Date', 'Clearing date.'), money('Payment Amount', 'Amount applied, USD.'), num('Days to Pay', 'Days from invoice to payment.')], [
        m('Cash Collected', 'Collections', 'Payments received.', 'SUM(FACT_ARPayments[Payment Amount])'),
        m('Average Days to Pay', 'Collections', 'Average days from invoice to payment.', 'AVERAGE(FACT_ARPayments[Days to Pay])', 'Decimal'),
      ]),
      DIM_CUSTOMER,
      DIM_COMPANY,
      DIM_DATE,
    ],
    relationships: [
      rel('FACT_AROpenItems', 'DIM_Customer', 'Customer ID'),
      rel('FACT_AROpenItems', 'DIM_Company', 'Company Code'),
      rel('FACT_AROpenItems', 'DIM_Date', 'Snapshot Date', { toColumn: 'Date' }),
      rel('FACT_ARPayments', 'DIM_Customer', 'Customer ID'),
      rel('FACT_ARPayments', 'DIM_Company', 'Company Code'),
      rel('FACT_ARPayments', 'DIM_Date', 'Payment Date', { toColumn: 'Date' }),
    ],
  },
  {
    key: 'payables',
    name: 'Accounts Payable Model',
    description: 'Vendor invoices, payments and payment-term compliance by company and vendor category.',
    workspace: 'Enterprise Models',
    owner: TEAMS.finance,
    steward: 'Accounts Payable',
    certification: 'Certified',
    hasAccess: true,
    refresh: { schedule: 'Daily 4:00 AM', lastRefresh: '2026-12-20T10:02:00Z', durationMinutes: 5, status: 'Succeeded' },
    storageMode: 'Import',
    sizeMB: 310,
    sources: ['ERP accounts payable'],
    tables: [
      fact('FACT_APInvoices', 'Vendor invoices and their payment status.', 820_000, [key('Vendor ID', 'Vendor.'), key('Company Code', 'Company.'), date('Invoice Date', 'Invoice date.'), date('Due Date', 'Due date.'), money('Invoice Amount', 'Invoice amount, USD.'), text('Status', 'Open, paid or blocked.'), { name: 'Paid On Time', type: 'True/False', description: 'Paid on or before the due date.' }], [
        m('Open AP', 'Payables', 'Unpaid vendor invoices.', 'CALCULATE(SUM(FACT_APInvoices[Invoice Amount]), FACT_APInvoices[Status] = "Open")'),
        m('Spend', 'Payables', 'Invoiced spend.', 'SUM(FACT_APInvoices[Invoice Amount])'),
        m('On-Time Payment %', 'Compliance', 'Share of invoices paid by the due date.', 'DIVIDE(COUNTROWS(FILTER(FACT_APInvoices, [Paid On Time])), COUNTROWS(FACT_APInvoices))', 'Percentage'),
        m('DPO', 'Payables', 'Days payable outstanding.', 'DIVIDE([Open AP], [COGS 90D]) * 90', 'Decimal'),
      ]),
      DIM_VENDOR,
      DIM_COMPANY,
      DIM_DATE,
    ],
    relationships: [rel('FACT_APInvoices', 'DIM_Vendor', 'Vendor ID'), rel('FACT_APInvoices', 'DIM_Company', 'Company Code'), rel('FACT_APInvoices', 'DIM_Date', 'Invoice Date', { toColumn: 'Date' })],
  },
  {
    key: 'inventory',
    name: 'Inventory Model',
    description: 'Daily stock on hand, value and movements by material and plant, with days of supply and slow-moving flags.',
    workspace: 'Enterprise Models',
    owner: TEAMS.supply,
    steward: 'Materials Management',
    certification: 'Certified',
    hasAccess: true,
    refresh: { schedule: 'Daily 1:30 AM', lastRefresh: '2026-12-20T07:41:00Z', durationMinutes: 18, status: 'Succeeded' },
    storageMode: 'Direct Lake',
    sizeMB: 3120,
    sources: ['ERP materials management', 'Warehouse management system'],
    tables: [
      fact('FACT_InventorySnapshot', 'Stock on hand by material and plant, one row per day.', 22_000_000, [key('Company Code', 'Company.'), key('Material', 'Material.'), key('Plant', 'Plant.'), date('Snapshot Date', 'Snapshot date.'), num('On Hand Qty', 'Quantity on hand, base UoM.'), money('Inventory Value', 'Value at standard cost, USD.'), { name: 'Slow Moving', type: 'True/False', description: 'No issues in 180 days.' }], [
        m('Inventory Value', 'Inventory', 'Stock value at standard cost.', 'SUM(FACT_InventorySnapshot[Inventory Value])'),
        m('On Hand Quantity', 'Inventory', 'Quantity on hand.', 'SUM(FACT_InventorySnapshot[On Hand Qty])', 'Decimal'),
        m('Slow Moving Value', 'Inventory', 'Value of slow-moving stock.', 'CALCULATE([Inventory Value], FACT_InventorySnapshot[Slow Moving])'),
        m('Days of Supply', 'Coverage', 'On hand over average daily usage.', 'DIVIDE([On Hand Quantity], [Average Daily Usage])', 'Decimal'),
      ]),
      fact('FACT_MaterialMovements', 'Goods receipts, issues and transfers.', 14_600_000, [key('Company Code', 'Company.'), key('Material', 'Material.'), key('Plant', 'Plant.'), date('Posting Date', 'Posting date.'), text('Movement Type', 'Receipt, issue, transfer or adjustment.'), num('Quantity', 'Signed quantity.')], [
        m('Average Daily Usage', 'Coverage', 'Average issued quantity per day over 90 days.', 'DIVIDE(CALCULATE(-SUM(FACT_MaterialMovements[Quantity]), FACT_MaterialMovements[Movement Type] = "Issue"), 90)', 'Decimal'),
        m('Inventory Turns', 'Coverage', 'Annualised issues over average inventory.', 'DIVIDE([COGS 365D], [Average Inventory Value])', 'Decimal'),
      ]),
      DIM_PRODUCT,
      DIM_PLANT,
      DIM_COMPANY,
      DIM_DATE,
    ],
    relationships: [
      rel('FACT_InventorySnapshot', 'DIM_Company', 'Company Code'), rel('FACT_MaterialMovements', 'DIM_Company', 'Company Code'), 
      rel('FACT_InventorySnapshot', 'DIM_Product', 'Material'),
      rel('FACT_InventorySnapshot', 'DIM_Plant', 'Plant'),
      rel('FACT_InventorySnapshot', 'DIM_Date', 'Snapshot Date', { toColumn: 'Date' }),
      rel('FACT_MaterialMovements', 'DIM_Product', 'Material'),
      rel('FACT_MaterialMovements', 'DIM_Plant', 'Plant'),
      rel('FACT_MaterialMovements', 'DIM_Date', 'Posting Date', { toColumn: 'Date' }),
    ],
  },
  {
    key: 'procurement',
    name: 'Procurement Model',
    description: 'Purchase orders, receipts and supplier delivery performance by vendor, material and plant.',
    workspace: 'Enterprise Models',
    owner: TEAMS.supply,
    steward: 'Strategic Sourcing',
    certification: 'Certified',
    hasAccess: false,
    refresh: { schedule: 'Daily 4:30 AM', lastRefresh: '2026-12-20T10:37:00Z', durationMinutes: 9, status: 'Succeeded' },
    storageMode: 'Import',
    sizeMB: 540,
    sources: ['ERP purchasing'],
    tables: [
      fact('FACT_PurchaseOrders', 'Purchase order lines with receipt status.', 2_300_000, [key('Company Code', 'Company.'), key('Vendor ID', 'Vendor.'), key('Material', 'Material.'), key('Plant', 'Plant.'), date('Order Date', 'PO date.'), date('Promised Date', 'Vendor-confirmed date.'), date('Received Date', 'Goods receipt date.'), money('PO Value', 'Ordered value, USD.')], [
        m('PO Spend', 'Spend', 'Value of purchase orders placed.', 'SUM(FACT_PurchaseOrders[PO Value])'),
        m('On-Time Delivery %', 'Supplier Performance', 'Lines received by the promised date.', 'DIVIDE([Lines On Time], [Lines Received])', 'Percentage'),
        m('Average Lead Time', 'Supplier Performance', 'Days from order to receipt.', 'AVERAGEX(FACT_PurchaseOrders, [Received Date] - [Order Date])', 'Decimal'),
      ]),
      DIM_VENDOR,
      DIM_PRODUCT,
      DIM_PLANT,
      DIM_COMPANY,
      DIM_DATE,
    ],
    relationships: [
      rel('FACT_PurchaseOrders', 'DIM_Company', 'Company Code'), 
      rel('FACT_PurchaseOrders', 'DIM_Vendor', 'Vendor ID'),
      rel('FACT_PurchaseOrders', 'DIM_Product', 'Material'),
      rel('FACT_PurchaseOrders', 'DIM_Plant', 'Plant'),
      rel('FACT_PurchaseOrders', 'DIM_Date', 'Order Date', { toColumn: 'Date' }),
      rel('FACT_PurchaseOrders', 'DIM_Date', 'Received Date', { toColumn: 'Date', active: false }),
    ],
  },
  {
    key: 'logistics',
    name: 'Logistics Model',
    description: 'Outbound shipments, freight cost and carrier performance by customer, plant and lane.',
    workspace: 'Enterprise Models',
    owner: TEAMS.supply,
    steward: 'Transportation',
    certification: 'Promoted',
    hasAccess: true,
    refresh: { schedule: 'Daily 5:00 AM', lastRefresh: '2026-12-20T11:05:00Z', durationMinutes: 7, status: 'Succeeded' },
    storageMode: 'Import',
    sizeMB: 260,
    sources: ['Transportation management system', 'Freight audit'],
    tables: [
      fact('FACT_Shipments', 'Shipments with freight cost and delivery outcome.', 780_000, [key('Company Code', 'Company.'), key('Customer ID', 'Customer.'), key('Plant', 'Ship-from plant.'), date('Ship Date', 'Ship date.'), text('Carrier', 'Carrier name (fictional).'), text('Mode', 'Truckload, LTL, rail or parcel.'), num('Weight (lb)', 'Shipped weight.'), money('Freight Cost', 'Audited freight cost, USD.'), { name: 'Delivered On Time', type: 'True/False', description: 'Delivered within the requested window.' }], [
        m('Freight Cost', 'Freight', 'Audited freight cost.', 'SUM(FACT_Shipments[Freight Cost])'),
        m('Freight per Hundredweight', 'Freight', 'Freight cost per 100 lb shipped.', 'DIVIDE([Freight Cost], SUM(FACT_Shipments[Weight (lb)]) / 100)'),
        m('On-Time Delivery %', 'Service', 'Shipments delivered on time.', 'DIVIDE(COUNTROWS(FILTER(FACT_Shipments, [Delivered On Time])), COUNTROWS(FACT_Shipments))', 'Percentage'),
      ]),
      DIM_CUSTOMER,
      DIM_PLANT,
      DIM_COMPANY,
      DIM_DATE,
    ],
    relationships: [
      rel('FACT_Shipments', 'DIM_Company', 'Company Code'), rel('FACT_Shipments', 'DIM_Customer', 'Customer ID'), rel('FACT_Shipments', 'DIM_Plant', 'Plant'), rel('FACT_Shipments', 'DIM_Date', 'Ship Date', { toColumn: 'Date' })],
  },
  {
    key: 'workforce',
    name: 'Workforce Model',
    description: 'Headcount, hires, terminations and overtime by department and cost center. Aggregated; no personal data.',
    workspace: 'Enterprise Models',
    owner: TEAMS.people,
    steward: 'Human Resources',
    certification: 'Certified',
    hasAccess: false,
    refresh: { schedule: 'Weekly, Monday 6:00 AM', lastRefresh: '2026-12-14T12:00:00Z', durationMinutes: 4, status: 'Succeeded' },
    storageMode: 'Import',
    sizeMB: 95,
    sources: ['HR information system', 'Time and attendance'],
    tables: [
      fact('FACT_Headcount', 'Month-end headcount snapshot.', 120_000, [key('Employee Key', 'Worker.'), key('Cost Center Code', 'Cost center.'), key('Company Code', 'Company.'), date('Month End', 'Snapshot month end.'), num('FTE', 'Full-time equivalent.')], [
        m('Headcount', 'Workforce', 'Active workers at month end.', 'DISTINCTCOUNT(FACT_Headcount[Employee Key])', 'Whole number'),
        m('FTE', 'Workforce', 'Full-time equivalents.', 'SUM(FACT_Headcount[FTE])', 'Decimal'),
      ]),
      fact('FACT_Turnover', 'Hire and termination events.', 18_000, [key('Employee Key', 'Worker.'), key('Cost Center Code', 'Cost center.'), date('Event Date', 'Event date.'), text('Event Type', 'Hire, voluntary or involuntary termination.')], [
        m('Hires', 'Movement', 'New hires in the period.', 'CALCULATE(COUNTROWS(FACT_Turnover), FACT_Turnover[Event Type] = "Hire")', 'Whole number'),
        m('Turnover Rate', 'Movement', 'Annualised terminations over average headcount.', 'DIVIDE([Terminations] * 12, [Average Headcount])', 'Percentage'),
      ]),
      DIM_EMPLOYEE,
      DIM_COST_CENTER,
      DIM_COMPANY,
      DIM_DATE,
    ],
    relationships: [
      rel('FACT_Headcount', 'DIM_Employee', 'Employee Key'),
      rel('FACT_Headcount', 'DIM_CostCenter', 'Cost Center Code'),
      rel('FACT_Headcount', 'DIM_Company', 'Company Code'),
      rel('FACT_Headcount', 'DIM_Date', 'Month End', { toColumn: 'Date' }),
      rel('FACT_Turnover', 'DIM_Employee', 'Employee Key'),
      rel('FACT_Turnover', 'DIM_CostCenter', 'Cost Center Code'),
      rel('FACT_Turnover', 'DIM_Date', 'Event Date', { toColumn: 'Date' }),
    ],
  },
  {
    key: 'safety',
    name: 'Safety Model',
    description: 'Incidents, near misses and safety observations by site, with recordable and lost-time rates.',
    workspace: 'Enterprise Models',
    owner: TEAMS.ops,
    steward: 'Environment, Health & Safety',
    certification: 'Certified',
    hasAccess: true,
    refresh: { schedule: 'Daily 6:00 AM', lastRefresh: '2026-12-20T12:02:00Z', durationMinutes: 3, status: 'Succeeded' },
    storageMode: 'Import',
    sizeMB: 48,
    sources: ['EHS incident system', 'Observation forms'],
    tables: [
      fact('FACT_Incidents', 'Reported incidents and near misses.', 42_000, [key('Company Code', 'Company.'), key('Plant', 'Site.'), date('Incident Date', 'Date of the event.'), text('Severity', 'Near miss, first aid, recordable, lost time.'), text('Category', 'Incident category.'), num('Days Lost', 'Lost work days.')], [
        m('Recordables', 'Incidents', 'Recordable incidents.', 'CALCULATE(COUNTROWS(FACT_Incidents), FACT_Incidents[Severity] IN {"Recordable", "Lost time"})', 'Whole number'),
        m('TRIR', 'Rates', 'Recordables per 200,000 hours worked.', 'DIVIDE([Recordables] * 200000, [Hours Worked])', 'Decimal'),
        m('Near Misses', 'Incidents', 'Near misses reported.', 'CALCULATE(COUNTROWS(FACT_Incidents), FACT_Incidents[Severity] = "Near miss")', 'Whole number'),
      ]),
      fact('FACT_Observations', 'Safety observations from walk-throughs.', 310_000, [key('Company Code', 'Company.'), key('Plant', 'Site.'), date('Observation Date', 'Date.'), text('Observation Type', 'Safe or at-risk behaviour.')], [
        m('Observations', 'Observations', 'Safety observations logged.', 'COUNTROWS(FACT_Observations)', 'Whole number'),
        m('At-Risk %', 'Observations', 'Share of observations flagged at-risk.', 'DIVIDE([At-Risk Observations], [Observations])', 'Percentage'),
      ]),
      DIM_PLANT,
      DIM_COMPANY,
      DIM_DATE,
    ],
    relationships: [
      rel('FACT_Incidents', 'DIM_Company', 'Company Code'), rel('FACT_Observations', 'DIM_Company', 'Company Code'), rel('FACT_Incidents', 'DIM_Plant', 'Plant'), rel('FACT_Incidents', 'DIM_Date', 'Incident Date', { toColumn: 'Date' }), rel('FACT_Observations', 'DIM_Plant', 'Plant'), rel('FACT_Observations', 'DIM_Date', 'Observation Date', { toColumn: 'Date' })],
  },
  {
    key: 'maintenance',
    name: 'Maintenance Model',
    description: 'Work orders, planned versus reactive maintenance and equipment downtime by plant.',
    workspace: 'Operations Models',
    owner: TEAMS.ops,
    steward: 'Reliability Engineering',
    certification: 'Promoted',
    hasAccess: true,
    refresh: { schedule: 'Daily 5:30 AM', lastRefresh: '2026-12-20T11:34:00Z', durationMinutes: 8, status: 'Succeeded' },
    storageMode: 'Import',
    sizeMB: 180,
    sources: ['Computerised maintenance management system'],
    tables: [
      fact('FACT_WorkOrders', 'Maintenance work orders.', 560_000, [key('Company Code', 'Company.'), key('Equipment ID', 'Equipment.'), key('Plant', 'Plant.'), date('Created Date', 'Work order created.'), text('Order Type', 'Preventive, corrective or emergency.'), num('Labor Hours', 'Hours booked.'), money('Total Cost', 'Labor and parts, USD.'), num('Downtime Hours', 'Equipment downtime.')], [
        m('Work Orders', 'Work Orders', 'Work orders created.', 'COUNTROWS(FACT_WorkOrders)', 'Whole number'),
        m('Planned Maintenance %', 'Work Orders', 'Preventive orders over all orders.', 'DIVIDE([Preventive Orders], [Work Orders])', 'Percentage'),
        m('Maintenance Cost', 'Cost', 'Labor and parts cost.', 'SUM(FACT_WorkOrders[Total Cost])'),
        m('Downtime Hours', 'Reliability', 'Equipment downtime.', 'SUM(FACT_WorkOrders[Downtime Hours])', 'Decimal'),
      ]),
      { name: 'DIM_Equipment', role: 'dim', description: 'Equipment register.', rows: 7400, columns: [key('Equipment ID', 'Equipment number.'), text('Equipment', 'Description.'), text('Equipment Class', 'Pump, compressor, line, vehicle...'), text('Criticality', 'A, B or C.')], measures: [] },
      DIM_PLANT,
      DIM_COMPANY,
      DIM_DATE,
    ],
    relationships: [
      rel('FACT_WorkOrders', 'DIM_Company', 'Company Code'), rel('FACT_WorkOrders', 'DIM_Equipment', 'Equipment ID'), rel('FACT_WorkOrders', 'DIM_Plant', 'Plant'), rel('FACT_WorkOrders', 'DIM_Date', 'Created Date', { toColumn: 'Date' })],
  },
  {
    key: 'capital',
    name: 'Capital Projects Model',
    description: 'Capital project budgets, commitments and actual spend, with forecast at completion.',
    workspace: 'Enterprise Models',
    owner: TEAMS.finance,
    steward: 'Capital Planning',
    certification: 'Certified',
    hasAccess: false,
    refresh: { schedule: 'Daily 3:30 AM', lastRefresh: '2026-12-20T09:40:00Z', durationMinutes: 4, status: 'Succeeded' },
    storageMode: 'Import',
    sizeMB: 72,
    sources: ['ERP project system', 'Capital request workflow'],
    tables: [
      fact('FACT_ProjectCosts', 'Actual and committed cost lines by project.', 390_000, [key('Project ID', 'Project.'), key('Company Code', 'Company.'), date('Posting Date', 'Posting date.'), text('Cost Type', 'Actual or commitment.'), money('Amount', 'Amount, USD.')], [
        m('Actual Spend', 'Spend', 'Actual cost to date.', 'CALCULATE(SUM(FACT_ProjectCosts[Amount]), FACT_ProjectCosts[Cost Type] = "Actual")'),
        m('Commitments', 'Spend', 'Open purchase commitments.', 'CALCULATE(SUM(FACT_ProjectCosts[Amount]), FACT_ProjectCosts[Cost Type] = "Commitment")'),
      ]),
      fact('FACT_ProjectBudget', 'Approved budget and forecast at completion.', 4_800, [key('Project ID', 'Project.'), money('Approved Budget', 'Approved amount.'), money('Forecast at Completion', 'Latest forecast.')], [
        m('Approved Budget', 'Budget', 'Approved capital budget.', 'SUM(FACT_ProjectBudget[Approved Budget])'),
        m('Budget Remaining', 'Budget', 'Budget less actuals and commitments.', '[Approved Budget] - [Actual Spend] - [Commitments]'),
        m('Forecast Variance', 'Budget', 'Forecast at completion less budget.', 'SUM(FACT_ProjectBudget[Forecast at Completion]) - [Approved Budget]'),
      ]),
      { name: 'DIM_Project', role: 'dim', description: 'Capital projects with sponsor, category and status.', rows: 4800, columns: [key('Project ID', 'Project number.'), text('Project', 'Project name.'), text('Category', 'Growth, sustaining, safety or IT.'), text('Status', 'Proposed, approved, in progress, closed.'), text('Sponsor Department', 'Sponsoring department.')], measures: [] },
      DIM_COMPANY,
      DIM_DATE,
    ],
    relationships: [
      rel('FACT_ProjectCosts', 'DIM_Project', 'Project ID'),
      rel('FACT_ProjectCosts', 'DIM_Company', 'Company Code'),
      rel('FACT_ProjectCosts', 'DIM_Date', 'Posting Date', { toColumn: 'Date' }),
      rel('FACT_ProjectBudget', 'DIM_Project', 'Project ID'),
    ],
  },
  {
    key: 'service-desk',
    name: 'IT Service Desk Model',
    description: 'Service desk tickets, resolution times and SLA attainment by category and assignment group.',
    workspace: 'IT Models',
    owner: TEAMS.it,
    steward: 'IT Service Management',
    certification: 'Promoted',
    hasAccess: true,
    refresh: { schedule: 'Hourly', lastRefresh: '2026-12-21T13:00:00Z', durationMinutes: 2, status: 'Succeeded' },
    storageMode: 'DirectQuery',
    sizeMB: 12,
    sources: ['IT service management platform'],
    tables: [
      fact('FACT_Tickets', 'Service desk tickets.', 210_000, [key('Requester Key', 'Employee who raised the ticket.'), key('Company Code', 'Company.'), text('Ticket ID', 'Ticket number.'), date('Opened Date', 'Opened.'), date('Resolved Date', 'Resolved.'), text('Category', 'Ticket category.'), text('Assignment Group', 'Resolving team.'), text('Priority', 'P1 to P4.'), { name: 'Within SLA', type: 'True/False', description: 'Resolved within the SLA.' }], [
        m('Tickets Opened', 'Volume', 'Tickets opened.', 'COUNTROWS(FACT_Tickets)', 'Whole number'),
        m('Median Resolution Hours', 'Speed', 'Median hours to resolve.', 'MEDIANX(FACT_Tickets, [Resolution Hours])', 'Decimal'),
        m('SLA Attainment %', 'Speed', 'Tickets resolved within SLA.', 'DIVIDE([Tickets Within SLA], [Tickets Resolved])', 'Percentage'),
      ]),
      DIM_EMPLOYEE,
      DIM_COMPANY,
      DIM_DATE,
    ],
    relationships: [
      rel('FACT_Tickets', 'DIM_Employee', 'Requester Key', { toColumn: 'Employee Key' }), rel('FACT_Tickets', 'DIM_Company', 'Company Code'), rel('FACT_Tickets', 'DIM_Date', 'Opened Date', { toColumn: 'Date' })],
  },
  {
    key: 'legacy-sales',
    name: 'Legacy Sales Model',
    description: 'Sales history from the retired order system (before 2023). Read-only; use the Sales Model for current periods.',
    workspace: 'Legacy Models',
    owner: TEAMS.bi,
    steward: 'Sales Operations',
    certification: 'Legacy',
    hasAccess: true,
    refresh: { schedule: 'None (static)', lastRefresh: '2025-06-30T05:00:00Z', durationMinutes: 0, status: 'Succeeded' },
    storageMode: 'Import',
    sizeMB: 880,
    sources: ['Retired order system archive'],
    tables: [
      fact('FACT_LegacySales', 'Historical invoice lines, 2015 to 2022.', 31_000_000, [key('Company Code', 'Company.'), key('Customer ID', 'Customer.'), key('Material', 'Material.'), date('Invoice Date', 'Invoice date.'), num('Quantity', 'Quantity.'), money('Net Sales', 'Net sales, USD.')], [m('Legacy Net Sales', 'Sales', 'Historical net sales.', 'SUM(FACT_LegacySales[Net Sales])'), m('Legacy Volume', 'Sales', 'Historical volume.', 'SUM(FACT_LegacySales[Quantity])', 'Decimal')]),
      DIM_CUSTOMER,
      DIM_PRODUCT,
      DIM_COMPANY,
      DIM_DATE,
    ],
    relationships: [
      rel('FACT_LegacySales', 'DIM_Company', 'Company Code'), rel('FACT_LegacySales', 'DIM_Customer', 'Customer ID'), rel('FACT_LegacySales', 'DIM_Product', 'Material'), rel('FACT_LegacySales', 'DIM_Date', 'Invoice Date', { toColumn: 'Date' })],
  },
];

export function modelByKey(key: string): DataModel | undefined {
  return MODELS.find((m) => m.key === key);
}

export const MODEL_WORKSPACES = [...new Set(MODELS.map((m) => m.workspace))];

export function filterModels(models: DataModel[], text: string): DataModel[] {
  const needle = text.trim().toLowerCase();
  if (!needle) return models;
  return models.filter((m) =>
    [m.name, m.workspace, m.description, m.owner, ...m.tables.map((t) => t.name)].join(' ').toLowerCase().includes(needle),
  );
}

export function measureCount(model: DataModel): number {
  return model.tables.reduce((n, t) => n + t.measures.length, 0);
}

/** Explicit measure contract for the fictional catalogue; never represents production certification. */
export const FINANCE_EVIDENCE = {
  modelKey: 'finance',
  table: 'FACT_Financials',
  measure: 'Gross Margin %',
  purpose: 'Compare gross profitability across comparable companies and periods.',
  source: 'Posted journal lines mapped to GL account class, company, profit center and posting date; amounts translated to USD.',
  assumption: 'Revenue is sign-flipped from credits; COGS is positive. Aggregate gross profit is divided by aggregate revenue, not an average of row percentages. DIVIDE returns blank when revenue is zero.',
  scope: 'Actual revenue and direct costs for the selected model date and company context; use the same currency and filter context. Operating expense, tax, financing, budget and forecast are excluded. Confirm the intercompany and translation policies with the steward.',
  validation: 'Illustrative metadata; not engine-validated. Reconcile aggregate revenue and COGS to the ledger for the same scope, check period boundaries and zero revenue, and record the result before certification.',
  sensitivity: 'Compare the baseline with independent percentage changes to revenue and cost, holding scope fixed.',
  caseUrl: 'https://github.com/thejacobbennett/enterprise-analytics-playbook/blob/main/reference-implementations/finance-model/defensibility-case.md',
} as const;

export function metricEvidence(modelKey: string, table: string, measure: string) {
  return modelKey === FINANCE_EVIDENCE.modelKey && table === FINANCE_EVIDENCE.table && measure === FINANCE_EVIDENCE.measure ? FINANCE_EVIDENCE : undefined;
}

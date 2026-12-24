import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { MODELS } from '@/data/models';
import { FINANCE_EVIDENCE, metricEvidence } from '@/data/metricEvidence';

import { AboutPage } from './AboutPage';
import { DataModelsPage, HomePage, InDevelopmentPage, ReportSpacesPage, ToolsPage } from './CatalogPages';
import { DictionaryPage } from './DictionaryPage';
import { LearnPage } from './LearnPage';
import { ModelViewPage } from './ModelViewPage';

describe('pages render', () => {
  it('shows explicit evidence and unknown status without implying engine certification', () => {
    const html = renderToString(<DictionaryPage modelKey="finance" table="FACT_Financials" />);
    expect(html).toContain('Analytical evidence');
    expect(html).toContain('not engine-validated');
    expect(html).toContain('Gross Margin %');
    expect(html).toContain('Scope and exclusions');
    expect(html).toContain('not documented');
    const finance = MODELS.find(m => m.key === FINANCE_EVIDENCE.modelKey)!;
    const fact = finance.tables.find(t => t.name === FINANCE_EVIDENCE.table)!;
    for (const name of ['Amount USD', 'Revenue', 'COGS', 'Gross Margin', 'Gross Margin %']) expect(fact.measures.some(m => m.name === name)).toBe(true);
    expect(metricEvidence('finance', 'FACT_Financials', 'Gross Margin %')).toBe(FINANCE_EVIDENCE);
    expect(metricEvidence('finance', 'FACT_Financials', 'Revenue')).toBeUndefined();
  });
  it.each([
    ['Home', <HomePage />],
    ['Report Spaces', <ReportSpacesPage />],
    ['Data Models', <DataModelsPage />],
    ['Tools', <ToolsPage />],
    ['Under Construction', <InDevelopmentPage />],
    ['Learn', <LearnPage />],
    ['About', <AboutPage />],
  ])('%s', (_, el) => {
    expect(renderToString(el).length).toBeGreaterThan(500);
  });

  it.each(MODELS.map((m) => [m.name, m.key]))('Model view and dictionary: %s', (_, key) => {
    expect(renderToString(<ModelViewPage modelKey={key} />)).toContain('Diagram');
    expect(renderToString(<DictionaryPage modelKey={key} table="" />)).toContain('Data dictionary');
  });
});

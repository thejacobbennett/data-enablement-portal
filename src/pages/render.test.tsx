import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { MODELS } from '@/data/models';

import { AboutPage } from './AboutPage';
import { DataModelsPage, HomePage, InDevelopmentPage, ReportSpacesPage, ToolsPage } from './CatalogPages';
import { DictionaryPage } from './DictionaryPage';
import { LearnPage } from './LearnPage';
import { ModelViewPage } from './ModelViewPage';

describe('pages render', () => {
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

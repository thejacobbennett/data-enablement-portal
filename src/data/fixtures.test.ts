import { describe, expect, it } from 'vitest';

import { boxesOverlap, layoutModel, segmentHitsBox, segmentsCross } from '@/lib/diagram';
import { dictionaryHref, dictionaryTableFromHash, modelKeyFromHash, pageFromHash } from '@/lib/routes';

import { HIGHLIGHT_TABS, HIGHLIGHTS, IN_DEVELOPMENT, INTERNAL_TOOLS } from './content';
import { MODELS } from './models';
import { COMPANIES, FUNCTIONS, SEGMENTS } from './org';
import { downstreamReports, querySpaces, REPORT_SPACES, REPORTS } from './reports';
import { missing, QUESTIONS, requestSummary } from './request';

const modelKeys = new Set(MODELS.map((m) => m.key));
const reportIds = new Set(REPORTS.map((r) => r.id));
const segments = new Set(SEGMENTS.map((s) => s.code));

describe('data models', () => {
  it('have unique keys', () => {
    expect(modelKeys.size).toBe(MODELS.length);
  });

  it.each(MODELS.map((m) => [m.name, m] as const))('%s relationships join tables and columns that exist', (_, model) => {
    const tables = new Map(model.tables.map((t) => [t.name, new Set(t.columns.map((c) => c.name))]));
    for (const r of model.relationships) {
      expect(tables.get(r.fromTable), `${r.fromTable} in ${model.name}`).toBeDefined();
      expect(tables.get(r.toTable), `${r.toTable} in ${model.name}`).toBeDefined();
      expect(tables.get(r.fromTable)!.has(r.fromColumn), `${r.fromTable}[${r.fromColumn}]`).toBe(true);
      expect(tables.get(r.toTable)!.has(r.toColumn), `${r.toTable}[${r.toColumn}]`).toBe(true);
    }
  });

  it('each have at least one fact, a date table and a measure', () => {
    for (const m of MODELS) {
      expect(m.tables.some((t) => t.role === 'fact'), m.name).toBe(true);
      expect(m.tables.some((t) => t.role === 'date'), m.name).toBe(true);
      expect(m.tables.flatMap((t) => t.measures).length, m.name).toBeGreaterThan(0);
    }
  });

  it('each have at least one downstream report', () => {
    for (const m of MODELS) expect(downstreamReports(m.key).length, m.name).toBeGreaterThan(0);
  });

  it('each have at least 3 dimensions, including Date and Company', () => {
    for (const m of MODELS) {
      const dims = m.tables.filter((t) => t.role !== 'fact').map((t) => t.name);
      expect(dims.length, m.name).toBeGreaterThanOrEqual(3);
      expect(dims, m.name).toContain('DIM_Date');
      expect(dims, m.name).toContain('DIM_Company');
    }
  });

  it('are pure star schemas: every relationship runs fact → dimension, and every table is connected', () => {
    for (const m of MODELS) {
      const role = new Map(m.tables.map((t) => [t.name, t.role]));
      for (const r of m.relationships) {
        expect(role.get(r.fromTable), `${m.name}: ${r.fromTable}`).toBe('fact');
        expect(role.get(r.toTable), `${m.name}: ${r.toTable}`).not.toBe('fact');
      }
      const joined = new Set(m.relationships.flatMap((r) => [r.fromTable, r.toTable]));
      for (const t of m.tables) expect(joined.has(t.name), `${m.name}: ${t.name} is disconnected`).toBe(true);
    }
  });

  it('lay out every table without overlapping cards or lines running under other cards', () => {
    for (const m of MODELS) {
      const layout = layoutModel(m);
      expect(layout.boxes.map((b) => b.name).sort()).toEqual(m.tables.map((t) => t.name).sort());
      expect(layout.edges.length).toBe(m.relationships.length);
      layout.boxes.forEach((a, i) => layout.boxes.slice(i + 1).forEach((b) => expect(boxesOverlap(a, b), `${m.name}: ${a.name} / ${b.name}`).toBe(false)));
      for (const e of layout.edges)
        for (const b of layout.boxes)
          if (b.name !== e.from && b.name !== e.to) {
            for (let i = 1; i < e.points.length; i++) expect(segmentHitsBox(e.points[i - 1], e.points[i], b), `${m.name}: ${e.from}→${e.to} under ${b.name}`).toBe(false);
          }
    }
  });

  it('uses the inverted-L layout for every model', () => {
    for (const m of MODELS) {
      const { boxes } = layoutModel(m);
      const facts = boxes.filter((b) => b.role === 'fact');
      const dims = boxes.filter((b) => b.role === 'dim');
      const dates = boxes.filter((b) => b.role === 'date');
      expect(new Set(facts.map((b) => b.x)).size, m.name).toBe(1);
      expect(new Set(dims.map((b) => b.y)).size, m.name).toBe(1);
      expect(new Set(dates.map((b) => b.y)).size, m.name).toBe(1);
      for (const f of facts) {
        for (const d of dims) {
          expect(d.x, m.name).toBeGreaterThan(f.x + f.w);
          expect(d.y + d.h, m.name).toBeLessThan(f.y);
        }
        for (const d of dates) {
          expect(d.x, m.name).toBeGreaterThan(f.x + f.w);
          expect(d.y, m.name).toBeGreaterThan(f.y + f.h);
        }
      }
    }
  });

  it('routes all relationships horizontally then vertically, with unique ports', () => {
    for (const m of MODELS) {
      const { edges } = layoutModel(m);
      const from = new Set<string>();
      const to = new Set<string>();
      for (const e of edges) {
        const [a, elbow, b] = e.points;
        expect(a[1]).toBe(elbow[1]);
        expect(elbow[0]).toBe(b[0]);
        expect(elbow[0]).toBeGreaterThan(a[0]);
        expect(elbow[1]).not.toBe(b[1]);
        const f = a.join(',');
        const d = String(b[0]);
        expect(from.has(f)).toBe(false);
        expect(to.has(d)).toBe(false);
        from.add(f);
        to.add(d);
      }
    }
  });

  it('draw single-fact models with no crossing lines', () => {
    const single = MODELS.filter((m) => m.tables.filter((t) => t.role === 'fact').length === 1);
    expect(single.length).toBeGreaterThan(3);
    for (const m of single) {
      const { edges } = layoutModel(m);
      edges.forEach((a, i) =>
        edges.slice(i + 1).forEach((b) => expect(a.points.slice(1).some((p, j) => b.points.slice(1).some((q, k) => segmentsCross(a.points[j], p, b.points[k], q))), `${m.name}: ${a.to} × ${b.to}`).toBe(false)),
      );
    }
  });
});

describe('reports', () => {
  it('have unique ids', () => {
    expect(reportIds.size).toBe(REPORTS.length);
  });

  it('only reference models that exist', () => {
    for (const r of REPORTS) for (const k of r.models) expect(modelKeys.has(k), `${r.name} → ${k}`).toBe(true);
  });

  it('use known segments and functions', () => {
    for (const r of REPORTS) {
      expect(segments.has(r.segment)).toBe(true);
      for (const f of r.functions) expect(FUNCTIONS).toContain(f);
    }
  });

  it('each belong to exactly one Report Space', () => {
    for (const r of REPORTS) expect(REPORT_SPACES.filter((rs) => rs.reportIds.includes(r.id)).length, r.name).toBe(1);
  });
});

describe('report spaces', () => {
  it('have unique keys and at least one report', () => {
    expect(new Set(REPORT_SPACES.map((rs) => rs.key)).size).toBe(REPORT_SPACES.length);
    for (const rs of REPORT_SPACES) expect(rs.reportIds.length, rs.title).toBeGreaterThan(0);
  });

  it('only list reports that exist, and audiences only show the space’s own reports', () => {
    for (const rs of REPORT_SPACES) {
      for (const id of rs.reportIds) expect(reportIds.has(id), `${rs.title} → ${id}`).toBe(true);
      for (const a of rs.audiences) for (const id of a.reportIds) expect(rs.reportIds, `${rs.title}/${a.name} → ${id}`).toContain(id);
    }
  });

  it('every report is visible to at least one audience', () => {
    for (const rs of REPORT_SPACES) {
      const seen = new Set(rs.audiences.flatMap((a) => a.reportIds));
      for (const id of rs.reportIds) expect(seen.has(id), `${rs.title} → ${id}`).toBe(true);
    }
  });

  it('can be found by a report page name and filtered by segment', () => {
    expect(querySpaces(REPORT_SPACES, { text: 'Variance Bridge' }).map((rs) => rs.key)).toContain('industrial-materials');
    expect(querySpaces(REPORT_SPACES, { segment: 'FS' }).map((rs) => rs.key)).toEqual(['field-services']);
    expect(querySpaces(REPORT_SPACES, { fn: 'IT' }).every((rs) => rs.functions.includes('IT'))).toBe(true);
  });
});

describe('content', () => {
  it('uses known segments', () => {
    for (const x of [...INTERNAL_TOOLS, ...IN_DEVELOPMENT]) expect(segments.has(x.segment), x.title).toBe(true);
    for (const c of COMPANIES) expect(segments.has(c.segment), c.name).toBe(true);
  });

  it('has an entry or empty text for every highlight tab', () => {
    for (const t of HIGHLIGHT_TABS) expect(HIGHLIGHTS[t.id]).toBeDefined();
  });
});

describe('request form', () => {
  it('requires answers before moving on and builds a summary', () => {
    expect(missing(0, {}).map((q) => q.id)).toEqual(['name', 'segment', 'function']);
    expect(missing(2, { summary: 'x', details: 'y' })).toEqual([]);
    expect(requestSummary({ name: 'Sam', summary: 'Add a field' })).toContain('Add a field');
    expect(QUESTIONS.every((q) => q.kind !== 'choice' || (q.options?.length ?? 0) > 1)).toBe(true);
  });
});

describe('routes', () => {
  it('parse pages, model views and dictionaries', () => {
    expect(pageFromHash('#/data-models/finance')).toBe('data-models');
    expect(pageFromHash('#/nope')).toBe('home');
    expect(modelKeyFromHash('#/data-models/finance/dictionary/DIM_Date')).toBe('finance');
    expect(dictionaryTableFromHash(dictionaryHref('finance', 'DIM_Date'))).toBe('DIM_Date');
    expect(dictionaryTableFromHash('#/data-models/finance')).toBeNull();
  });
});

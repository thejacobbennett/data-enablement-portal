/**
 * The fictional organisation every fixture in this app describes: a fictional Bulldog Analytics demo organisation,
 * a diversified manufacturer with four business segments. Nothing here is real.
 */

export type SegmentCode = 'IM' | 'ES' | 'FS' | 'CORP';

export interface Segment {
  code: SegmentCode;
  name: string;
  description: string;
}

export const ORG_NAME = 'Bulldog Analytics (demo organisation)';

export const SEGMENTS: readonly Segment[] = [
  { code: 'IM', name: 'Industrial Materials', description: 'Polymer compounds, resin additives and industrial adhesives.' },
  { code: 'ES', name: 'Engineered Solutions', description: 'Precision components and filtration systems.' },
  { code: 'FS', name: 'Field Services', description: 'Installation, inspection and maintenance services.' },
  { code: 'CORP', name: 'Corporate', description: 'Finance, people, IT and shared services.' },
];

export function segmentName(code: SegmentCode): string {
  return SEGMENTS.find((s) => s.code === code)?.name ?? code;
}

export interface Company {
  code: string;
  name: string;
  segment: SegmentCode;
  currency: 'USD' | 'CAD' | 'EUR' | 'MXN';
}

export const COMPANIES: readonly Company[] = [
  { code: '1100', name: 'Bulldog Polymers Inc.', segment: 'IM', currency: 'USD' },
  { code: '1200', name: 'Bulldog Adhesives LLC', segment: 'IM', currency: 'USD' },
  { code: '1300', name: 'Bulldog Canada Ltd.', segment: 'IM', currency: 'CAD' },
  { code: '2100', name: 'Bulldog Components Inc.', segment: 'ES', currency: 'USD' },
  { code: '2200', name: 'Bulldog Filtration GmbH', segment: 'ES', currency: 'EUR' },
  { code: '2300', name: 'Bulldog de Mexico S.A. de C.V.', segment: 'ES', currency: 'MXN' },
  { code: '3100', name: 'Bulldog Field Services LLC', segment: 'FS', currency: 'USD' },
  { code: '9000', name: 'Bulldog Holdings Corp.', segment: 'CORP', currency: 'USD' },
];

/** Business functions used to tag reports, Report Spaces and tools. */
export const FUNCTIONS = [
  'Finance',
  'Sales',
  'Operations',
  'Supply Chain',
  'HR',
  'Safety',
  'IT',
  'Marketing',
  'Engineering',
  'Capital Projects',
] as const;
export type BusinessFunction = (typeof FUNCTIONS)[number];

/** Fictional teams that own models and reports. */
export const TEAMS = {
  bi: 'Enterprise BI',
  finance: 'Finance Analytics',
  sales: 'Commercial Analytics',
  supply: 'Supply Chain Analytics',
  people: 'People Analytics',
  ops: 'Operations Analytics',
  it: 'IT Reporting',
} as const;

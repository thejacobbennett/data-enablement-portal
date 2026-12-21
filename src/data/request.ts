/**
 * Get Help: the guided request's parts and questions, and the summary its answers become.
 * Pure data and functions so the flow can be tested without the UI.
 */
import { FUNCTIONS, SEGMENTS } from './org';

export type QuestionKind = 'text' | 'longText' | 'choice';

export interface Question {
  id: string;
  part: number;
  kind: QuestionKind;
  prompt: string;
  hint?: string;
  placeholder?: string;
  options?: string[];
  optional?: boolean;
}

export const PARTS = [
  { title: 'About you', heading: 'Start with who’s asking.' },
  { title: 'Type of request', heading: 'Point us to the right team.' },
  { title: 'The details', heading: 'Tell us what you need.' },
  { title: 'Timing and impact', heading: 'Help us prioritise.' },
  { title: 'Review and send', heading: 'Check it, then send it.' },
] as const;

export const REQUEST_TYPES = [
  'New report, dashboard or analytical tool',
  'Change or enhancement to an existing report',
  'New data source, pipeline or data model',
  'Data accuracy or validation (numbers look wrong or don’t match)',
  'Access to a report, Report Space or data',
  'Training or how-to help',
  'Something else / not sure',
] as const;

export const QUESTIONS: Question[] = [
  { id: 'name', part: 0, kind: 'text', prompt: 'What’s your name?', placeholder: 'e.g. Jordan Smith' },
  { id: 'segment', part: 0, kind: 'choice', prompt: 'Which business segment does this relate to?', options: [...SEGMENTS.map((s) => s.name), 'More than one segment', 'Not sure'] },
  { id: 'function', part: 0, kind: 'choice', prompt: 'Which function does this relate to?', options: [...FUNCTIONS, 'Other / not sure'] },
  { id: 'type', part: 1, kind: 'choice', prompt: 'What kind of help do you need?', options: [...REQUEST_TYPES] },
  { id: 'summary', part: 2, kind: 'text', prompt: 'Give it a one-line summary.', placeholder: 'e.g. Add freight cost to the IM Sales Performance report' },
  { id: 'details', part: 2, kind: 'longText', prompt: 'What do you need, and what decision will it support?', hint: 'Name any reports, models or fields involved.' },
  { id: 'links', part: 2, kind: 'text', prompt: 'Links or report names (optional)', optional: true },
  { id: 'deadline', part: 3, kind: 'choice', prompt: 'When do you need it?', options: ['This week', 'This month', 'This quarter', 'No fixed date'] },
  { id: 'impact', part: 3, kind: 'choice', prompt: 'How many people does it affect?', options: ['Just me', 'My team', 'A department', 'Across the business'] },
];

export type Answers = Record<string, string>;

/** Questions in a part that still need an answer. */
export function missing(part: number, answers: Answers): Question[] {
  return QUESTIONS.filter((q) => q.part === part && !q.optional && !(answers[q.id] ?? '').trim());
}

/** The request as plain text, as it would be sent to the data team's queue. */
export function requestSummary(answers: Answers): string {
  return QUESTIONS.filter((q) => (answers[q.id] ?? '').trim())
    .map((q) => `${q.prompt}\n${answers[q.id].trim()}`)
    .join('\n\n');
}

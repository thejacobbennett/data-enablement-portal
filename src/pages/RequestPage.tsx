import { CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Hero, inputClass } from '@/components/ui';
import { missing, PARTS, QUESTIONS, requestSummary, type Answers } from '@/data/request';
import { hrefFor } from '@/lib/routes';
import { cn } from '@/lib/utils';

const DRAFT_KEY = 'bda-portal:request-draft';

function loadDraft(): Answers {
  try {
    return JSON.parse(localStorage.getItem(DRAFT_KEY) ?? '{}') as Answers;
  } catch {
    return {};
  }
}

export function RequestPage() {
  const [answers, setAnswers] = useState<Answers>(loadDraft);
  const [part, setPart] = useState(0);
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(answers));
  }, [answers]);

  const last = PARTS.length - 1;
  const gaps = part < last ? missing(part, answers) : [];
  const set = (id: string, v: string) => setAnswers((a) => ({ ...a, [id]: v }));

  if (sent)
    return (
      <>
        <Hero title="Request received" subtitle="Thanks. In a live portal this would create a ticket in the data team's queue." />
        <div className="card mt-8 p-6">
          <p className="flex items-center gap-2 font-semibold text-teal">
            <CheckCircle2 aria-hidden className="size-5" /> Demo: nothing was sent.
          </p>
          <pre className="mt-4 overflow-x-auto rounded-md bg-page p-4 text-sm whitespace-pre-wrap text-ink-muted">{requestSummary(answers)}</pre>
          <div className="mt-4 flex gap-4">
            <button
              type="button"
              className="rounded-md bg-accent px-4 py-2 text-sm font-bold text-on-accent"
              onClick={() => {
                setAnswers({});
                setPart(0);
                setSent(false);
              }}
            >
              Start another request
            </button>
            <a href={hrefFor('home')} className="self-center text-sm text-accent hover:underline">
              Back to Home
            </a>
          </div>
        </div>
      </>
    );

  return (
    <>
      <Hero title="Get help from Data & Analytics" subtitle="Five short steps. Your answers are saved in this browser as you go." />
      <ol className="mt-8 flex flex-wrap gap-2" aria-label="Steps">
        {PARTS.map((p, i) => (
          <li key={p.title}>
            <button
              type="button"
              disabled={i > part}
              aria-current={i === part ? 'step' : undefined}
              onClick={() => setPart(i)}
              className={cn('rounded-full border px-3 py-1 text-xs font-semibold', i === part ? 'border-accent bg-accent-tint' : i < part ? 'border-teal/60 text-teal' : 'border-card-border text-ink-muted')}
            >
              {i + 1}. {p.title}
            </button>
          </li>
        ))}
      </ol>

      <section className="card mt-4 p-6" aria-labelledby="part-heading">
        <h2 id="part-heading" className="text-xl font-bold">
          {PARTS[part].heading}
        </h2>
        {part < last ? (
          <div className="mt-4 space-y-5">
            {QUESTIONS.filter((q) => q.part === part).map((q) => {
              const bad = tried && gaps.some((g) => g.id === q.id);
              return (
                <div key={q.id}>
                  <label htmlFor={`q-${q.id}`} className="block font-semibold">
                    {q.prompt}
                  </label>
                  {q.hint && <p className="text-xs text-ink-muted">{q.hint}</p>}
                  {q.kind === 'choice' ? (
                    <select id={`q-${q.id}`} className={cn(inputClass, 'mt-1', bad && 'border-accent')} value={answers[q.id] ?? ''} onChange={(e) => set(q.id, e.target.value)}>
                      <option value="">Choose…</option>
                      {q.options!.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  ) : q.kind === 'longText' ? (
                    <textarea id={`q-${q.id}`} rows={5} className={cn(inputClass, 'mt-1', bad && 'border-accent')} value={answers[q.id] ?? ''} onChange={(e) => set(q.id, e.target.value)} />
                  ) : (
                    <input id={`q-${q.id}`} className={cn(inputClass, 'mt-1', bad && 'border-accent')} placeholder={q.placeholder} value={answers[q.id] ?? ''} onChange={(e) => set(q.id, e.target.value)} />
                  )}
                  {bad && <p className="mt-1 text-xs text-accent">This one’s needed.</p>}
                </div>
              );
            })}
          </div>
        ) : (
          <pre className="mt-4 overflow-x-auto rounded-md bg-page p-4 text-sm whitespace-pre-wrap text-ink-muted">{requestSummary(answers)}</pre>
        )}
        <div className="mt-6 flex items-center gap-3">
          {part > 0 && (
            <button type="button" className="rounded-md border border-card-border px-4 py-2 text-sm" onClick={() => setPart(part - 1)}>
              Back
            </button>
          )}
          {part < last ? (
            <button
              type="button"
              className="rounded-md bg-accent px-4 py-2 text-sm font-bold text-on-accent hover:bg-accent-strong"
              onClick={() => {
                if (gaps.length) return setTried(true);
                setTried(false);
                setPart(part + 1);
              }}
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              className="rounded-md bg-accent px-4 py-2 text-sm font-bold text-on-accent hover:bg-accent-strong"
              onClick={() => {
                localStorage.removeItem(DRAFT_KEY);
                setSent(true);
              }}
            >
              Send request
            </button>
          )}
        </div>
      </section>
    </>
  );
}

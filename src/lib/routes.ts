/** Hash routes, so the app works on any static host without server rewrites. */
export const PAGES = ['home', 'tools', 'report-spaces', 'data-models', 'in-development', 'request', 'learn', 'about'] as const;
export type Page = (typeof PAGES)[number];

export function hrefFor(page: Page): string {
  return page === 'home' ? '#/' : `#/${page}`;
}

export function pageFromHash(hash: string): Page {
  const slug = hash.replace(/^#\/?/, '').split('/')[0];
  return (PAGES as readonly string[]).includes(slug) ? (slug as Page) : 'home';
}

/** A Data Model's Model view: `#/data-models/<key>`. */
export function modelViewHref(key: string): string {
  return `#/data-models/${encodeURIComponent(key)}`;
}

/** A Data Model's dictionary, optionally on one table: `#/data-models/<key>/dictionary[/<table>]`. */
export function dictionaryHref(key: string, table?: string): string {
  return `${modelViewHref(key)}/dictionary${table ? `/${encodeURIComponent(table)}` : ''}`;
}

/** The table a dictionary hash opens on ('' for none), or null when the hash is not a dictionary. */
export function dictionaryTableFromHash(hash: string): string | null {
  const m = /^#\/?data-models\/[^/?#]+\/dictionary(?:\/([^?#]*))?/.exec(hash);
  return m ? decodeURIComponent(m[1] ?? '') : null;
}

export function modelKeyFromHash(hash: string): string | null {
  const m = /^#\/?data-models\/([^/?#]+)/.exec(hash);
  return m ? decodeURIComponent(m[1]) : null;
}

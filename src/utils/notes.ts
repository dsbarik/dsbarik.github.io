// A highlight is bold text followed by a footnote mark: **0.87**[^dice]
// The footnote is its note; notes whose id starts with "limit" are known limits.
export interface Note {
  id: string;
  /** The highlighted words; empty when the footnote follows plain text. */
  claim: string;
  text: string;
  limit: boolean;
}

function plain(markdown: string): string {
  return markdown
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)')
    .replace(/[*`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function readNotes(body: string | undefined): Note[] {
  const texts = new Map<string, string>();
  const prose = (body ?? '').replace(/^\[\^([^\]]+)\]:(.*(?:\n[ \t]+\S.*)*)/gm, (_, id, text) => {
    texts.set(id, plain(text));
    return '';
  });
  const notes: Note[] = [];
  for (const [, claim = '', id] of prose.matchAll(/(?:\*\*((?:(?!\*\*)[^])+)\*\*)?\[\^([^\]]+)\]/g)) {
    const text = texts.get(id);
    // Astro lowercases footnote ids on the page, so match that.
    const key = id.toLowerCase();
    if (text) notes.push({ id: key, claim: plain(claim), text, limit: key.startsWith('limit') });
  }
  return notes;
}

/** Marks highlights in rendered markdown: bold text directly before a footnote mark. */
export function markHighlights(html: string): string {
  return html.replace(
    /<strong>((?:(?!<\/strong>)[^])*)<\/strong>(?=<sup><a href="#user-content-fn-(limit)?[^>]*data-footnote-ref)/g,
    (_, text, limit) => `<strong class="highlight${limit ? ' limit' : ''}">${text}</strong>`,
  );
}

/** What "For agents" shows: the file's fields, minus empty and housekeeping ones, plus its highlights. */
export function agentView(data: Record<string, unknown>, notes: Note[]): Record<string, unknown> {
  const fields = Object.entries(data).filter(
    ([key, value]) =>
      !['order', 'isPublished'].includes(key) &&
      value !== undefined &&
      value !== '' &&
      !(Array.isArray(value) && value.length === 0),
  );
  const claims = notes
    .filter(({ claim, limit }) => claim || limit)
    .map(({ claim, text, limit }) => ({
      ...(claim && { says: claim }),
      note: text,
      ...(limit && { limit }),
    }));
  return { ...Object.fromEntries(fields), ...(claims.length > 0 && { claims }) };
}

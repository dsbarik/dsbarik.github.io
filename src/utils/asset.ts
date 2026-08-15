/**
 * Join a public/ asset path with the configured Astro base URL.
 *
 * Astro's `base` config (set in astro.config.mjs) is NOT auto-applied to
 * raw string URLs from data files or markdown frontmatter — only to
 * Astro-processed imports. This helper prepends the base path so that
 * assets resolve correctly whatever the base is — including a subdirectory
 * deploy (e.g. /portfolio/), should the site ever move off the root domain.
 *
 * @example
 * assetUrl('/images/profile.jpg') // -> '/images/profile.jpg' (base '/')
 */
export function assetUrl(path: string): string {
  if (!path) return path;
  // Leave absolute URLs (http/https) untouched
  if (/^https?:\/\//i.test(path)) return path;
  const base = import.meta.env.BASE_URL; // '/' by default
  // Avoid double slash when path already starts with one
  return `${base.replace(/\/$/, '')}${path}`;
}

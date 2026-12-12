export interface Dated {
  start: string;
  end?: string;
  isCurrent?: boolean;
  order: number;
}

function formatDate(date: string): string {
  if (!/^\d{4}-\d{2}/.test(date)) return date;
  // Content dates carry no timezone; without UTC here a month can shift back by one.
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** Written ranges like "Nov 2025 - Dec 2025" read "to", like the dated ones. */
export function plainRange(text: string): string {
  return text.replace(/\s+[-–—]\s+/, ' to ');
}

export function formatDateRange(start: string, end?: string, isCurrent?: boolean): string {
  if (isCurrent) return `${formatDate(start)} to now`;
  return end ? `${formatDate(start)} to ${formatDate(end)}` : formatDate(start);
}

// Year-only end dates mean end of year, so pad "2023" to "2023-12" to compare
// correctly against month dates. Ongoing entries sort to the top.
function endKey({ end, isCurrent }: Dated): string {
  if (isCurrent || !end) return '9999-12';
  return /^\d{4}$/.test(end) ? `${end}-12` : end;
}

export function newestFirst<T extends Dated>(entries: T[]): T[] {
  return entries.toSorted(
    (a, b) =>
      endKey(b).localeCompare(endKey(a)) ||
      b.start.localeCompare(a.start) ||
      a.order - b.order,
  );
}

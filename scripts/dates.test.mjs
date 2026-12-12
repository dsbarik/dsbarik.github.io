import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatDateRange, newestFirst, plainRange } from '../src/utils/dates.ts';

test('date ranges', () => {
  assert.equal(formatDateRange('2026-09', undefined, true), 'Sep 2026 to now');
  assert.equal(formatDateRange('2025-06', '2025-08'), 'Jun 2025 to Aug 2025');
  assert.equal(formatDateRange('2021', '2023'), '2021 to 2023');
  assert.equal(formatDateRange('2021'), '2021');
});

test('newest first: current on top, year-only end counts as December', () => {
  const ids = newestFirst([
    { id: 'intern', start: '2025-06', end: '2025-08', order: 1 },
    { id: 'msc', start: '2024', end: '2026', order: 2 },
    { id: 'job', start: '2026-09', isCurrent: true, order: 3 },
  ]).map((e) => e.id);
  assert.deepEqual(ids, ['job', 'msc', 'intern']);
});

test('written ranges read "to" like the others', () => {
  assert.equal(plainRange('Nov 2025 - Dec 2025'), 'Nov 2025 to Dec 2025');
  assert.equal(plainRange('Jan 2026 – Jun 2026'), 'Jan 2026 to Jun 2026');
  assert.equal(plainRange('Jul 2026'), 'Jul 2026');
  assert.equal(plainRange('2024-2025'), '2024-2025');
});

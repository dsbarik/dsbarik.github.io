import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const __dirname = dirname(fileURLToPath(import.meta.url));
const SCRIPT = join(__dirname, 'new-entry.mjs');

async function run(args) {
  // Wrap so a non-zero exit rejects (we catch to inspect stderr/code).
  return execFileAsync('node', [SCRIPT, ...args], {
    cwd: join(__dirname, '..'), // run from repo root so src/content resolves
  }).then(
    (r) => ({ code: 0, stdout: r.stdout, stderr: r.stderr }),
    (e) => ({ code: e.code ?? 1, stdout: e.stdout ?? '', stderr: e.stderr ?? '' }),
  );
}

test('exits non-zero with usage when no type given', async () => {
  const { code, stderr } = await run([]);
  assert.notEqual(code, 0);
  assert.match(stderr, /usage/i);
});

test('exits non-zero listing valid types when type is unknown', async () => {
  const { code, stderr } = await run(['bogus', 'Name']);
  assert.notEqual(code, 0);
  assert.match(stderr, /project/);
  assert.match(stderr, /experience/);
  assert.match(stderr, /education/);
  assert.match(stderr, /publication/);
  assert.match(stderr, /certification/);
});

test('exits non-zero with usage when type is valid but no name given', async () => {
  const { code, stderr } = await run(['project']);
  assert.notEqual(code, 0);
  assert.match(stderr, /usage/i);
});

import { slugify } from './new-entry.mjs';

test('slugify: lowercase and hyphenate spaces', () => {
  assert.equal(slugify('Customer Churn Prediction'), 'customer-churn-prediction');
});

test('slugify: collapses punctuation and separators', () => {
  assert.equal(slugify('M.Sc. Computer Science'), 'msc-computer-science');
  assert.equal(slugify('C++ / Systems'), 'c-systems');
  assert.equal(slugify('  spaced  out  '), 'spaced-out');
  assert.equal(slugify('under_score'), 'under-score');
  assert.equal(slugify('---edges---'), 'edges');
});

test('slugify: trims leading/trailing hyphens', () => {
  assert.equal(slugify('-leading'), 'leading');
  assert.equal(slugify('trailing-'), 'trailing');
});

test('slugify: throws on empty result (all-symbols input)', () => {
  assert.throws(() => slugify('!!!'), /slug/i);
  assert.throws(() => slugify('   '), /slug/i);
  assert.throws(() => slugify(''), /slug/i);
});

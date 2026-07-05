import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdir, readFile } from 'node:fs/promises';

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

// Like run(), but with extra env vars (used to redirect CONTENT_ROOT at temp dirs).
async function runWithEnv(args, env) {
  return execFileAsync('node', [SCRIPT, ...args], {
    cwd: join(__dirname, '..'),
    env: { ...process.env, ...env },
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

import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { nextOrder } from './new-entry.mjs';

async function withTempDir(fn) {
  const dir = await mkdtemp(join(tmpdir(), 'scaffold-'));
  try {
    await fn(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test('nextOrder: returns 1 for an empty directory', async () => {
  await withTempDir(async (dir) => {
    assert.equal(await nextOrder(dir), 1);
  });
});

test('nextOrder: returns max+1 across existing order fields', async () => {
  await withTempDir(async (dir) => {
    await writeFile(join(dir, 'a.md'), '---\norder: 1\n---\n');
    await writeFile(join(dir, 'b.md'), '---\norder: 2\n---\n');
    assert.equal(await nextOrder(dir), 3);
  });
});

test('nextOrder: skips files with unparseable or missing order', async () => {
  await withTempDir(async (dir) => {
    await writeFile(join(dir, 'good.md'), '---\norder: 5\n---\n');
    await writeFile(join(dir, 'garbage.md'), '---\norder: banana\n---\n');
    await writeFile(join(dir, 'none.md'), '---\ntitle: No Order\n---\n');
    assert.equal(await nextOrder(dir), 6);
  });
});

test('nextOrder: returns 1 when directory does not exist', async () => {
  await withTempDir(async (dir) => {
    assert.equal(await nextOrder(join(dir, 'does-not-exist')), 1);
  });
});

test('happy path: writes a file with correct frontmatter and order', async () => {
  await withTempDir(async (dir) => {
    // Seed one existing file so order should become 2.
    await mkdir(join(dir, 'projects'), { recursive: true });
    await writeFile(join(dir, 'projects', 'existing.md'), '---\norder: 1\n---\n');

    const result = await runWithEnv(
      ['project', 'New Project'],
      { CONTENT_ROOT: dir },
    );
    assert.equal(result.code, 0, result.stderr);
    assert.match(result.stdout, /projects\/new-project\.md/);

    const written = await readFile(join(dir, 'projects', 'new-project.md'), 'utf8');
    assert.match(written, /title: "New Project"/);
    assert.match(written, /^order: 2$/m);
  });
});

test('slug collision: refuses to overwrite an existing file', async () => {
  await withTempDir(async (dir) => {
    await mkdir(join(dir, 'projects'), { recursive: true });
    const target = join(dir, 'projects', 'dup.md');
    await writeFile(target, 'ORIGINAL CONTENT\n');

    const result = await runWithEnv(
      ['project', 'Dup'],
      { CONTENT_ROOT: dir },
    );
    assert.notEqual(result.code, 0);
    assert.match(result.stderr, /already exists|refuse/i);

    // File untouched.
    const after = await readFile(target, 'utf8');
    assert.equal(after, 'ORIGINAL CONTENT\n');
  });
});

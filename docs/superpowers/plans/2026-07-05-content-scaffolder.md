# Content Scaffolder Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add one-command scaffolding for all 5 Astro content collections so new entries are created with correct schema, auto-incrementing `order`, and refuse-to-overwrite protection — no more copy-paste mistakes.

**Architecture:** A single dependency-free Node.js script (`scripts/new-entry.mjs`) holds a `COLLECTIONS` constant mapping each collection type to its directory, title field, and template function. Five npm scripts delegate to it with the type as the first arg. Pure helpers (`slugify`, `nextOrder`, templates) are exported for direct unit testing via Node's built-in `node:test` runner.

**Tech Stack:** Node.js 20+ (built-in `node:test`, `node:fs/promises`, `node:os`), ESM (`.mjs`). Zero new dependencies.

**Spec:** `docs/superpowers/specs/2026-07-05-content-scaffolder-design.md`

---

## File Structure

| File | Responsibility | Status |
|---|---|---|
| `scripts/new-entry.mjs` | Scaffolder: argv parsing, slugify, order computation, file write. Exports pure helpers for testing. ~150 lines. | Create |
| `scripts/new-entry.test.mjs` | Unit tests (slugify, nextOrder), error-path tests, schema-presence tests per collection. ~100 lines. | Create |
| `package.json` | Add 5 `new:*` scripts + `test` script. | Modify |

**Design notes:**
- Pure functions (`slugify`, `nextOrder`, all template fns) are `export`ed so tests import them directly — no subprocess spawning for unit tests.
- `main()` is the only side-effectful entrypoint. It is **not** exported.
- Templates are pure functions of `({ name, slug, order })` → string.
- Tests run against `mkdtemp` temp dirs and clean up in `try/finally`; real `src/content/` is never touched by the test suite.

---

## Task 1: Scaffold the script skeleton with `main()` and error paths

**Files:**
- Create: `scripts/new-entry.mjs`
- Test: `scripts/new-entry.test.mjs`

This task builds the argv-parsing shell of the script — the parts that validate `<type>` and `<name>` and exit with the right messages. The templates and order computation come in later tasks; this task stubs them with minimal pass-throughs so the error paths are testable in isolation.

- [ ] **Step 1: Write failing tests for argv validation and error paths**

Create `scripts/new-entry.test.mjs` with:

```js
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
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test scripts/new-entry.test.mjs`
Expected: 3 failures — `ENOENT` because `scripts/new-entry.mjs` does not exist yet.

- [ ] **Step 3: Write the script skeleton**

Create `scripts/new-entry.mjs`:

```js
#!/usr/bin/env node
// Content collection scaffolder.
// Usage: npm run new:<type> "<Name>"
// Types: project, experience, education, publication, certification.
//
// COLLECTIONS below is hand-mirrored from src/content.config.ts.
// If you change a schema there, update the matching template AND the
// schema-presence test's required-fields list in new-entry.test.mjs.
import { writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

export const VALID_TYPES = [
  'project',
  'experience',
  'education',
  'publication',
  'certification',
];

// Placeholder until Task 2; main() references it indirectly.
export const COLLECTIONS = {
  project: { dir: 'projects', titleField: 'title', template: () => '' },
  experience: { dir: 'experience', titleField: 'position', template: () => '' },
  education: { dir: 'education', titleField: 'degree', template: () => '' },
  publication: { dir: 'publications', titleField: 'title', template: () => '' },
  certification: { dir: 'certifications', titleField: 'name', template: () => '' },
};

function usage(stream) {
  stream.write(
    'Usage: npm run new:<type> "<Name>"\n' +
      '  type: ' +
      VALID_TYPES.join(', ') +
      '\n' +
      'Example: npm run new:project "Customer Churn Prediction"\n',
  );
}

async function main() {
  const [type, ...rest] = process.argv.slice(2);

  if (!type) {
    process.stderr.write('Error: missing <type>.\n');
    usage(process.stderr);
    process.exit(1);
  }
  if (!VALID_TYPES.includes(type)) {
    process.stderr.write(
      `Error: unknown type "${type}". Valid types: ${VALID_TYPES.join(', ')}.\n`,
    );
    usage(process.stderr);
    process.exit(1);
  }

  const name = rest.join(' ').trim();
  if (!name) {
    process.stderr.write(`Error: missing <Name> for type "${type}".\n`);
    usage(process.stderr);
    process.exit(1);
  }

  // Body implemented in later tasks. For now this branch is unreachable
  // because the only tests are the error paths above.
  process.stderr.write('Error: scaffolder body not implemented yet.\n');
  process.exit(1);
}

main();
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test scripts/new-entry.test.mjs`
Expected: 3 passing.

- [ ] **Step 5: Commit**

```bash
git add scripts/new-entry.mjs scripts/new-entry.test.mjs
git commit -m "feat(scaffold): argv validation and error paths for new-entry script"
```

---

## Task 2: Implement and test `slugify`

**Files:**
- Modify: `scripts/new-entry.mjs` (add exported `slugify`)
- Test: `scripts/new-entry.test.mjs` (append unit tests)

- [ ] **Step 1: Append failing tests for `slugify`**

Append to `scripts/new-entry.test.mjs` (after the existing `import` block is fine, or at the end of the file):

```js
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
```

- [ ] **Step 2: Run tests to verify the new ones fail**

Run: `node --test scripts/new-entry.test.mjs`
Expected: 4 new failures — `slugify is not a function`.

- [ ] **Step 3: Implement `slugify`**

In `scripts/new-entry.mjs`, add the export above the `COLLECTIONS` constant:

```js
// Lowercase, strip punctuation (keep hyphens/spaces/underscores),
// collapse separators to a single hyphen, trim. Throws if the result is empty.
export function slugify(name) {
  const cleaned = name
    .toLowerCase()
    .replace(/[^a-z0-9\s_-]+/g, '') // remove punctuation
    .replace(/[\s_]+/g, '-')         // spaces/underscores -> hyphen
    .replace(/-+/g, '-')             // collapse repeats
    .replace(/^-+|-+$/g, '');        // trim edges
  if (!cleaned) {
    throw new Error(`Could not derive a slug from "${name}"`);
  }
  return cleaned;
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test scripts/new-entry.test.mjs`
Expected: all tests passing (7 total: 3 from Task 1 + 4 here).

- [ ] **Step 5: Commit**

```bash
git add scripts/new-entry.mjs scripts/new-entry.test.mjs
git commit -m "feat(scaffold): slugify with separator collapse and empty-result guard"
```

---

## Task 3: Implement and test `nextOrder`

**Files:**
- Modify: `scripts/new-entry.mjs` (add exported `nextOrder`)
- Test: `scripts/new-entry.test.mjs` (append unit tests)

- [ ] **Step 1: Append failing tests for `nextOrder`**

Append to `scripts/new-entry.test.mjs`:

```js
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
```

- [ ] **Step 2: Run tests to verify the new ones fail**

Run: `node --test scripts/new-entry.test.mjs`
Expected: 4 new failures — `nextOrder is not a function`.

- [ ] **Step 3: Implement `nextOrder`**

In `scripts/new-entry.mjs`, add to the imports at the top:

```js
import { readdir } from 'node:fs/promises';
```

Add the export near `slugify`:

```js
// Scan *.md in dir for `order: <n>` lines; return max+1, or 1 if none/empty.
// Missing directory and unparseable files are skipped (resilient).
export async function nextOrder(dirAbsPath) {
  let files;
  try {
    files = await readdir(dirAbsPath);
  } catch (err) {
    if (err.code === 'ENOENT') return 1;
    throw err;
  }
  const mdFiles = files.filter((f) => f.endsWith('.md'));
  let max = 0;
  for (const f of mdFiles) {
    const content = await readFileSafe(join(dirAbsPath, f));
    const match = content.match(/^\s*order:\s*(\d+)/m);
    if (match) {
      const n = Number(match[1]);
      if (Number.isInteger(n) && n > max) max = n;
    }
  }
  return max + 1;
}

// Tiny helper kept local; reading files for order parsing only.
async function readFileSafe(path) {
  const { readFile } = await import('node:fs/promises');
  try {
    return await readFile(path, 'utf8');
  } catch {
    return '';
  }
}
```

> Note: `readFileSafe` is a small private helper that keeps `nextOrder` resilient to unreadable files. It lazy-imports `readFile` to avoid duplicating the top-level import. If you prefer, hoist `readFile` into the existing `node:fs/promises` import at the top and drop the dynamic import inside `readFileSafe`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test scripts/new-entry.test.mjs`
Expected: all tests passing (11 total).

- [ ] **Step 5: Commit**

```bash
git add scripts/new-entry.mjs scripts/new-entry.test.mjs
git commit -m "feat(scaffold): nextOrder scans collection dir and skips unparseable files"
```

---

## Task 4: Implement the five template functions

**Files:**
- Modify: `scripts/new-entry.mjs` (replace the placeholder `template: () => ''` in `COLLECTIONS` with real functions)

This task is pure string generation — no I/O, no tests of its own beyond the schema-presence tests in Task 6. We implement all five templates now so `main()` can wire them up in Task 5.

- [ ] **Step 1: Add the five template functions**

In `scripts/new-entry.mjs`, add above the `COLLECTIONS` constant:

```js
function quote(s) {
  return `"${s.replace(/"/g, '\\"')}"`;
}

function projectTpl({ name, order }) {
  return `---
title: ${quote(name)}
shortDescription: "TODO: one-sentence summary"
association: "TODO: e.g. Personal Project"
timeFrame: "TODO: e.g. Jan 2026 – Mar 2026"
role: "TODO: e.g. ML Engineer"
techStack: ["TODO: tech", "TODO: tech"]
featuredImage: ""
githubUrl: ""
liveUrl: ""
isPublished: true
isFeatured: false
order: ${order}
---

## Overview

TODO: one-paragraph project summary.

## Problem Statement

TODO: what problem does this solve?

## Approach & Methodology

TODO: - bullet
TODO: - bullet

## Key Results

TODO: - **metric** description

## Technical Details

TODO: implementation notes.

## Key Learnings

TODO: takeaways.
`;
}

function experienceTpl({ name, order }) {
  return `---
position: ${quote(name)}
company: "TODO: Company"
location: "TODO: Location"
startDate: "TODO: 2025-06"
endDate: "TODO: 2025-08"
isCurrent: false
type: "experience"
order: ${order}
---

- TODO: achievement with quantified impact
- TODO: achievement
`;
}

function educationTpl({ name, order }) {
  return `---
degree: ${quote(name)}
institution: "TODO: Institution"
location: "TODO: Location"
startDate: "TODO: 2021"
endDate: "TODO: 2023"
isCurrent: false
order: ${order}
---

`;
}

function publicationTpl({ name, order }) {
  return `---
title: ${quote(name)}
venue: "TODO: e.g. Kaggle / arXiv / Conference"
pubType: "other"
date: "TODO: 2026-03"
url: ""
description: "TODO: one-sentence description."
order: ${order}
---

`;
}

function certificationTpl({ name, order }) {
  return `---
name: ${quote(name)}
issuer: "TODO: Issuer"
date: "TODO: 2026-03"
credentialUrl: ""
credentialId: ""
description: "TODO: one-sentence description."
order: ${order}
---

`;
}
```

- [ ] **Step 2: Wire the templates into `COLLECTIONS`**

Replace the `COLLECTIONS` constant block from Task 1 with:

```js
export const COLLECTIONS = {
  project: { dir: 'projects', titleField: 'title', template: projectTpl },
  experience: { dir: 'experience', titleField: 'position', template: experienceTpl },
  education: { dir: 'education', titleField: 'degree', template: educationTpl },
  publication: { dir: 'publications', titleField: 'title', template: publicationTpl },
  certification: { dir: 'certifications', titleField: 'name', template: certificationTpl },
};
```

- [ ] **Step 3: Run the existing test suite to confirm nothing regressed**

Run: `node --test scripts/new-entry.test.mjs`
Expected: all 11 tests still passing (templates have no direct tests yet; they're exercised in Task 5 integration tests and Task 6 schema tests).

- [ ] **Step 4: Commit**

```bash
git add scripts/new-entry.mjs
git commit -m "feat(scaffold): add per-collection templates mirroring content.config.ts schemas"
```

---

## Task 5: Wire up `main()` — slug collision, order, write, success path

**Files:**
- Modify: `scripts/new-entry.mjs` (replace the unreachable error branch in `main()`)
- Test: `scripts/new-entry.test.mjs` (append integration tests)

- [ ] **Step 1: Append integration tests for the happy path and slug collision**

Append to `scripts/new-entry.test.mjs`:

```js
import { mkdir } from 'node:fs/promises';

test('happy path: writes a file with correct frontmatter and order', async () => {
  await withTempDir(async (dir) => {
    // Seed one existing file so order should become 2.
    await mkdir(join(dir, 'projects'), { recursive: true });
    await writeFile(join(dir, 'projects', 'existing.md'), '---\norder: 1\n---\n');

    // Point CONTENT_ROOT at the temp dir via env so we don't touch real src/content.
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
```

Also add the helpers these tests need near the `run()` helper at the top of the file:

```js
import { readFile } from 'node:fs/promises';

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
```

- [ ] **Step 2: Run tests to verify the new ones fail**

Run: `node --test scripts/new-entry.test.mjs`
Expected: 2 new failures — the script still prints "scaffolder body not implemented yet" and exits 1.

- [ ] **Step 3: Implement the `main()` body**

In `scripts/new-entry.mjs`, replace the unreachable `process.stderr.write('Error: scaffolder body not implemented yet.\n'); process.exit(1);` block in `main()` with:

```js
  const name = rest.join(' ').trim(); // (already present from Task 1)
  if (!name) {
    process.stderr.write(`Error: missing <Name> for type "${type}".\n`);
    usage(process.stderr);
    process.exit(1);
  }

  // --- new body ---
  const root = process.env.CONTENT_ROOT || join(process.cwd(), 'src', 'content');
  const cfg = COLLECTIONS[type];
  let slug;
  try {
    slug = slugify(name);
  } catch (err) {
    process.stderr.write(`Error: ${err.message}\n`);
    process.exit(1);
  }

  const collectionDir = join(root, cfg.dir);
  const targetPath = join(collectionDir, `${slug}.md`);
  if (existsSync(targetPath)) {
    process.stderr.write(
      `Error: ${targetPath} already exists. Refusing to overwrite.\n`,
    );
    process.exit(1);
  }

  const order = await nextOrder(collectionDir);
  const content = cfg.template({ name, slug, order });
  await writeFile(targetPath, content, 'utf8');

  const relPath = join('src', 'content', cfg.dir, `${slug}.md`);
  process.stdout.write(`Created ${relPath}\n`);
  process.stdout.write(`Edit it, then \`git add\` it.\n`);
```

> Note: when `CONTENT_ROOT` is set (tests), `relPath` is still printed relative to the conventional `src/content` location — that's purely informational. Tests assert on the `projects/<slug>.md` substring, which holds in both cases.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test scripts/new-entry.test.mjs`
Expected: all 13 tests passing.

- [ ] **Step 5: Commit**

```bash
git add scripts/new-entry.mjs scripts/new-entry.test.mjs
git commit -m "feat(scaffold): main() writes file with auto-order and refuse-to-overwrite"
```

---

## Task 6: Add schema-presence tests per collection

**Files:**
- Test: `scripts/new-entry.test.mjs` (append schema-presence tests)

This is the "drift catch" — if a required field disappears from a template, this test fails. Per the spec, this asserts the template's current contract; schema changes in `content.config.ts` require updating both the template and the matching assertion here.

- [ ] **Step 1: Append schema-presence tests**

Append to `scripts/new-entry.test.mjs`:

```js
// Assert a frontmatter key is present in the rendered file.
function assertFrontmatterHas(written, field) {
  const pattern = new RegExp(`^${field}:`, 'm');
  if (!pattern.test(written)) {
    throw new assert.AssertionError({
      message: `missing required frontmatter field "${field}"`,
      actual: written.split('\n---\n')[0],
      expected: pattern,
    });
  }
}

test('schema presence: project template has all required fields', async () => {
  await withTempDir(async (dir) => {
    const result = await runWithEnv(['project', 'X'], { CONTENT_ROOT: dir });
    assert.equal(result.code, 0, result.stderr);
    const written = await readFile(
      join(dir, 'projects', 'x.md'),
      'utf8',
    );
    assertFrontmatterHas(written, 'title');
    assertFrontmatterHas(written, 'techStack'); // has schema default; still expected
    assertFrontmatterHas(written, 'isPublished');
    assertFrontmatterHas(written, 'isFeatured');
    assertFrontmatterHas(written, 'order');
  });
});

test('schema presence: experience template has all required fields', async () => {
  await withTempDir(async (dir) => {
    const result = await runWithEnv(['experience', 'X'], { CONTENT_ROOT: dir });
    assert.equal(result.code, 0, result.stderr);
    const written = await readFile(join(dir, 'experience', 'x.md'), 'utf8');
    assertFrontmatterHas(written, 'position');
    assertFrontmatterHas(written, 'startDate');
    assertFrontmatterHas(written, 'order');
  });
});

test('schema presence: education template has all required fields', async () => {
  await withTempDir(async (dir) => {
    const result = await runWithEnv(['education', 'X'], { CONTENT_ROOT: dir });
    assert.equal(result.code, 0, result.stderr);
    const written = await readFile(join(dir, 'education', 'x.md'), 'utf8');
    assertFrontmatterHas(written, 'degree');
    assertFrontmatterHas(written, 'startDate');
    assertFrontmatterHas(written, 'order');
  });
});

test('schema presence: publication template has all required fields', async () => {
  await withTempDir(async (dir) => {
    const result = await runWithEnv(['publication', 'X'], { CONTENT_ROOT: dir });
    assert.equal(result.code, 0, result.stderr);
    const written = await readFile(join(dir, 'publications', 'x.md'), 'utf8');
    assertFrontmatterHas(written, 'title');
    assertFrontmatterHas(written, 'pubType'); // schema default
    assertFrontmatterHas(written, 'order');
  });
});

test('schema presence: certification template has all required fields', async () => {
  await withTempDir(async (dir) => {
    const result = await runWithEnv(['certification', 'X'], { CONTENT_ROOT: dir });
    assert.equal(result.code, 0, result.stderr);
    const written = await readFile(join(dir, 'certifications', 'x.md'), 'utf8');
    assertFrontmatterHas(written, 'name');
    assertFrontmatterHas(written, 'order');
  });
});
```

- [ ] **Step 2: Run the full suite**

Run: `node --test scripts/new-entry.test.mjs`
Expected: all 18 tests passing. If any schema-presence test fails, the matching template in Task 4 is missing a field — fix the template, do not weaken the assertion.

- [ ] **Step 3: Commit**

```bash
git add scripts/new-entry.test.mjs
git commit -m "test(scaffold): schema-presence tests per collection (drift catch)"
```

---

## Task 7: Wire up npm scripts

**Files:**
- Modify: `package.json` (add 5 `new:*` scripts + `test`)

- [ ] **Step 1: Add the scripts to `package.json`**

Edit the `scripts` block in `package.json` to add (preserve existing entries):

```jsonc
"scripts": {
  "dev": "astro dev",
  "start": "astro dev",
  "build": "astro build",
  "preview": "astro preview",
  "astro": "astro",
  "new:project": "node scripts/new-entry.mjs project",
  "new:experience": "node scripts/new-entry.mjs experience",
  "new:education": "node scripts/new-entry.mjs education",
  "new:publication": "node scripts/new-entry.mjs publication",
  "new:certification": "node scripts/new-entry.mjs certification",
  "test": "node --test scripts/"
},
```

- [ ] **Step 2: Verify `npm test` runs the suite**

Run: `npm test`
Expected: 18 passing, exit code 0.

- [ ] **Step 3: Smoke-test one script against the real repo**

Run: `npm run new:education "Smoke Test Entry"`
Expected: writes `src/content/education/smoke-test-entry.md` with `order: 4` (existing files have orders 1, 2, 2 — Task 6 verified `nextOrder` picks max+1).

- [ ] **Step 4: Delete the smoke-test file**

```bash
rm src/content/education/smoke-test-entry.md
```

- [ ] **Step 5: Commit**

```bash
git add package.json
git commit -m "feat(scaffold): wire new:* and test npm scripts"
```

---

## Task 8: End-to-end build verification

**Files:** none modified — verification only.

This task confirms generated files don't break `astro build` (the original deploy failure mode). It generates one file of each type into the real `src/content/`, runs the build, then reverts.

- [ ] **Step 1: Generate one entry per collection**

```bash
npm run new:project "ZZ Build Check Project"
npm run new:experience "ZZ Build Check Role"
npm run new:education "ZZ Build Check Degree"
npm run new:publication "ZZ Build Check Pub"
npm run new:certification "ZZ Build Check Cert"
```

- [ ] **Step 2: Run the production build**

Run: `npm run build`
Expected: completes successfully, exit code 0. No "Cannot read properties of undefined" errors. (The build will issue duplicate-id warnings for the duplicate education slugs from existing files — those are pre-existing and unrelated.)

- [ ] **Step 3: Revert the generated files**

```bash
rm src/content/projects/zz-build-check-project.md \
   src/content/experience/zz-build-check-role.md \
   src/content/education/zz-build-check-degree.md \
   src/content/publications/zz-build-check-pub.md \
   src/content/certifications/zz-build-check-cert.md
git status   # confirm clean working tree
```

Expected: `git status` shows nothing to commit (the files were never `git add`ed).

- [ ] **Step 4: Final full test run**

Run: `npm test`
Expected: 18 passing.

- [ ] **Step 5: No commit (verification-only task)**

This task makes no persistent changes. Move on to documentation.

---

## Task 9: Document the scaffolder in the README

**Files:**
- Modify: `README.md` (add a section on adding content)

- [ ] **Step 1: Read the current README**

Run: `cat README.md` (or use the Read tool)
Note its structure so the new section fits the existing heading hierarchy.

- [ ] **Step 2: Add a "Adding Content" section**

Insert after the section about project structure / customization, a section like:

````markdown
## Adding Content

Use the scaffolding scripts to create new entries with the correct frontmatter and structure — no need to copy-paste existing files.

```bash
npm run new:project "Project Name"
npm run new:experience "Position Title"
npm run new:education "Degree Name"
npm run new:publication "Publication Title"
npm run new:certification "Certification Name"
```

Each command:

- Creates a new `.md` file in the matching `src/content/<collection>/` directory
- Auto-assigns the next available `order` value
- Refuses to overwrite an existing file (slug collision)
- Fills frontmatter and body with greppable `TODO:` placeholders

After running a command, open the new file, replace the `TODO:` placeholders with real content, and commit. Search for remaining placeholders with:

```bash
grep -rn "TODO:" src/content
```

> **Schema changes:** the templates are hand-mirrored from `src/content.config.ts`. If you add a required field to a schema, update both the matching template in `scripts/new-entry.mjs` and the corresponding assertion in `scripts/new-entry.test.mjs`.

Run `npm test` to verify the scaffolder itself.
````

(Adjust heading depth — `##` vs `###` — to match the README's existing structure.)

- [ ] **Step 3: Commit**

```bash
git add README.md
git commit -m "docs: document the content scaffolding scripts in README"
```

---

## Self-Review

**Spec coverage:**
- ✅ 5 collections scaffolded — Tasks 4, 6, 7
- ✅ Auto-incrementing `order` — Tasks 3, 5
- ✅ Refuse-to-overwrite on slug collision — Task 5
- ✅ `TODO:` placeholders, per-collection body styles — Task 4
- ✅ Zero dependencies (only Node built-ins used) — all tasks
- ✅ `node:test` suite with unit, error-path, and schema-presence tests — Tasks 1, 2, 3, 5, 6
- ✅ `npm test` wired — Task 7
- ✅ Build doesn't break on generated files — Task 8
- ✅ Schema-drift contract documented in code comments (Task 4) and README (Task 9)
- ⏭ CI test job — explicitly out of scope for v1 per spec ("Recommended Follow-ups")

**Type/name consistency:**
- `slugify(name) -> string` — used identically in Task 2 (def) and Task 5 (call). ✓
- `nextOrder(dirAbsPath) -> Promise<number>` — used identically in Task 3 (def) and Task 5 (call). ✓
- Template signature `({ name, slug, order })` — used in Task 4 (defs) and Task 5 (`cfg.template({ name, slug, order })`). ✓
- `COLLECTIONS[type].dir` and `.template` — referenced consistently in Tasks 1, 4, 5. ✓
- `CONTENT_ROOT` env var — introduced in Task 5 tests and read in `main()` Task 5. ✓
- `runWithEnv(args, env)` helper — defined and used in Task 5; reused in Task 6. ✓

**Placeholder scan:** No "TBD", "implement later", "add error handling" without specifics. Each step contains real code or exact commands. ✓

**One ambiguity fixed during review:** Task 5's `relPath` printout reads `src/content/...` even when `CONTENT_ROOT` is redirected in tests; the spec note clarifies this is informational only and tests assert on substrings, so it does not affect correctness.

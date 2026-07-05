# Content Scaffolder — Design

**Date:** 2026-07-05
**Status:** Approved (pending user spec review)
**Goal:** Eliminate copy-paste errors when adding new content collection entries by providing one-command scaffolding for all 5 collections.

## Background & Motivation

The portfolio has 5 Astro content collections (`projects`, `experience`, `education`, `publications`, `certifications`), each with a distinct frontmatter schema and body style. Adding a new entry today means copying an existing `.md` file as a template — which is error-prone:

- The wrong file gets copied, producing schema-invalid frontmatter.
- Required fields get dropped, failing `astro build` in CI (not at author time).
- The `order` field must be hand-numbered; renumbering is forgotten.
- Body structure varies (projects have 6 sections, education has none) and copy-paste leaks the wrong shape.

A recent deploy failure (`Cannot read properties of undefined (reading 'trim')`, run `28725521146`) traced back to bodyless education entries — exactly the kind of structural mistake scaffolding prevents.

## Scope

**In scope:**
- A single Node.js scaffolder script covering all 5 collections.
- Five `npm run new:*` commands.
- Auto-incrementing `order` field.
- Refuse-to-overwrite protection on slug collisions.
- Unit + schema-presence tests via `node:test`.

**Out of scope (v1):**
- Interactive wizard mode (can be layered on later; current design does not block it).
- Reading schemas dynamically from `content.config.ts` (hand-mirrored constant instead — see Architecture).
- CI integration of `npm test` (noted as a recommended follow-up, not required for v1).

## CLI Surface

Five npm scripts delegating to one script:

```jsonc
"new:project":        "node scripts/new-entry.mjs project",
"new:experience":     "node scripts/new-entry.mjs experience",
"new:education":      "node scripts/new-entry.mjs education",
"new:publication":    "node scripts/new-entry.mjs publication",
"new:certification":  "node scripts/new-entry.mjs certification"
```

**Usage:**
```bash
npm run new:project "Customer Churn Prediction"
npm run new:experience "ML Engineer"
npm run new:education -- "M.Sc. Computer Science"   # title with spaces
```

## Per-Run Flow

1. Validate a `<type>` argument is present and is one of the 5 known types. Unknown → list valid types, exit 1.
2. Read the name from the remaining args (`process.argv.slice(3).join(' ')`). Empty → print usage with examples, exit 1.
3. Slugify the name. If slug is empty (e.g. all-symbol input) → error, exit 1.
4. Compute target path: `src/content/<collection.dir>/<slug>.md`. If it exists → **refuse to overwrite**, exit 1.
5. Compute `nextOrder` by scanning `*.md` files in the collection dir for `^\s*order:\s*(\d+)`; return `max + 1`, defaulting to `1` for an empty dir. Unparseable files are skipped.
6. Render the type-specific template, substituting the name and order.
7. Write the file.
8. Print the path and a hint: *"Edit it, then `git add` it."*

## Templates

Each template mirrors the schema in `src/content.config.ts` and the body style of existing files. Placeholders are greppable `TODO:` prefixes so they're visible in-editor and findable via `grep -rn "TODO:" src/content`.

### `project` (rich body, 6 sections)

```yaml
---
title: "<Name>"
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
order: <N>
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
```

### `experience` (bullet-list body)

```yaml
---
position: "<Name>"
company: "TODO: Company"
location: "TODO: Location"
startDate: "TODO: 2025-06"
endDate: "TODO: 2025-08"
isCurrent: false
type: "experience"
order: <N>
---

- TODO: achievement with quantified impact
- TODO: achievement
```

### `education` (empty body)

```yaml
---
degree: "<Name>"
institution: "TODO: Institution"
location: "TODO: Location"
startDate: "TODO: 2021"
endDate: "TODO: 2023"
isCurrent: false
order: <N>
---

```

### `publication` (empty body, description in frontmatter)

```yaml
---
title: "<Name>"
venue: "TODO: e.g. Kaggle / arXiv / Conference"
pubType: "other"      # paper | kaggle | blog | competition | other
date: "TODO: 2026-03"
url: ""
description: "TODO: one-sentence description."
order: <N>
---

```

### `certification` (empty body, description in frontmatter)

```yaml
---
name: "<Name>"
issuer: "TODO: Issuer"
date: "TODO: 2026-03"
credentialUrl: ""
credentialId: ""
description: "TODO: one-sentence description."
order: <N>
---

```

> **Empty bodies are safe.** The deploy-failing `.trim()` bug in `Timeline.astro` is already fixed (guards with `(e.body ?? '').trim()`). The scaffolder produces well-formed files; empty bodies no longer break the build.

## Architecture: `scripts/new-entry.mjs`

Single file, ~150 lines, zero dependencies (Node 20+ built-ins only).

```js
import { writeFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

// 1. COLLECTIONS — single source of truth for the scaffolder.
//    HAND-MIRRORED from src/content.config.ts; if you change a schema there,
//    update the matching template AND the test's required-fields list.
const COLLECTIONS = {
  project:       { dir: 'projects',       titleField: 'title',    template: projectTpl },
  experience:    { dir: 'experience',     titleField: 'position', template: experienceTpl },
  education:     { dir: 'education',      titleField: 'degree',   template: educationTpl },
  publication:   { dir: 'publications',   titleField: 'title',    template: publicationTpl },
  certification: { dir: 'certifications', titleField: 'name',     template: certificationTpl },
};

// 2. Pure helpers (exported for testing)
export function slugify(name) { /* lowercase, strip punctuation, collapse separators */ }
export async function nextOrder(dirAbsPath) { /* scan *.md for order:N, return max+1 or 1 */ }

// 3. Templates are pure functions: ({ name, slug, order }) => string
function projectTpl({ name, order })       { return `---\ntitle: ${quote(name)}\n...`; }
function experienceTpl({ name, order })    { /* ... */ }
function educationTpl({ name, order })     { /* ... */ }
function publicationTpl({ name, order })   { /* ... */ }
function certificationTpl({ name, order }) { /* ... */ }

// 4. main() — argv parsing, validation, file write, console output
async function main() { /* see Per-Run Flow */ }
main();
```

**Design decisions:**

- **Hand-mirrored `COLLECTIONS` constant, not dynamic schema parsing.** Reading TypeScript schemas at runtime would need a TS parser — brittle and overkill. The constant is the obvious place to update when a schema changes, and a comment at the top points back to `src/content.config.ts` as the source of truth. The test suite's schema-presence tests make the coupling visible and verifiable.
- **Pure functions exported.** `slugify`, `nextOrder`, and templates are exported so tests can import them directly without spawning a subprocess. `main()` is the only side-effectful entrypoint.
- **`order` parsing is resilient.** A malformed file (no `order:` line, or non-numeric value) is skipped, not fatal. The regex `^\s*order:\s*(\d+)` is line-anchored.
- **Slugify rules:** lowercase; remove punctuation except hyphens; collapse spaces/underscores/hyphens to a single hyphen; trim leading/trailing hyphens; empty result → throw.

## Error Handling

| Condition | Behavior |
|---|---|
| No name passed | Print usage with examples, exit 1 |
| Unknown type | List valid types, exit 1 |
| Slug collision (file exists) | Refuse to overwrite, print the existing path, exit 1 |
| Slug empty after slugify | Error "could not derive a slug from '<input>'", exit 1 |
| Collection dir does not exist | Treat as empty → `order: 1` (new collection bootstrap) |

The script **never silently overwrites** an existing file.

## Testing

**Runner:** Node's built-in `node:test` (zero dependencies).
**Script:** `"test": "node --test scripts/"`.

**File: `scripts/new-entry.test.mjs`** (~80-100 lines), three groups:

### Group 1 — Pure functions
- `slugify`:
  - `"M.Sc. Computer Science"` → `msc-computer-science`
  - `"C++ / Systems"` → `c-systems`
  - `"  spaced  out  "` → `spaced-out`
  - leading/trailing hyphens trimmed
  - all-symbol input (`"!!!"`) → throws
- `nextOrder` against a temp dir:
  - empty dir → `1`
  - files with `order: 1`, `order: 2` → `3`
  - file with unparseable order → skipped, not fatal
  - file with no `order:` field → skipped

### Group 2 — Error paths (integration, against temp dirs)
- No name → non-zero exit, usage printed
- Unknown type → non-zero exit, valid types listed
- Slug already exists → non-zero exit, file untouched

### Group 3 — Schema presence per collection (the drift catch)
For each of the 5 collections, run the scaffolder against a temp dir, extract the frontmatter block (text between the `---` fences), and assert each required field's key is present by regex on `^<field>:` lines. No YAML parser dependency — we only assert key *presence*, not value parsing, which a one-line regex per field covers:

| Collection | Required fields asserted present |
|---|---|
| `project` | `title` (others have defaults) |
| `experience` | `position`, `startDate` |
| `education` | `degree`, `startDate` |
| `publication` | `title` |
| `certification` | `name` |

> **Schema-drift contract.** These tests assert the template's current contract, not the live schema. If a required field is added to `content.config.ts`, the developer must update both the template and the corresponding test's required-fields list. This coupling is intentional and documented in code comments — it keeps schema changes a conscious two-step rather than a silent break.

**Hermeticity:** all filesystem tests use `mkdtemp` from `node:os`/`node:fs/promises` and clean up with `rm -r` in a `try/finally`. Real `src/content/` is never touched.

## Files Added / Changed

| File | Change |
|---|---|
| `scripts/new-entry.mjs` | **New** — scaffolder (~150 lines) |
| `scripts/new-entry.test.mjs` | **New** — test suite (~80-100 lines) |
| `package.json` | Add `new:project`, `new:experience`, `new:education`, `new:publication`, `new:certification`, and `test` scripts |
| `docs/superpowers/specs/2026-07-05-content-scaffolder-design.md` | This design doc |

**No source/content changes.** No runtime dependencies added. No CI changes required for v1. Existing `.md` files untouched.

## Recommended Follow-ups (not in v1)

- Add a `test` job to `.github/workflows/deploy.yml` running `npm test` before `npm run build`, so a bad scaffold can't ship.
- Consider an interactive `--interactive` flag that prompts for each field (does not conflict with the placeholder design — it would pre-fill the same template).

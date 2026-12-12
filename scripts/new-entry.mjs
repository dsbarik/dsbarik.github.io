#!/usr/bin/env node
// Content collection scaffolder.
// Usage: npm run new:<type> "<Name>"
// Types: project, experience, education, publication, certification.
//
// COLLECTIONS below is hand-mirrored from src/content.config.ts.
// If you change a schema there, update the matching template AND the
// schema-presence test's required-fields list in new-entry.test.mjs.
import { writeFile, readdir, readFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const isMain = process.argv[1] === fileURLToPath(import.meta.url);

export const VALID_TYPES = [
  'project',
  'experience',
  'education',
  'publication',
  'certification',
];

// Placeholder until Task 2; main() references it indirectly.
// Lowercase, strip punctuation (keep hyphens/spaces/underscores),
// collapse separators to a single hyphen, trim. Throws if the result is empty.
export function slugify(name) {
  const cleaned = name
    .toLowerCase()
    .replace(/[^a-z0-9\s_-]+/g, '') // remove punctuation
    .replace(/[\s_]+/g, '-') // spaces/underscores -> hyphen
    .replace(/-+/g, '-') // collapse repeats
    .replace(/^-+|-+$/g, ''); // trim edges
  if (!cleaned) {
    throw new Error(`Could not derive a slug from "${name}"`);
  }
  return cleaned;
}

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
    let content;
    try {
      content = await readFile(join(dirAbsPath, f), 'utf8');
    } catch {
      continue; // unreadable file -> skip
    }
    const match = content.match(/^\s*order:\s*(\d+)/m);
    if (match) {
      const n = Number(match[1]);
      if (Number.isInteger(n) && n > max) max = n;
    }
  }
  return max + 1;
}

// --- Template helpers ---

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
steps: ["TODO: step", "TODO: step"]
featuredImage: ""
githubUrl: ""
liveUrl: ""
isPublished: true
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

TODO: - **metric**[^metric] description

## Technical Details

TODO: implementation notes.

## Key Learnings

TODO: takeaways.

[^metric]: TODO: how it was measured.
`;
}

function experienceTpl({ name, order }) {
  return `---
position: ${quote(name)}
company: "TODO: Company"
shortDescription: "TODO: one-sentence summary"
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

export const COLLECTIONS = {
  project: { dir: 'projects', titleField: 'title', template: projectTpl },
  experience: { dir: 'experience', titleField: 'position', template: experienceTpl },
  education: { dir: 'education', titleField: 'degree', template: educationTpl },
  publication: { dir: 'publications', titleField: 'title', template: publicationTpl },
  certification: { dir: 'certifications', titleField: 'name', template: certificationTpl },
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
  await mkdir(collectionDir, { recursive: true });
  await writeFile(targetPath, content, 'utf8');

  const relPath = join('src', 'content', cfg.dir, `${slug}.md`);
  process.stdout.write(`Created ${relPath}\n`);
  process.stdout.write(`Edit it, then \`git add\` it.\n`);
}

// Only run when invoked directly, not when imported by tests.
if (isMain) {
  main();
}

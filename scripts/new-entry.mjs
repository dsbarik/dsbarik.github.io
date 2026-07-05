#!/usr/bin/env node
// Content collection scaffolder.
// Usage: npm run new:<type> "<Name>"
// Types: project, experience, education, publication, certification.
//
// COLLECTIONS below is hand-mirrored from src/content.config.ts.
// If you change a schema there, update the matching template AND the
// schema-presence test's required-fields list in new-entry.test.mjs.
import { writeFile, readdir, readFile } from 'node:fs/promises';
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

// Only run when invoked directly, not when imported by tests.
if (isMain) {
  main();
}

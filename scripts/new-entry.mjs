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

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev              # dev server, http://localhost:4321/
npm run build             # build to dist/
npm run preview           # preview built site
npm test                  # node --test scripts/**/*.test.mjs (scaffolder and helper tests)
npm run new:project "Name"        # scaffold new content entry (also: experience, education, publication, certification)
```

Single test file: `node --test scripts/new-entry.test.mjs`

## Architecture

Astro static site, deployed to GitHub Pages via `.github/workflows/deploy.yml` on push to `main`. No server-side code; everything is build-time.

**Content model — two kinds:**
- `src/data/siteConfig.json` — single file for all personal info: profile, bio, social links, skill categories, section show/hide toggles. Read directly, or via `src/data/profile.ts`.
- `src/content/<collection>/*.md` — one markdown file per item across five collections (`projects`, `experience`, `education`, `publications`, `certifications`), schema-validated by `src/content.config.ts` (Zod, all fields `.optional()` except a few required ones per collection).

**Scaffolder coupling:** `scripts/new-entry.mjs` templates are hand-mirrored from `src/content.config.ts` — not generated. Any schema change requires updating both the template in `new-entry.mjs` and the required-fields assertions in `scripts/new-entry.test.mjs`, then `npm test`. The scaffolder assigns `order` by scanning existing files in the target collection dir (max + 1) and refuses to overwrite on slug collision.

**Pages:** `src/pages/index.astro` is the Pipeline homepage: it calls `loadEntries()` (`src/utils/entries.ts`) once and passes filtered lists to the sections in `src/components/home/`. `src/pages/projects/[...slug].astro` and `src/pages/experience/[...slug].astro` render each project and job through `src/layouts/Review.astro`. `/projects` redirects to the homepage's project section.

**Highlights and notes:** in project and job files, bold text directly before a footnote mark (`**0.87**[^dice]`) is a highlight and the footnote is its note. A footnote name starting with `limit` is a known limit: it shows in amber, and its entry waits for approval in the homepage flow. `src/utils/notes.ts` reads these for the homepage and the "For agents" JSON; `Review.astro` places them on the page.

**Homepage flow:** `src/utils/flow.ts` holds the tested position and state logic; the script in `src/components/home/Flow.astro` draws it. Without JavaScript, or with reduced motion, the same list stands still.

**Order:** current jobs show under "Work now"; past jobs and all degrees show under "Before this", latest end date first (`newestFirst` in `src/utils/dates.ts`).

**Assets:** always reference images/paths through `src/utils/asset.ts`'s BASE_URL helper. Astro does not apply `base` to raw strings from data files or markdown frontmatter, so the helper is what keeps those paths correct if the site ever moves off the root domain.

**Deployment:** the site is the GitHub user site — repo `dsbarik/dsbarik.github.io`, served at `https://dsbarik.github.io/` from the root (no `base` in `astro.config.mjs`).

**Look:** no theme switch. `src/styles/site.css` sets two looks by `<body>` class: `.pipeline` (dark homepage) and `.review` (light project and job pages). Everything else is scoped CSS in the components. No Tailwind.

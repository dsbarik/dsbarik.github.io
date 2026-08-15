# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev              # dev server, http://localhost:4321/
npm run build             # build to dist/
npm run preview           # preview built site
npm test                  # node --test scripts/**/*.test.mjs (scaffolder tests)
npm run new:project "Name"        # scaffold new content entry (also: experience, education, publication, certification)
```

Single test file: `node --test scripts/new-entry.test.mjs`

## Architecture

Astro static site, deployed to GitHub Pages via `.github/workflows/deploy.yml` on push to `main`. No server-side code; everything is build-time.

**Content model — two kinds:**
- `src/data/siteConfig.json` — single file for all personal info: profile, bio, social links, skill categories, section show/hide toggles. Read via `src/data/profile.ts` / `src/data/skills.ts`.
- `src/content/<collection>/*.md` — one markdown file per item across five collections (`projects`, `experience`, `education`, `publications`, `certifications`), schema-validated by `src/content.config.ts` (Zod, all fields `.optional()` except a few required ones per collection).

**Scaffolder coupling:** `scripts/new-entry.mjs` templates are hand-mirrored from `src/content.config.ts` — not generated. Any schema change requires updating both the template in `new-entry.mjs` and the required-fields assertions in `scripts/new-entry.test.mjs`, then `npm test`. The scaffolder assigns `order` by scanning existing files in the target collection dir (max + 1) and refuses to overwrite on slug collision.

**Pages:** `src/pages/index.astro` composes all homepage sections by importing components in order (reordering sections = reordering imports there). `src/pages/projects/[...slug].astro` renders individual case-study pages from the `projects` collection.

**Timeline:** `experience` and `education` entries are merged and sorted together chronologically (see `Timeline.astro` / `TimelineItem.astro`) — ordering is by end date, with ongoing (`isCurrent`) entries pinned to top.

**Assets:** always reference images/paths through `src/utils/asset.ts`'s BASE_URL helper. Astro does not apply `base` to raw strings from data files or markdown frontmatter, so the helper is what keeps those paths correct if the site ever moves off the root domain.

**Deployment:** the site is the GitHub user site — repo `dsbarik/dsbarik.github.io`, served at `https://dsbarik.github.io/` from the root (no `base` in `astro.config.mjs`).

**Theme:** CSS variables in `src/styles/global.css` (`:root` and `.dark`) drive dark/light theme; toggled by `ThemeToggle.astro`, persisted in localStorage.

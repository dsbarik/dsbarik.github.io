# AI/ML Engineer & Data Scientist Portfolio

A modern portfolio website built with **Astro**, **Tailwind CSS**, and **TypeScript** — deployed free on GitHub Pages.

**Live site:** [dsbarik.github.io/portfolio](https://dsbarik.github.io/portfolio/)

## ✨ Features

- 🌙 **Dark / Light theme** — auto-detects browser preference, manual toggle, persisted in localStorage
- 📂 **Case study project pages** — every project gets a full detail page (Overview → Problem → Approach → Results → Learnings)
- 📅 **Alternating timeline** — Experience and Education merged chronologically in a left-right layout
- 🏷️ **Categorized skills** — Programming, ML/DL, Data Science, Tools, Cloud, Databases
- 📝 **Publications & Certifications** — papers, Kaggle competitions, courses
- 📱 **Fully responsive** — mobile hamburger menu, adaptive layouts
- 🎨 **Scroll-reveal animations** — elements fade in as you scroll
- 🃏 **Centered card grids** — partial rows center horizontally; cards stretch to equal heights
- 🚀 **Zero cost hosting** — static site on GitHub Pages, auto-deploys on push
- ⚙️ **One-file config** — all personal info (profile, skills, socials, section toggles) lives in `siteConfig.json`

## 🚀 Local Development

```bash
# Install dependencies
npm install

# Start dev server (live reload at http://localhost:4321/portfolio/)
npm run dev

# Build static site to dist/
npm run build

# Preview the built site
npm run preview

# Run the scaffolder + content tests
npm test
```

## 📁 Project Structure

```
Portfolio/
├── .github/workflows/deploy.yml  # GitHub Actions → GitHub Pages
├── astro.config.mjs               # Astro config (base path, Tailwind)
├── package.json
├── tsconfig.json
├── scripts/
│   ├── new-entry.mjs             # Content scaffolder (run via npm run new:*)
│   └── new-entry.test.mjs        # Scaffolder tests (run via npm test)
├── public/
│   ├── favicon.svg
│   ├── resume.pdf                 # Your downloadable resume
│   └── images/
│       ├── profile.svg            # Your profile photo
│       └── projects/             # Project screenshots
├── src/
│   ├── content/                   # All editable content (Markdown files)
│   │   ├── projects/              # Each .md = one case study
│   │   ├── publications/
│   │   ├── certifications/
│   │   ├── experience/
│   │   └── education/
│   ├── data/
│   │   └── siteConfig.json        # ⭐ ALL personal info (profile, skills, socials, section toggles)
│   ├── layouts/
│   │   └── Layout.astro
│   ├── components/                # All UI components
│   ├── pages/
│   │   ├── index.astro            # Homepage (all sections)
│   │   └── projects/
│   │       └── [...slug].astro     # Case study detail page
│   ├── styles/
│   │   └── global.css             # Tailwind + theme variables + animations
│   └── utils/
│       └── asset.ts               # Helper for BASE_URL prefixing
└── TODO.md                        # Remaining tasks & dev notes
```

## ✏️ Editing Content

There are **two kinds** of content:

| Type | Where | Examples |
|------|-------|----------|
| **Personal info & settings** | `src/data/siteConfig.json` (one file) | Name, title, bio, email, social links, skills, section toggles |
| **Listed content** | `src/content/**/*.md` (one file per item) | Projects, experience, education, publications, certifications |

### Option 1: Edit on GitHub (recommended)

1. Go to [github.com/dsbarik/portfolio](https://github.com/dsbarik/portfolio)
2. Navigate to the file you want to edit (e.g. `src/content/projects/`)
3. Click the **pencil icon** ✏️ on any `.md` file
4. Edit, add a commit message, and click **Commit changes**
5. GitHub Actions will automatically rebuild and deploy in ~1 minute

### Option 2: Edit locally

```bash
# Edit any file in src/content/
code src/content/projects/my-project.md

# Rebuild & preview
npm run build && npm run preview
```

### Adding Content (Projects, Experience, Education, etc.)

Use the scaffolding scripts to create new entries with the correct frontmatter and body structure — no need to copy-paste existing files.

```bash
npm run new:project "Project Name"
npm run new:experience "Position Title"
npm run new:education "Degree Name"
npm run new:publication "Publication Title"
npm run new:certification "Certification Name"
```

Each command:

- Creates a new `.md` file in the matching `src/content/<collection>/` directory
- Auto-assigns the next available `order` value (scans existing files)
- Refuses to overwrite an existing file on slug collision (no silent clobbering)
- Fills frontmatter and body with greppable `TODO:` placeholders for every field

After running a command, open the new file, replace the `TODO:` placeholders with real content, then commit. Search for any remaining placeholders with:

```bash
grep -rn "TODO:" src/content
```

> **Schema changes:** the templates in `scripts/new-entry.mjs` are hand-mirrored from `src/content.config.ts`. If you add a required field to a schema, update the matching template **and** the corresponding assertion in `scripts/new-entry.test.mjs`, then run `npm test` to verify.

If you prefer editing on GitHub instead, the file structure follows the same frontmatter shape — copy an existing entry in the relevant `src/content/<collection>/` folder as a starting point.

### Updating Profile & Skills

Edit **ONE file** — `src/data/siteConfig.json`:

| What to change | Where in `siteConfig.json` |
|---|---|
| Name, title, bio, about, email, location | `profile.*` |
| Social link URLs | `profile.social.*` |
| Show/hide social links | `socialLinks.*` (true/false) |
| Skills categories & items | `skillCategories` array |
| Show/hide site sections | `sections.*` (true/false) |

### Adding Images

1. Place images in `public/images/projects/` (for project screenshots)
2. Place your profile photo at `public/images/profile.svg` (or `.jpg`/`.png`)
3. Place your resume at `public/resume.pdf`
4. Reference them in your content as `/images/projects/my-image.png`

## 🛠 Customization

| What to change | Where |
|----------------|-------|
| Colors / theme | CSS variables in `src/styles/global.css` (`:root` and `.dark`) |
| Font | Change the Google Fonts link in `src/layouts/Layout.astro` and `$font-sans` in `global.css` |
| Site sections order | Reorder the component imports in `src/pages/index.astro` |
| Deployment URL | `site` and `base` in `astro.config.mjs` |

## 🔄 Deployment

Pushing to `main` triggers GitHub Actions automatically:

```
Push → GitHub Actions (npm ci + npm run build) → Deploy dist/ to GitHub Pages
```

Site appears at: https://dsbarik.github.io/portfolio/

## 📋 Tech Stack

- [Astro](https://astro.build) — Static site generator
- [Tailwind CSS v4](https://tailwindcss.com) — Utility-first CSS
- [TypeScript](https://typescriptlang.org) — Type safety
- [Font Awesome](https://fontawesome.com) — Icons
- [GitHub Actions](https://docs.github.com/en/actions) — CI/CD

## License

MIT License

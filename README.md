# Portfolio

A portfolio website built with **Astro** and **TypeScript**, deployed free on GitHub Pages.

**Live site:** [dsbarik.github.io](https://dsbarik.github.io/)

## ✨ Features

- **Pipeline homepage:** every project, job and degree is a sheet flowing past an agent. Entries with a known limit wait for the visitor to approve them.
- **Review pages:** every project and job gets a page where key claims are highlighted, each with a note saying how it was measured.
- **For people / For agents:** each Review page can also be read as JSON.
- **Built from files:** both come from the markdown files in `src/content`. Add a file and it appears.
- **One-file config:** personal info, skills, socials and section switches live in `siteConfig.json`.

## 🚀 Local Development

```bash
# Install dependencies
npm install

# Start dev server (live reload at http://localhost:4321/)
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
├── astro.config.mjs               # Astro config (site URL, redirects)
├── package.json
├── tsconfig.json
├── scripts/
│   ├── new-entry.mjs             # Content scaffolder (run via npm run new:*)
│   └── *.test.mjs                # Tests (run via npm test)
├── public/
│   ├── favicon.svg
│   ├── resume.pdf                 # Your downloadable resume
│   └── images/
│       └── projects/             # Project screenshots
└── src/
    ├── content/                   # All editable content (Markdown files)
    │   ├── projects/              # Each .md = one case study
    │   ├── publications/
    │   ├── certifications/
    │   ├── experience/
    │   └── education/
    ├── data/
    │   └── siteConfig.json        # ⭐ ALL personal info (profile, skills, socials, section toggles)
    ├── layouts/
    │   ├── Site.astro             # Page shell, fonts
    │   └── Review.astro           # Project and job pages
    ├── components/
    │   ├── SiteNav.astro
    │   └── home/                  # Homepage sections
    ├── pages/
    │   ├── index.astro            # Homepage
    │   ├── projects/[...slug].astro
    │   └── experience/[...slug].astro
    ├── styles/
    │   └── site.css               # Base styles, colours
    └── utils/
        ├── asset.ts               # Helper for BASE_URL prefixing
        ├── entries.ts             # Loads all content as one list
        ├── notes.ts               # Reads highlights and notes
        ├── dates.ts               # Date ranges, newest-first sorting
        └── flow.ts                # Where each homepage sheet is
```

## ✏️ Editing Content

There are **two kinds** of content:

| Type | Where | Examples |
|------|-------|----------|
| **Personal info & settings** | `src/data/siteConfig.json` (one file) | Name, title, bio, email, social links, skills, section toggles |
| **Listed content** | `src/content/**/*.md` (one file per item) | Projects, experience, education, publications, certifications |

### Option 1: Edit on GitHub (recommended)

1. Go to [github.com/dsbarik/dsbarik.github.io](https://github.com/dsbarik/dsbarik.github.io)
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

### Highlights and notes

In a project or job file, bold text directly before a footnote mark becomes a highlight, and the footnote becomes its note:

```md
It scores **0.87 against U-Net's 0.85**[^dice].

[^dice]: Dice score, same split.
```

Start the footnote's name with `limit` to mark a known limit. It turns amber, and the entry waits for approval on the homepage:

```md
**6 of 53 messages**[^limit-judge] still fail.

[^limit-judge]: 6 of 53 test messages still fail the judge's check.
```

Other bold text stays bold. A project's `steps` list draws the small pipeline beside it on the homepage.

### Updating Profile & Skills

Edit **ONE file** — `src/data/siteConfig.json`:

| What to change | Where in `siteConfig.json` |
|---|---|
| Name, title, bio, email, location | `profile.*` |
| Social link URLs | `profile.social.*` |
| Show/hide social links | `socialLinks.*` (true/false) |
| Skills categories & items | `skillCategories` array |
| Achievements | `achievements` array |
| Show/hide site sections | `sections.*` (true/false) |

### Adding Images

1. Place images in `public/images/projects/` (for project screenshots)
2. Place your resume at `public/resume.pdf`
3. Reference them in your content as `/images/projects/my-image.png`

## 🛠 Customization

| What to change | Where |
|----------------|-------|
| Colors | CSS variables in `src/styles/site.css` (`.pipeline` is the homepage, `.review` the project and job pages) |
| Font | Change the Google Fonts link in `src/layouts/Site.astro` and the `font` lines that use it |
| Site sections order | Reorder the components in `src/pages/index.astro` |
| Deployment URL | `site` in `astro.config.mjs` |

## 🔄 Deployment

Pushing to `main` triggers GitHub Actions automatically:

```
Push → GitHub Actions (npm ci + npm run build) → Deploy dist/ to GitHub Pages
```

Site appears at: https://dsbarik.github.io/

## 📋 Tech Stack

- [Astro](https://astro.build) — Static site generator
- [TypeScript](https://typescriptlang.org) — Type safety
- [GitHub Actions](https://docs.github.com/en/actions) — CI/CD

## License

MIT License

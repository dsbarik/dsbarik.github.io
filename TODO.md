# Portfolio TODO

## 🔴 Remaining Tasks (need your real info)

- [ ] Fix placeholder data in `src/content/education/bachelors.md` — replace `"Your University"` with actual institution name
- [ ] Update placeholder email in `src/data/siteConfig.json` (`dibya.barik@example.com` → real email)
- [ ] Add a real profile photo (`public/images/profile.svg` is a placeholder)
- [ ] Add project screenshots to `public/images/projects/` and reference them in each project's frontmatter `featuredImage`
- [ ] Upload your resume to `public/resume.pdf`

## 🟡 Nice-to-Have Improvements

- [ ] Add more projects, publications, certifications as `.md` files in `src/content/`
- [ ] Add a blog section
- [ ] Add Google Analytics / Plausible for visitor tracking
- [ ] Add a 404 page (`src/pages/404.astro`)
- [ ] Optimize images (WebP format, lazy loading)
- [ ] Add meta tags / Open Graph images for better social sharing

## ✅ Done

- [x] Astro 5 + Tailwind CSS 4 site setup
- [x] Dark / Light theme toggle with localStorage persistence
- [x] Content Collections for projects, publications, certifications, experience, education
- [x] Alternating timeline layout (Experience + Education merged, markdown renders correctly)
- [x] Case study detail pages (`/projects/[slug]`)
- [x] Responsive mobile hamburger menu
- [x] Scroll-reveal animations (IntersectionObserver)
- [x] `siteConfig.json` single-file config for sections & social links
- [x] GitHub Actions CI/CD → GitHub Pages
- [x] Consolidated all personal info (profile + skills) into `siteConfig.json`
- [x] Centered card grids with equal-height cards (projects, skills, certifications)
- [x] Custom "DS" favicon

---

## 📝 How to Edit Content

All personal information is in **ONE file**: `src/data/siteConfig.json`

| What to change | Where in siteConfig |
|---|---|
| Name, title, bio, about text | `profile.name`, `profile.title`, `profile.bio`, `profile.about` |
| Email, location | `profile.email`, `profile.location` |
| Social links | `profile.social.*` (URLs) + `socialLinks.*` (show/hide toggles) |
| Skills | `skillCategories` array |
| Section visibility | `sections.*` (true/false) |

For everything else, add/edit **Markdown files** in `src/content/`.

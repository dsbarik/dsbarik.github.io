# Portfolio TODO

## 🔴 Remaining Tasks

- [ ] Fix placeholder data in `src/content/education/bachelors.md` — replace `"Your University"` with actual institution name
- [ ] Update placeholder email in site config (`dibya.barik@example.com` → real email)
- [ ] Add profile photo (`public/images/profile.svg` is a placeholder)
- [ ] Add project screenshots to `public/images/projects/`
- [ ] Upload resume to `public/resume.pdf`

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
- [x] Alternating timeline layout (Experience + Education merged)
- [x] Case study detail pages (`/projects/[slug]`)
- [x] Responsive mobile hamburger menu
- [x] Scroll-reveal animations (IntersectionObserver)
- [x] `siteConfig.json` to toggle sections & social links
- [x] GitHub Actions CI/CD → GitHub Pages
- [x] Consolidated all personal info into single `siteConfig.json` for easy editing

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

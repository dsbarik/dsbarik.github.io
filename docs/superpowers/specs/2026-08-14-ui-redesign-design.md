# UI Redesign — Dark Terminal + Gradient Glow

## Context

Current site (Astro + Tailwind 4) uses a generic indigo/purple/pink gradient-blob,
glassmorphism look — the default "AI-startup-template" aesthetic. Explored via the
brainstorming visual companion; user picked a direction combining "dark terminal"
(monospace, engineering feel) with "refined gradient" (softer, more premium than
flat), landing on: dark background with a subtle static gradient glow and flat,
readable text (not gradient text). Goal is a visual refresh that reads as
purpose-built for an ML/LLM engineer, not a template. Content, information
architecture, and section order are unchanged — this is a reskin.

## Scope

Reskin only. No new sections, no reordering, no content changes. Every existing
Astro component (`Hero`, `About`, `Skills`, `ProjectGrid`/`ProjectCard`, `Timeline`/
`TimelineItem`, `Certifications`, `Contact`, `Navbar`, `Footer`, `ThemeToggle`) keeps
its current structure and props; only their visual styling changes.

**Dark mode becomes the primary/default design.** Light mode is kept (toggle stays
functional) but the light palette gets equivalent, less prominent treatment — this
redesign is optimized for dark.

## Design tokens (`src/styles/global.css`)

Replace the existing `--color-*` variables under `.dark` (and adjust `:root` light
equivalents) with:

- `--color-bg`: `#0a0e14` (near-black, was `#0f172a`)
- `--color-bg-secondary` / `--color-bg-card`: `#10151d` (slightly lifted, flat — no
  `backdrop-filter` blur; glassmorphism is dropped)
- `--color-border`: `rgba(120,120,120,0.25)` equivalent, e.g. `#1f2937`
- `--color-primary` (accent): `#4ade80` (green)
- `--color-secondary` (highlight): `#818cf8` (indigo)
- `--color-accent`: drop the pink (`#ec4899`) — two-color system only, not three
- `--color-text`: `#f1f5f9`, `--color-text-secondary`: `#d6e2f0`,
  `--color-text-muted`: `#8b98a5`
- `--color-glow-1` / `--color-glow-2`: new tokens for the two radial gradient glow
  colors (indigo + green, low opacity ~0.15-0.18), used on `body` or a hero-level
  wrapper via layered `radial-gradient(...)`, replacing `.animate-blob` /
  `.animation-delay-*` entirely (delete those keyframes and classes — no JS blob
  animation, the glow is a static background)
- Light mode: keep structurally parallel tokens (light bg, same two accent hues,
  no glow layers — glow is a dark-mode-only effect since it needs a dark canvas to
  read)

`.gradient-text` / `.gradient-text-2` utilities: remove usage from headings (flat
text per the confirmed direction) but the utility classes can stay unused/removed
— check call sites in components first and replace with flat `--color-text` /
`--color-primary` as needed.

## Typography

- Add Space Grotesk and JetBrains Mono to the Google Fonts `<link>` in
  `src/layouts/Layout.astro` (same pattern as the existing Inter import, alongside
  it — Inter stays for body copy).
- New `--font-display` (Space Grotesk) for `h1`/`h2`/hero name, section titles.
- New `--font-mono` (JetBrains Mono) for: nav-adjacent labels, section eyebrow/tag
  text, skill category icons' labels, timeline dates, button text where currently
  emphasized, code-styled bits in `.prose-custom code`.
- `--font-sans` (Inter) stays default body font — unchanged.
- Wire `--font-display` / `--font-mono` into the existing `@theme inline` block in
  `global.css` next to `--font-sans`.

## Components

- **Cards** (`.glass-card`, `ProjectCard`, `Certifications` cards, `Skills`
  category cards): flat `--color-bg-card` background, `1px solid --color-border`,
  no blur. Hover state: border color shifts toward `--color-primary` (green) or a
  small glow (`box-shadow` using `--color-glow-1`), replacing the current
  `.glow` box-shadow token's color.
- **Buttons**: primary CTA solid `--color-primary` fill with dark text (matches
  confirmed mockup contrast); secondary/outline buttons get `--color-primary`
  border + mono font.
- **Navbar**: keep current structure/behavior (transparent-on-top, solid on
  scroll, mobile hamburger); update `--color-navbar` to match new dark palette,
  no other structural change.
- **Timeline**: keep alternating layout; dates rendered in mono font, accent dot
  uses `--color-primary`.
- **Scroll-reveal** (`.reveal`/`.revealed`, `IntersectionObserver` in
  `Layout.astro`): unchanged — the fade-up-on-scroll effect stays, it's subtle and
  fits the new direction.

## Testing

No logic changes — this is CSS/markup styling plus a font `<link>` addition, so
`npm test` (scaffolder tests) is unaffected and doesn't need to be re-run for this
work. Verification is visual:

- `npm run dev`, walk every section in both dark and light mode
- Check contrast/readability of flat text over the new dark background and over
  the gradient glow areas specifically (glow must stay subtle enough not to hurt
  legibility)
- Confirm no leftover references to removed tokens/classes (`.animate-blob`,
  `.animation-delay-*`, unused `gradient-text` utilities) via a repo-wide grep
  before considering the change done
- Check the project case-study detail page (`src/pages/projects/[...slug].astro`)
  and `.prose-custom` markdown styling pick up the new mono/display fonts and dark
  palette consistently with the homepage

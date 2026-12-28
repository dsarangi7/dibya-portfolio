# AGENTS.md

The primary instruction file for any agent working on this repository. Read it fully before changing anything. Last brought up to date: 2026-12-01.

## 1. What this is

Dibya Jyoti Sarangi's personal engineering portfolio: a recruiter- and client-facing site presenting Dibya as a **Mid-Level Battery Data Analytics Engineer** (marine lithium-ion battery systems, battery analytics, engineering AI) with a physics, applied-optics and biomedical-photonics research background. It also sells two bookable sessions (consulting and mentoring) on `/book`.

Live sites:

- Primary (share this one): https://dibyajyotisarangi.com, served by Cloudflare. It can lag behind `main` (section 5).
- Vercel: https://dibya-portfolio-jet.vercel.app, deployed from `main`
- GitHub Pages (static export): https://dsarangi7.github.io/dibya-portfolio/, deployed from `main`

## 2. Hard rules

These come first and are not negotiable.

1. **Confidentiality.** Dibya works at AYK Energy. Never expose confidential company data, proprietary AYK source code, internal documents, customer names, vessel names, project codes, server names/IPs, internal file paths, credentials, raw data, or exact internal metrics. Use sanitized summaries and synthetic visuals only. Run the `confidentiality-check` skill before publishing, deploying, committing, or exposing anything AYK-related. Full rules: `docs/references/SECURITY_RULES.md`.
2. **Never publish:**
   - the ICFO certificate images, or any passport, NIE or signatory ID numbers;
   - SOH calculation constants (for example the temperature-correction factors) or any real cell data;
   - customer or project codes such as `AYKP…`, `YAMPU`, `P1682`, `magnus`, `CSL`.
3. **Approved exceptions.** AYK has approved public links to Dibya's **WireFlow** (https://dsarangi7.github.io/WireFlow/) and **Wirelens** (https://dsarangi7.github.io/Wirelens/) sites, which are linked from `/book`. That approval covers those links only, not new AYK detail.
4. **No copied artwork.** Reference images or videos Dibya shares (from Pinterest and similar) are inspiration only. Build original versions in code; never embed someone else's render, video or illustration.
5. **No fabricated facts.** Career facts come from `docs/references` (see section 9). Ask before stating anything new about Dibya.
6. **Changelog and tasks.** After every meaningful change, add an entry at the top of `CHANGELOG.md` and update `TASKS.md`.
7. **Commits and pushes** happen only when Dibya asks. The weekly news run is the one standing exception: it follows `docs/NEWS_WEEKLY.md`, edits only `app/lib/news.json`, and needs no changelog entry.

## 3. Stack and commands

- Next.js **16.2.6** (App Router, Turbopack), React 19, TypeScript 5
- Tailwind CSS v4: tokens live in `app/globals.css`; there is no `tailwind.config`.
- framer-motion 12, three.js (hero sphere)
- Node 24 in CI; the lockfile is npm 11.

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint     # eslint, must be clean
npx tsc --noEmit -p .
npm run build    # normal (Vercel-style) build
```

Static GitHub Pages build, run locally to check `basePath` issues:

```bash
GITHUB_PAGES=true NEXT_PUBLIC_BASE_PATH=/dibya-portfolio npx next build   # output in out/, delete it afterwards
```

On Windows Git Bash, prefix it with `MSYS_NO_PATHCONV=1 MSYS2_ENV_CONV_EXCL='*'`, or the `/dibya-portfolio` path gets mangled.

`.claude/launch.json` defines a `dev` server for preview tools.

## 4. Repository map

```
app/
  layout.tsx            fonts (Space Grotesk, JetBrains Mono), theme init script, navbar, metadata
  page.tsx              home: Intro → Work → Lab → News → Story → Research → Toolkit → Footer/Contact
  globals.css           design tokens (dark + light), utility classes, component CSS
  icon.svg              favicon (battery-cell "dj" mark, adapts to color scheme)
  book/page.tsx         booking page (consulting + mentoring)
  projects/<slug>/      five case studies, all using ProjectDetailLayout
    bom-engineering-workspace, battery-analytics, soh-calculator,
    ai-engineering-assistant, multimodal-spectroscopic-systems
  robots.ts, sitemap.ts force-static so the Pages export works
  components/
    navbar.tsx           desktop vertical rail + mobile overlay menu; logo = DjsMonogram
    visual-system.tsx    DjsMonogram (battery-cell logo) + small SVG icons
    intro.tsx            hero (rotating disciplines, displacement sphere)
    work-section.tsx     "Signals, systems, tools": SignalWalker beside the heading,
                         project cards; WorkTools + HangoutStage inserted before the multimodal card
    signal-walker.tsx    canvas pedestrian signal; dot-matrix figure jumps red → amber → green (4.6 s loop)
    work-tools.tsx       "Also built at AYK Energy" grid of six smaller tools (data: lib/work-tools.ts)
    hangout-stage.tsx    DotCat + "Let's hangout!" button → /book
    dot-cat.tsx          canvas glowing dot cat: scroll position drives its walk; sits on the button, swings its tail
    project-summary.tsx  featured project row (stack line when project.stack is set)
    project-visual.tsx   animated SVG schematic per ProjectVisualKind
    lab-section.tsx      server component; side projects with live GitHub metadata
    lab-grid.tsx         filterable lab cards (links use .tap-target)
    news-section.tsx     weekly updates list (data: lib/news.json)
    story-section.tsx, research-section.tsx (videos via asset())
    toolkit-section.tsx  StackBubbles + skill lists
    stack-bubbles.tsx    physics-packed tech bubbles; groups light up; caption lists projects
    workflow-diagram.tsx animated "How it works" schematic in every case study (data: lib/workflows.ts)
    photon-migration.tsx Monte Carlo photon "banana" animation (multimodal case study)
    booking-panel.tsx    offerings, timezone picker, calendar, slots, Cal.com/email hand-off
    footer.tsx           Contact section + footer
    cursor-blob.tsx      soft violet glow trailing the mouse (light theme, fine pointers only)
    signal-portrait.tsx, theme-toggle.tsx, motion/ (reveal, decoder-text, divider, sphere)
  lib/
    portfolio.ts         hero copy, story, timeline, toolkit, featuredProjects (source of truth)
    side-projects.ts     lab projects + GitHub fetch (revalidate 86400, fallbacks included)
    work-tools.ts        sanitized copy for the smaller AYK tools (only WireFlow/Wirelens get links)
    workflows.ts         per-case-study workflow nodes, connectors and pulse routes (1000-wide viewBox)
    news.json, news-projects.json, news.ts  news items; allowed projects and links; typed loader
    stack.ts             tech-stack bubbles: tool → group → projects that use it
    booking.ts           booking config: Cal.com username, host timezone/hours, offerings, prices
    slots.ts             timezone maths (no date library): zonedToUtc, bookableSlots, offsets
    photon-sim.ts        photon random-walk + Blob Web Worker source
    asset.ts             asset(path) prefixes NEXT_PUBLIC_BASE_PATH for public/ files
    site.ts              site origin + siteRoutes (feeds the sitemap; add new pages here)
    theme.ts, theme-script.ts  data-theme on <html>, persisted in localStorage
docs/references/        portfolio knowledge base (profile, CV, timeline, projects, design, security)
docs/NEWS_WEEKLY.md     weekly news run for the agent team
scripts/check-news.mjs  validates news.json before every build
.codex/skills/          project skills (section 8)
.github/workflows/deploy-pages.yml
vercel.json             disables Vercel builds for the gh-pages branch
public/                 portrait, two research videos, EOS dashboard image
```

## 5. Deployment

- **Primary domain (Cloudflare)**: a separate copy that can lag behind `main`. On 2026-12-23 it still served an older build several minutes after Vercel and GitHub Pages had updated; by 2026-12-24 it was current. The old response was not a cache hit, so a cache purge does not help. Whether it deploys automatically is not confirmed; record it here once known. Never assume a push has reached it: check the page source.
- **Vercel**: Git integration. Every push to `main` deploys to production. No config beyond `vercel.json`.
- **GitHub Pages**: `.github/workflows/deploy-pages.yml` runs on each push to `main`.
  - Build: Node 24, `npm install` (not `npm ci`, which fails on platform-specific optional dependencies), lint, static export.
  - Publish: writes to the `gh-pages` branch (peaceiris) and also deploys with `actions/deploy-pages`, so either Pages source setting works.
- `next.config.ts` switches to `output: "export"`, `basePath`, `trailingSlash` and unoptimized images **only** when `GITHUB_PAGES=true`. Keep Vercel behaviour untouched.
- **Any file in `public/` must be referenced through `asset()`** (`app/lib/asset.ts`), or it 404s on Pages. Internal links use `next/link`, which applies `basePath` automatically.
- New metadata routes need `export const dynamic = "force-static"`. Anything server-dynamic breaks the export.
- Git: the working branch `portfolio/bom-engineering-workspace` is kept identical to `main`. When asked to push, push both: `git push origin portfolio/bom-engineering-workspace portfolio/bom-engineering-workspace:main`.

## 6. Design system and conventions

- **Theme tokens** in `app/globals.css`:
  - `--background`, `--background-light`, `--background-raised`, `--text`, `--text-title`, `--text-body`, `--text-light`, `--line`, `--primary` (cyan), `--gold`, `--violet`, `--blue`.
  - Tailwind names: `bg-bg`, `bg-bg-light`, `bg-bg-raised`, `text-title`, `text-body`, `text-muted`, `border-line`, `text-primary`, `text-gold`.
  - Dark is the default; light comes from `:root[data-theme="light"]`.
  - Never hard-code page colours in components. Canvas drawings are the exception: read the theme from `document.documentElement.dataset.theme` or computed CSS.
- **Style**: dark cinematic engineering, flat panels with 1px `border-line`, mono labels (`font-mono`, uppercase, wide tracking), cyan primary with restrained gold. The layout and motion foundation is adapted from Hamish Williams' MIT portfolio; keep `THIRD_PARTY_NOTICES.md` and the footer credit.
- **Section pattern**: `Shell` + `SectionHeading` (from `section-shell.tsx`), with `Reveal` for entrance motion.
- **Canvas animations** (signal walker, dot cat, photon migration, stack bubbles) all follow the same rules:
  - pause off screen with an IntersectionObserver;
  - honour `prefers-reduced-motion` with a static frame;
  - scale with devicePixelRatio, capped at 2;
  - resize with a ResizeObserver, guarding against 0×0 sizes;
  - use no image or video assets.
- **Mobile**:
  - no horizontal scroll at 375 px;
  - tap targets of at least 44 px (use `.tap-target` for small inline links);
  - check the nav overlay menu.
- **Accessibility**: decorative canvases are `aria-hidden`, or `role="img"` with a label; interactive visuals have a screen-reader list or controls.
- **Copy**: first person, plain, specific, recruiter-readable. Use the `recruiter-storytelling` skill before rewriting copy.

## 7. Booking (`/book`)

- **Offerings** (`app/lib/booking.ts`):
  - SaaS for battery & energy providers: USD 300, 60 min, showcasing WireFlow, Wirelens, the SOH Calculator and the BOM workspace.
  - PhD to industry: career transition session (id `mentoring`), for PhD students and researchers. USD 49, 45 min (length not yet confirmed).
- **Availability** comes from host working hours, not a live calendar:
  - `hostTimeZone: "Europe/Madrid"`, Mon–Fri 09:00–18:00 (assumed; awaiting Dibya's confirmation);
  - 24 h notice, 60-day horizon.
  - Visitors see slots in their own timezone. The calendar opens on the first month with a free slot.
- **Hand-off**:
  - If `calUsername` is set, "Continue to payment" opens `https://cal.com/<user>/<slug>` with `month`, `date`, `slot` and `timezone` params. Cal.com handles payment (Stripe), confirmation and the invite. Event slugs: `saas-consulting`, `mentoring`.
  - While `calUsername` is empty (the current state), it opens a prefilled `mailto:` request to Dibya's public email.
- **What agents may and may not do**:
  - Never create accounts or connect payment providers for Dibya. Ask for the username instead.
  - Never collect card details on this site.

## 8. Project skills (`.codex/skills`)

Read the matching `SKILL.md` before the work it covers:

- `cinematic-portfolio-design`: UI, 3D/WebGL, motion, interaction quality.
- `engineering-visual-assets`: SVG icons, diagrams, technical figures, logos.
- `recruiter-storytelling`: any recruiter-facing copy or positioning.
- `confidentiality-check`: before publishing, deploying, committing, or anything AYK-related.

## 9. Content facts (source: `docs/references`)

| Period | Role |
|---|---|
| 2013–16 | B.Sc. Physics (Hons), Ravenshaw University |
| 2016–18 | M.Sc. Applied Physics, IGIT Sarang |
| 2021–23 | M.Tech Applied Optics & Physics, IIT Delhi; Dr. Shankar Dayal Sharma Gold Medal |
| Jul 2023 – Jan 2025 | PhD trainee, Medical Optics group (Prof. Turgut Durduran), ICFO Barcelona; MSCA FLIGHT fellow |
| Jan 2025 | R&D Engineer, marine battery systems, AYK Energy |
| Since Oct 2026 | Mid-Level Battery Data Analytics Engineer, AYK Energy |

- **ICFO period.** The work covered diffuse optics, DCS and TRS, MATLAB and R, the LUCA thyroid-screening project, and Hospital Clínic Barcelona. The PhD was **not completed**; Dibya left by choice to move into energy. ICFO issued a Certificate of Advanced Training in Photonics (May 2025).
- **Open questions** (do not resolve by guessing):
  - "PHAST-ETN" vs "PHAST ENT" spelling;
  - what "5-dimensional analysis" refers to;
  - LinkedIn shows a January 2024 end date while the certificates say January 2025.
- **Featured case studies**, in order: BOM Engineering Workspace, Battery Analytics & Intelligent Diagnostics, SOH Calculator, AI Engineering Assistant, Multimodal Spectroscopic Systems.
- **Public links**: GitHub `dsarangi7`, LinkedIn `dibya-jyoti-sarangi37`, Battery Calculators https://batterycalculators.com/. The contact email in `footer.tsx` and `booking.ts` is intentionally public.

## 10. Verifying a change

1. Run `npm run lint` and `npx tsc --noEmit -p .`; both must be clean.
2. Run `npm run build`. If the change touches assets, routes or metadata, also run the Pages export (section 3).
3. Preview with the `dev` server:
   - check desktop and 375 px mobile;
   - check both themes (toggle in the nav);
   - confirm no horizontal scroll.
4. Testing gotcha: when the preview pane is hidden, requestAnimationFrame and CSS transitions freeze, so screenshots look blank or half-faded. Check DOM state with JavaScript, or make sure the pane is visible, before concluding something is broken.
5. In development, a hydration warning mentioning `bis_skin_checked` comes from a browser extension, not the code.

## 11. Open work

See `TASKS.md` for the live list. At the time of writing:

- Cal.com account, Stripe and event types; then set `calUsername`.
- Confirm booking hours, timezone and mentoring length.
- Review the story copy and Lab selection; add a downloadable CV; consider a chatbot concept.
- Replace the 400 px portrait with a higher-resolution original.
- Optional: export a video loop of the photon animation for LinkedIn.

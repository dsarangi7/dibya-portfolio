# Changelog

## 2026-12-29 (Scroll-driven cat, faster signal)
- Redrew the dot cat as a jointed figure with a real cat silhouette. It now walks as the page scrolls, stops when scrolling stops, turns back when scrolling reverses, and sits facing the visitor in the middle, swinging its tail.
- The pedestrian signal starts its jump at once and shows the whole trip (red, amber, green, back to red) in about 3.5 seconds; the loop is 4.6 seconds instead of 10.5. It starts when half of it is on screen, so the first jump isn't missed.

## 2026-12-29 (Mentoring offer for PhD students)
- The mentoring session on `/book` is now "PhD to industry: career transition session", covering industry R&D versus academia, the industry CV, and GitHub projects. Price, length and the Cal.com slug are unchanged. The page description and the line under the "Let's hangout!" button match.

## 2026-12-24 (Corrected deploy notes for the main domain)
- `AGENTS.md` and `docs/NEWS_WEEKLY.md` now say that dibyajyotisarangi.com is a separate Cloudflare copy that can update later than Vercel and GitHub Pages. The weekly run waits and rechecks instead of purging the cache or reverting.

## 2026-12-23 (News section with a weekly update process)
- Added a News section between Lab and Story ("What I shipped lately") with a nav link. It shows the five newest items; older ones fold away. The later sections are renumbered. First three items: Echo 1.2.0, Battery Industry Weekly week 51, and the case-study workflow diagrams.
- Items live in `app/lib/news.json`. `scripts/check-news.mjs` runs before every build and stops it if an entry has a wrong format, an unlisted project or link, or text that looks like internal detail (part or drawing numbers, IP addresses, file paths). Work tools also need the date Dibya approved the wording.
- `docs/NEWS_WEEKLY.md` holds the weekly instructions for the agent team. `.github/workflows/check-pr.yml` checks every pull request; `news/` branches may change `news.json` only.
- The desktop nav rail uses tighter spacing on short screens so the extra link fits.

## 2026-12-23 (Google Analytics 4)
- Added the GA4 Google tag (`gtag.js`) for measurement ID `G-JZ92Y0YFD5` on every page, using Next.js `@next/third-parties` `GoogleAnalytics` in the root layout. No Google Tag Manager container. Visible page content is unchanged. This branch also includes the custom-domain canonical URL fix.

## 2026-12-23 (Custom-domain canonical URLs)
- Production canonical tags, `og:url`, the `robots.txt` Sitemap line, and every sitemap `<loc>` now use `https://dibyajyotisarangi.com`.
- `app/lib/site.ts` is the single site-URL source. Builds no longer fall back to `VERCEL_URL`, which is a unique preview hostname and had been baked into the live production metadata.

## 2026-12-14 (Brighter light theme and cursor glow)
- Light theme retuned from a cool blue-grey to clean near-white paper with a faint violet cast; panels, raised surfaces and text pick up the same tint. Dark theme unchanged.
- Hero sphere in light mode now shades from porcelain white to soft lavender instead of teal-grey.
- Hero cell moved up on large screens (`lg:top-[34%]`) so it sits beside "Battery" and no longer overlaps the rotating second line ("Engineering AI").
- The lightning bolt inside the hero cell is now a bright neon (pale yellow → electric lime → mint) with a layered bloom, a neon-tube flicker, and two energy sparks running round its outline. Stops with reduced motion.
- On phones the rotating second headline line is scaled to 0.8em and kept on one line, so "Engineering AI" no longer wraps up over "Battery".
- Added a soft violet glow that trails the mouse pointer (`app/components/cursor-blob.tsx`): light theme only, mouse devices only (hidden on touch), eases toward the pointer and stops animating once it settles; follows directly with reduced motion. Original implementation, inspired by a reference site.

## 2026-12-11 (Workflow animations in case studies)
- Added an animated "How it works" workflow diagram to all five case studies, in addition to the existing content. Cards are joined by connectors, and a glowing pulse travels each route, lighting every step as it arrives; outputs stay lit until the loop restarts. Original design in the site's style, inspired by a reference recording; nothing copied.
- One reusable component (`app/components/workflow-diagram.tsx`) with per-study data in `app/lib/workflows.ts`. SVG schematic from 768 px up; phones get a vertical step list driven by the same clock. Pauses off screen, honours reduced motion (static frame with the output lit), theme-aware, and has a screen-reader label listing the steps.
- Workflow copy only restates what each case study already says; no internal data.

## 2026-12-11 (BOM platform naming and adoption)
- Relabelled the BOM case study and homepage card from "Engineering Operating System" to "BOM, Part Number & ECN Platform".
- Added a "Part-number applications" section to the BOM case study: engineers apply for part numbers and raise ECR / part modification requests in the workspace, and nearly 1,400 applications had been decided by December 2026. Kept separate from the rollout milestone (about 1,000 governed approvals in the first 16 weeks); the two figures are not added together. Figures are rounded; the internal UI screenshot is not published.
- An odd last section card on the case study now spans the full width on large screens.

## 2026-12-10 (Tools built at AYK)
- Added an "Also built at AYK Energy" grid to the Work section, between the AI Engineering Assistant and the dot cat: WireFlow and Wirelens (with live links), a battery rack configurator, a drawing-to-inspection checker, a pre-sales BESS sizing tool and an application engineering copilot. Copy is sanitized: no document or technote numbers, no customer or vessel details, no ERP vendor, and generic names for tools without approved public names.
- Tech-stack bubbles now include these tools, plus SolidWorks, AutoCAD DXF and OCR. The data group is renamed "Data, science & CAD".
- Added matching sanitized entries to `docs/references/PROJECTS.md` and `CV_MASTER.md`.

## 2026-12-03 (Title update)
- Updated the role title to Mid-Level Battery Data Analytics Engineer (since October 2026) in the hero, page metadata, story, timeline, README, `AGENTS.md` and `docs/references`. Older changelog entries keep the previous title as history.

## 2026-12-01 (Agent guide)
- Rewrote `AGENTS.md` as a complete onboarding guide: hard rules and confidentiality limits, commands, repository map, dual Vercel/GitHub Pages deployment, design conventions, booking setup, project skills, verified career facts, verification steps, and open work.

## 2026-11-30 (WireFlow and Wirelens links)
- The consulting offering on `/book` now links to the live WireFlow and Wirelens sites on GitHub Pages (both built at AYK Energy; AYK approved public links). Open in a new tab.

## 2026-11-30 (Booking: dot cat and /book)
- Added a glowing dot-matrix cat between the AI Engineering Assistant and Multimodal Spectroscopic Systems case studies. Its dots fly in and assemble, the cat walks in from the left and sits on a "Let's hangout!" button. Original drawing in code; pauses off screen; reduced motion shows it already sitting.
- New `/book` page with two offerings: SaaS for battery and energy providers (USD 300, 60 min; draws on WireFlow and Wirelens, plus the SOH Calculator and BOM workspace) and mentoring for careers in energy and AI (USD 49, 45 min).
- Booking panel: timezone picker (detects the visitor's), month calendar of bookable days, and time slots converted from the host's working hours (`app/lib/booking.ts`). Hands off to Cal.com for payment once `calUsername` is set; until then it opens a prefilled email request.

## 2026-11-30 (Pedestrian signal animation)
- Added an original canvas animation beside the Selected work heading: a three-lamp pedestrian signal with dot-matrix screens. The figure waits in red (with a wave), jumps out, hangs in amber, drops onto the green lamp's light bar (which gives like a trampoline), and bounces back to red. The lamp he is in lights up and tints its hood.
- Drawn entirely in code (no video or image assets); restarts from the pause when scrolled into view, stops off screen, and shows a still red figure for reduced motion.
- Section tags use a shorter divider on phones so the label stays on one line beside the signal.

## 2026-11-30 (Tech stack bubbles)
- Added an interactive tech-stack cluster to the Toolkit section: 33 tools from the case studies, lab projects and docs, sized by how many projects use them and coloured by group (web, data and science, AI and ML, infra).
- A small physics loop packs the bubbles with the most-used tools in the middle; one bubble lights up at a time and shows its name, with a caption listing the projects that use it. Hover or tap to light a bubble; group chips light a whole group. Pauses off screen, respects reduced motion, and has a screen-reader list.
- Added `--violet` and `--blue` theme tokens.

## 2026-11-20 (New logo)
- Replaced the gradient "DJS" monogram with a battery-cell mark: a cell outline, a charge bar in the primary colour, and "dj" drawn as strokes. It follows the light/dark theme tokens and stays legible at nav size.
- Added a matching `app/icon.svg` favicon that adapts to the browser's colour scheme, replacing the default Next.js favicon.

## 2026-11-20 (Mobile tap targets)
- Checked every page at 375 px: no horizontal scroll, the menu and the photon animation adapt.
- Lab card links ("Open live", "Source on GitHub", the GitHub profile link) now have a 44 px tap area, and the small "Also:" links 32 px, through an invisible `.tap-target` hit area, so the look is unchanged.

## 2026-11-20 (Deployment: Vercel and GitHub Pages)
- Merged main's Engineering Operating System work into the redesign: the EOS is now featured project 01, its sanitized dashboard image sits in the case study (restyled to the new tokens), and the contact section links Battery Calculators.
- Added a GitHub Actions workflow that builds a static export (basePath `/dibya-portfolio`) and publishes it to GitHub Pages on every push to main; Vercel keeps the full Next.js build.
- Public assets resolve through an `asset()` helper so they work under the Pages base path; robots and sitemap are force-static.

## 2026-11-20 (Photon migration animation)
- Replaced the static optics schematic on the research case study with a live, original photon-migration animation: a 2D Monte Carlo random walk (reduced scattering 1/mm, absorption 0.006/mm) where one photon scatters its way to the first detector, then a Web Worker simulates hundreds of thousands more so the banana-shaped path-density maps for 1, 2 and 3 cm separations emerge from the physics.
- Mean photon paths and a penetration-depth marker are drawn over the bananas; moving red blood cells flash when a photon scatters off them; TRS (time-of-flight) and DCS (g2) insets fill from the same simulation.
- Hover or tap a detector or chip to focus its banana; pauses off screen; theme-aware; reduced motion shows the final static frame. Labelled as simulated.

## 2026-11-20 (ICFO period, from the certificates)
- Reframed the ICFO period as PhD trainee in the Medical Optics group (July 2023 – January 2025), left voluntarily to move into energy, certified with an ICFO Certificate of Advanced Training in Photonics. Story, timeline, Research intro, featured card, and `docs/references` updated.
- Rewrote the Multimodal Spectroscopic Systems case study around the LUCA thyroid-screening work with Hospital Clínic Barcelona, DCS/TRS acquisition, MATLAB and R analysis, ICFO training, and what carried over to battery work; removed unsupported claims (fluorescence, field deployment).
- Corrected the group name from "Medical Photonics" to "Medical Optics". No certificate images or identity numbers are published.

## 2026-11-20 (SOH Calculator case study)
- Added SOH Calculator as featured project 02, with a new animated schematic (charge window → OCV–SOC lookup → per-cell SOH bars → report) and an optional stack line on project cards.
- New case study at `/projects/soh-calculator`: problem, outcome (about a week of manual work → minutes), the capacity-based SOH method as seven steps, and the tech stack.
- Sanitized: no calculation constants, cell data, project codes, customer names, or server details; all plotted values are synthetic.
- Added the SOH and BOM case studies to the sitemap.

## 2026-11-19 (Light theme, new role, live calculators link)
- Added a light theme with an animated moon/sun toggle in the nav rail and mobile bar (interaction after Hamish Williams' ThemeToggle, MIT). Dark stays the default; the choice persists and is applied before first paint.
- Light tokens for surfaces, text and deeper cyan/gold accents; the WebGL sphere renders as pale porcelain in light mode; the hero hologram is toned for light backgrounds; project schematics use text-based line colours; the signal-portrait screen stays dark in both themes.
- Updated role to Senior Battery Analytics Engineer (since October 2026) across hero, story, timeline, metadata, README and `docs/references`.
- Lab: the calculator-sites card now links to the live site, batterycalculators.com.

## 2026-11-19 (Signal-acquisition portrait)
- Story section now pins on desktop while a scroll-driven "signal acquisition" scene plays: flat cell-voltage-style traces draw in, lock onto the portrait as a brightness-modulated raster, and a gold scan line hands over to a cyan-graded photo (HUD reads ARMED → ACQUIRING → RESOLVING → LOCKED).
- The portrait is sampled on the client into a subject-masked luminance grid (colour distance from the border plus a low-saturation wall test, unsharp mask, contrast stretch); canvas 2D only, no WebGL, and drawing stops when off screen.
- Story paragraphs light up in turn as the scene advances; the timeline moved below the scene.
- Mobile plays the scene as the portrait scrolls through without pinning; reduced motion shows the final photo.

## 2026-11-19 (Hamish-style redesign and Lab)
- Rebuilt the homepage on the design system of Hamish Williams' open-source portfolio (MIT), rewritten in TypeScript for Next.js: fixed vertical nav rail with mobile overlay, physics-glyph decoding text, notched section dividers, accent-wipe headline with rotating disciplines, and a pointer-reactive WebGL displacement sphere (`three`).
- Kept the battery hologram as the hero's focal object, now parallaxing out on scroll.
- Replaced glassmorphism cards with a flat token-based system (Space Grotesk + JetBrains Mono, cyan primary, gold battery accent).
- Featured work is now four full-height alternating chapters with original animated schematics; no screenshots or internal data.
- Added a Lab section of public GitHub side projects, with language, last push, and stars pulled from the GitHub API and revalidated daily, plus category filters.
- Rewrote the story in first person, with a scroll-drawn timeline; merged research, publications, and the ICFO / IIT Delhi videos into one section; added a toolkit and a new contact section.
- Restyled project case pages and 404 to the new tokens; fixed duplicate SVG gradient ids in the monogram and duplicated page titles.
- Added `THIRD_PARTY_NOTICES.md` with the MIT notices; footer credits the original design.

## 2026-11-10 (BOM Engineering Workspace)
- Featured the Engineering Operating System in the homepage hero and placed it first in the projects grid.
- Added a sanitized dashboard image to show the workspace’s item master and BOM tools.
- Added a featured case study about the R&D engineering team’s move from Excel to a governed platform for BOMs, part revisions, ECNs, and ERP handoffs.

## 2026-06-02 (Deployment readiness audit)
- Completed a production deployment readiness pass for repository hygiene, security, SEO, accessibility, assets, and Vercel compatibility.
- Removed unused default public SVG assets and a duplicate ICFO video asset to reduce repository and deployment weight.
- Added Vercel-aware site URL handling plus static `robots.txt` and `sitemap.xml` routes.
- Added global focus-visible styling for keyboard accessibility and tightened `.gitignore` for local editor, temporary, backup, and log files.
- Generalized project reference labels from confidential company wording to sanitized industrial project wording.
- Verified contact links, public video references, homepage anchors, project routes, metadata coverage, and production build output.

## 2026-06-02 (Positioning and chronology correction)
- Repositioned portfolio around current battery engineering identity and corrected career chronology.
- Updated homepage copy, project summaries, skills language, SEO metadata, README, and reference docs so Dibya is presented first as a Battery R&D Engineer / Marine Battery Engineer.
- Corrected the timeline to show B.Sc. Physics (2013-2016), M.Sc. Applied Physics (2016-2018), M.Tech Applied Optics & Physics at IIT Delhi (2021-2023), ICFO PhD Research / FLIGHT Fellow period (2023-2025), and AYK Energy R&D Engineer from January 2025-present.
- Clarified that the ICFO period was PhD research / former Marie Sklodowska-Curie FLIGHT Fellowship experience, not a completed PhD.

## 2026-06-02 (IIT Delhi achievement spotlight)
- Added a modest IIT Delhi achievement video spotlight inside the Journey section near the IIT Delhi milestone.
- Embedded `public/IITD gold medal.MP4` with controls, metadata preload, no autoplay, a cinematic glass frame, contextual copy, and the requested caption.
- Kept the award treatment smaller than the ICFO spotlight so the portfolio remains focused on technical work.

## 2026-06-02 (Deployment polish)
- Added deployment-ready SEO and Open Graph metadata for the root layout, homepage, and project pages.
- Expanded the footer with LinkedIn, email, publication, project navigation, and section navigation links with accessible labels.
- Added a portfolio-styled 404 page and refreshed `README.md` with project overview, local run instructions, deployment notes, and content safety guidance.
- Added accessibility labels to major homepage, research, project, footer, video, and 404 links.
- Verified the ICFO video asset is served from `/msca-interview.mp4`, uses controls, preloads metadata, and does not autoplay.
- Fixed mobile hero text overflow by constraining the mobile hero columns and allowing safer text wrapping.

## 2026-06-02 (Static hero illustration)
- Replaced the React Three Fiber hero scene with a high-quality CSS/SVG holographic battery intelligence illustration.
- Added a reusable `HeroHologramIllustration` component with a glowing battery core, orbital rings, telemetry nodes, circuit grid, and animated particles.
- Removed the now-unused `@react-three/fiber`, `@react-three/drei`, and `three` dependencies while keeping the hero responsive and lightweight.

## 2026-06-02 (Navigation polish)
- Added homepage navigation anchors, hero CTA, and contact footer to improve recruiter usability and section discoverability.
- Strengthened homepage rhythm with an ending contact section and quick links to journey, research, projects, skills, and contact.

## 2026-06-02 (ICFO spotlight)
- Added a dedicated ICFO research spotlight component after the Research section and before Projects.
- Embedded the `public/msca-interview.mp4` interview video with controls, metadata preload, a glassmorphism frame, and a fallback message for load failure.
- Kept the spotlight recruiter-facing and sanitized, with links to the public LinkedIn FLIGHT feature and a concise caption for the Medical Photonics group in Barcelona.

## 2026-06-02 (Hero hydration cleanup)
- Removed the hero highlight parallax transform that was causing a server/client hydration mismatch warning in dev.
- Kept the cinematic hero layout and motion depth intact while making the rendered markup deterministic.

## 2026-06-02 (Hero stability)
- Removed the hero hydration mismatch by making the highlight reveal render deterministically between server and client.
- Replaced the Three.js clock-driven animation path with a delta-based elapsed-time accumulator to avoid the deprecated clock warning in dev.

## 2026-06-02 (Hero redesign)
- Rebuilt the homepage hero as a full-screen immersive section with a lightweight React Three Fiber battery intelligence core scene, orbital geometry, telemetry holograms, particles, and technical depth layers.
- Increased the hero panel visual presence with a stronger central battery core, more orbital rings, telemetry nodes, and depth layers for a premium engineering dashboard feel.
- Added mouse and scroll parallax for cinematic motion while preserving the existing hero copy and visual identity.
- Added a WebGL fallback path for reduced-motion and non-WebGL devices.
- Installed `@react-three/fiber`, `@react-three/drei`, and `three` for the homepage hero scene.

## 2026-06-01 (Visual identity)
- Added a project-specific DJS monogram and reusable SVG visual system for physics, optics, research, battery systems, and AI systems.
- Added branded chapter dividers, holographic panel treatments, and section transition styling across the homepage.
- Unified homepage visual branding across Hero, Profile Summary, Journey, Research, Projects, and Skills without changing portfolio content or project pages.

## 2026-06-01 (Project skills)
- Added project-local Codex skills for cinematic portfolio design, engineering visual assets, recruiter storytelling, and confidentiality checks.
- Updated `AGENTS.md` to identify the primary instruction file, portfolio knowledge location, reusable skills location, and skill usage expectations for future agents.
- Updated `TASKS.md` to track project skill setup as completed maintenance work.

## 2026-06-01
- Implemented Phase 1 homepage for Dibya Jyoti Sarangi portfolio.
- Added scalable component structure under `app/components`.
- Added portfolio content data in `app/lib/portfolio.ts`.
- Implemented cinematic hero, profile summary, featured projects, and skills sections.
- Updated root `app/layout.tsx` metadata and dark theme styling.
- Updated `TASKS.md` to mark Phase 1 complete.
- Added responsive Tailwind styling and background theme in `app/globals.css`.
- Created `PROJECT_BRIEF.md`, `SECURITY_RULES.md`, `CV_MASTER.md`, and `CAREER_TIMELINE.md`.
- Reorganized portfolio documentation: moved knowledge files into `/docs/references`, created `/docs` subfolders, and removed obsolete `CLAUDE.md` to avoid duplication. AGENTS.md remains the primary instruction source.

## 2026-06-01 (content update)
- Replaced homepage placeholder content with recruiter-focused storytelling derived from portfolio knowledge files. Updated hero messaging, profile narrative, project summaries, and skills to emphasize trajectory: Physics → Research → Optics → Marine Batteries → AI Engineering → Future Vision.

## 2026-06-01 (Phase 2)
- Added cinematic enhancements: Framer Motion page transitions and scroll-driven reveals.
- Implemented technical animated grid and subtle particle layer for motion depth.
- Converted primary sections to client components with tasteful motion and hover interactions.
- Upgraded project cards to interactive, accessible hover states.
- Ensured reduced-motion support and mobile responsiveness; maintained strong performance.

## 2026-06-01 (Project pages)
- Added three detailed project case pages for Battery Analytics & Intelligent Diagnostics, AI Engineering Assistant, and Multimodal Spectroscopic Systems.
- Structured each page with Problem, Approach, Technologies, Engineering Challenges, Impact, and Lessons Learned.
- Linked homepage project cards to the new project pages.

## 2026-06-01 (Phase 3)
- Added reusable `ProjectDetailLayout` component and consistent project page structure.
- Added SEO metadata for the homepage and all project pages.
- Added a Journey section with animated timeline milestones, icons, and responsive design.
- Added a Research & Publications section with cinematic impact cards highlighting optics research, diagnostics, and research-to-industry transition.
- Added a 2024 Biomedical Optics Express publication reference and public ICFO FLIGHT research link to support the career journey from photonics research to engineering R&D.
- Added an additional external ScienceDirect citation for human thyroid diffuse optical characterization research.
- Updated `docs/references/CV_MASTER.md` with the public LinkedIn profile URL for contact references.
- Continued Phase 3 work with recruiter-focused project storytelling and confidential-safe case studies.

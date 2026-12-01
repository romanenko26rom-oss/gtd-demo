# Grand Theft Developer: a GTA VI-style developer portfolio

A developer portfolio built on the layout and motion of the GTA VI website (https://www.rockstargames.com/VI). Fan-made, not affiliated with Rockstar Games.

- **Layout and motion** match the live site exactly: layout, type scale, colours, timing and easing.
- **Content and artwork** are ours: the text in `CONTENT.md`, and the illustrations, logo and videos in `src/assets/`.

## Inputs

1. The user's prompts.
2. This file, and `CONTENT.md` for every word on the page.
3. `src/assets/` (artwork, logo, fonts, `hosted-media.json`) and the screen recordings in `src/references/`.
4. The live site: the source for layout, sizes, timing and motion only.

There is no earlier code, notes or known values. Never assume a value from memory or from how similar sites usually work; find it on the live site.

## Stack

React + Vite, Tailwind CSS, GSAP (ScrollTrigger), Lenis for smooth scrolling. Plain JavaScript, no TypeScript.

## Method: Record → Measure → Extract → Rebuild → Diff

1. **Record:** `src/references/` holds one screen recording per section of the live site. They are the reference for motion and never ship.
2. **Measure:** with playwright-core and headless Chrome, dump computed styles and bounding boxes from the live site, sampling every 50px of scroll at 375, 768, 1024, 1440, 1920 and 2560px wide, plus phone landscape.
3. **Extract:** read the live site's front-end code for exact triggers, durations, eases and values. Prefer these to values fitted from recordings.
4. **Rebuild:** build from the numbers.
5. **Diff:** run the same measurement on localhost and compare.

Rules:
- Measure before building. When something looks off, measure both sites; never adjust by eye.
- Before trusting live-site numbers, check that headless Chrome received the same page a real browser does (compare with the recordings).
- When a value breaks the pattern found so far, measure it at every width instead of forcing it into the pattern.

## Definition of done

A section is done only when:
- its diff is within 1px / 1% at every width above. Mobile is part of the section, never a follow-up;
- its motion matches its recording, checked frame by frame;
- its handoffs work: what happens to the previous section as it arrives, pins, navbar changes, and the cursor glow (a soft light behind the page that follows the pointer: match its size, colour, blur, layering, and when it fades or returns);
- its text fits its artwork;
- `prefers-reduced-motion: reduce` gives a readable, static version, and everything clickable works by keyboard with a visible focus outline;
- nothing earlier broke: re-run earlier sections' checks after changing shared code.

Report what was checked and what still doesn't match.

## Tools

- Measuring and diff scripts live in `tools/` and stay reusable: they take a URL, a viewport width and selectors.
- Measurement output and temporary files go in `.measure/`, which is git-ignored.

## Assets

```
src/assets/
  brand/              the logo poster (VI + wordmark) and the loader logo
  fonts/              Outfit and Barlow Condensed (free, Google Fonts)
  site/               every image the page loads, already cut to size
    hero/             collage pieces + logo layers, desktop + mobile
    meet-the-developer/  services/  highlights/  clients/  blog/  footer/
  source/             the original artwork, grouped by shape, and the hero piece outlines
  hosted-media.json   Cloudinary links to the two scroll-scrubbed videos
```

- Use `site/` as delivered and never edit it by hand. If a slot needs a different crop, re-cut it from `source/` with a script in `tools/`.
- On the first pass through the assets, record which file belongs to which section under Findings, and keep that map current.

## Artwork

Our own artwork only. Never download, hotlink or trace Rockstar's images, video, logos or fonts.

- Measure each artwork slot on the live site (box size, aspect ratio, crop, focal point) at every width and fit our art to it. Never upscale past the original size. When square art fills a wide or tall slot, place it whole and fill the rest with a blurred extension, so text baked into the art stays readable.
- Check every crop at desktop and phone widths: the subject stays in view and clear of the text over it. Put a card's text on the side where the art leaves room.
- **Hero:** match the live site's layer count, canvas size and positions so the intro lines up; measure them first. The poster shown after the intro must match the intro's last frame pixel for pixel, or the logo flickers at the swap. All logo layers come from the same source, so they stack exactly.
- If no asset fits a slot, use a plain placeholder of the right size and list it under Open differences.

## Scroll-scrubbed videos

- Import their links from `src/assets/hosted-media.json`; never copy URLs into components.
- Build renditions with Cloudinary URL transformations: keep every frame, add a keyframe every few frames, drop the audio, and give portrait phones a 9:16 crop that follows the subject. The poster is the first frame of the same crop, so nothing jumps when the video takes over.
- Check each video's real length and frame count before mapping it to scroll, and how many pixels of scroll each frame gets. If a short clip would step, play it over part of the scroll range and hold the first and last frames either side.

## Page map

| Live section | Our section |
|---|---|
| Loader | Loader, with our loader logo as the shape |
| Navbar | GTD monogram, menu icon, and a "Hire Me" pill that appears as the hero scrolls away |
| Hero (layered intro) | Our collage and logo, tagline, "Hire Me" button, tech tags, fan-made line |
| Launch Trailer | Meet the Developer: pinned scene, a wide featured card, and three project cards |
| Ultimate Edition | Services: scroll-scrubbed video backdrop and two service cards |
| Vice City, USA. | Miami, USA.: bio over the scroll-scrubbed city video |
| Feature cards | Four wide cards: Open to Work, After Hours, Case Study, Off the Clock |
| Shop | Clients: two cards |
| Featured News | Blog: three posts |
| Footer | Logo, "Build Your Own" pill, socials, links, disclaimer, "Rated D for Developer" badge |

Keep our own titles whatever the live site's headings say, and don't build promo strips or banners above the page. When the live page has something this page map doesn't, ask the user before building it.

## Content

Use the content from `CONTENT.md`, next to this file: it holds every word on the page, section by section. Put it in one content file, `src/content.js`, with one object per section, and have components read from it. `CONTENT.md` is the source of truth: when it changes, update `src/content.js` to match. A viewer makes the site theirs by editing `CONTENT.md` and swapping the artwork. Several images have titles painted into them; the copy in `CONTENT.md` matches them, so if you change one, change the other.

- **Voice:** first person ("I build…"). The developer's name appears only in the page title, the meta description and the bio.
- **Samples:** the name, projects, clients, numbers and links are samples for viewers to replace. Keep every link in one `LINKS` object, all set to `#`. Never present samples as real: where artwork shows real company logos or badges, label it "Sample".
- **Disclaimer:** "Fan-made GTA VI-style portfolio. Not affiliated with Rockstar Games." appears in the hero, the footer and the meta description. Never remove it.

## Project memory

This file is the only context that carries between prompts and sessions. Keep it current so a new session can pick up exactly where the last one stopped.

- **Progress:** update it at the end of every task, before replying: done, in progress, next, and open differences from the live site. Write it for someone with no other context.
- **Findings:** add facts as they're established (asset map, how sizes scale, breakpoints, colours, fonts, code layout, non-obvious problems) with where each was measured.
- Keep both short. Delete anything proven wrong, and collapse finished work into one line.

## Git

- Commits are authored by the user. **Never add an AI co-author or attribution line** to commits or PRs.
- Commit only when asked. Never force-push.

## Progress

**Done:**
- Scaffolded React 19 + Vite 8 + Tailwind CSS v4 + GSAP 3 (`ScrollTrigger`) + Lenis + `playwright-core`, with `src/content.js`, local `Outfit` + `Barlow Condensed` fonts, bespoke GTD favicon, and reusable measurement/diff/verification scripts in `tools/`.
- Built Loader (`src/components/Loader.jsx`), Navbar (`src/components/Navbar.jsx`), Hero (`src/components/Hero.jsx`), preload coordinator (`src/context/LoaderContext.jsx`), smooth scroll & shared scroll refs (`src/context/ScrollContext.jsx`), and cursor glow/background layers (`src/components/BackgroundLayers.jsx`): matches live Loader shimmer/fadeout, 12-layer 3D canvas intro, seamless poster swap, pinned Hero scroll exit, Navbar "Hire Me" pill reveal, and cursor glow tracking + scroll handoffs (150/150 checks within 1px / 1% across all 7 widths).
- Built Meet the Developer (`src/components/MeetTheDeveloper.jsx`), Services (`src/components/Services.jsx`), shared `PromoCard` (`src/components/PromoCard.jsx`), shared `CardCarousel` (`src/components/CardCarousel.jsx`), and Cloudinary scrubbed-video helper (`src/utils/cloudinary.js`): 312/312 layout checks within tolerance across all 7 widths.
- Built the rest of the page: Miami, USA. (`src/components/MiamiSection.jsx`, pinned scroll-scrubbed `city` video `video2.mp4` 149f + radial-mask dissolve + cursor glow return + scrolling 3-stop bio text gradient), Highlights (`src/components/Highlights.jsx`, all four wide `PromoCard`s alternating left/right with mobile portrait focal points), Clients (`src/components/Clients.jsx`, reusing `CardCarousel` + `PromoCard` with blurred bottom extension clear of artwork), Blog (`src/components/Blog.jsx`, reusing `CardCarousel` with 3 post cards), and Footer (`src/components/Footer.jsx`, logo, "Build Your Own" pill with "Want a portfolio like this? Text me!", socials, links, original SVG "Rated D for Developer" badge, copyright & disclaimer, and "This website is for demonstration purposes only." line).
- Added the top DemoBanner (`src/components/DemoBanner.jsx`, text "This is a demo version") above the Navbar using `assets/site/banner/demo-banner.png` (cropped to `2160×120` from `assets/source/news/Transparenter Palmen-Sonnenuntergangsbanner.png` via `tools/cut-banner.py`) styled to match `references/Banner.png` & live `._1bkvte*` (`52px` portrait mobile / `32px` landscape mobile / `60px` `>=768px`, Navbar offset via `--banner-offset` sliding smoothly to `top: 0` on scroll). Verified across all 7 widths + reduced motion (`tools/verify-banner.mjs`), plus 673/673 checks on Miami–Footer (`tools/diff-rest.py`) and 312/312 checks on earlier sections (`tools/diff-sections.py`).
- Built Navigation Menu overlay (`src/components/NavigationMenu.jsx`, wired via `src/context/ScrollContext.jsx` and `src/components/Navbar.jsx`) matching `references/GTD Menu section.png`, `references/menu-section.mov`, and live `.g0abma*` / `._1v4b2b8*` / `._1lwrtyb*` / `._1abwycq*`: morphs the 2-bar menu button into a scaled `×` cross inside a circular `#2f2e52` badge (`0.25s ease-in-out`), blurs the backdrop (`blur(150px) brightness(1.2) saturate(2.5)` over `0.5s`), fades in the left block with our trimmed developer emblem (`assets/site/menu/menu-logo.png`, `1325×757` cut from `assets/source/menu/menu-logo.png` via `tools/cut-menu-logo.py`) and hero bottom strip (`1s` with `0.25s` delay), and slides in the right dark-indigo drawer (`0.5s cubic-bezier(.645,.045,.355,1)`) with left-aligned `GTD | Grand Theft Developer` header, 7 viewport-responsive links with generous vertical gaps and hover-animated right chevrons (`HOME`, `PROJECTS`, `SERVICES`, `ABOUT ME`, `MY PROCESS`, `TECH STACK`, `CONTACT`), and a bottom-left interactive language select menu (`English`, `Deutsch`, `Español`, `Français`, `Italiano`, `Português`, `Українська`, `Polski`, `日本語`). Verified 26/26 checks (`tools/verify-menu.mjs`).
- Added second YN Neon loading screen (`src/components/YNNeonLoader.jsx`) after the primary GTD shimmer loader (`src/components/Loader.jsx`) backed by a centralized critical-asset loading manager (`src/utils/assetLoader.js` tracking fonts, SVGs, active hero/banner images with byte-level `ReadableStream` progress, initial services video poster/metadata, and content manifest with monotonic progress and `9.5s` fallback timeout): pure inline SVG preserving exact `assets/source/loading/yn-neon-logo.svg` geometry (`viewBox="0 0 1448 1086"`) on `#0D0B16` + subtle animated purple/magenta radial ambient glow & grain, running a 4-stage GSAP timeline (0–15% `getTotalLength()` laser outline reveal, 15–35% soft neon bloom + golden bottom accent & gentle pulse, 35–100% bottom-to-top clipped sunset liquid fill + illuminated top edge synced to real asset progress, 100% glow boost + diagonal sweep + 250ms hold + indicator fade + scale up + seamless Hero reveal). Also updated Miami bio to Lorem ipsum (`CONTENT.md`, `src/content.js`) and re-cut the 3 Project cards and 2 Client cards (`tools/cut-cards.py`) from `assets/source/projects/{ai-project,3d-web,mobile-project}.png` and `assets/source/clients/{clients,reviews}.png` to `1254×1858` AVIF with seamless blurred bottom extensions. Verified 15/15 checks (`tools/verify-yn-and-updates.mjs`), 26/26 menu checks (`tools/verify-menu.mjs`), `npm run lint`, and `npm run build`.
- Updated scrolled Navbar (`src/components/Navbar.jsx`, `src/index.css`) to tuck the `Hire Me` pill and menu button closer to the top-right edge (`:root[data-nav-scrolled="true"]` with compact padding/gap/pill sizing synced with `.menu-close-btn` via `--nav-pad-top` and `--nav-pad-right`) so the scrolled actions stay inside the right outer margin clear of page blocks and `View All →` links (`+4.5px` at 1024px, `+67.6px` at 1440px, `+146.3px` at 1920px, `+214.5px` at 2560px; `<=0.3px` menu close-button alignment delta across all widths).
- Updated Blog section images and copy (`tools/cut-blog.py`, `assets/site/blog/post-{1,2,3}.avif`, `CONTENT.md`, `src/content.js`) to the 3 new posts (`Creative AI Trends for 2027`, `Insights, Tutorials & Ideas`, `AI in System Design: Patterns, Tools & Best Practices` with 2026 dates), added the `*here can be your name and last name` caption below the `YN` letters in both `YNNeonLoader.jsx` and `NavigationMenu.jsx` (`BRAND_NOTE` in `src/content.js`), ignored `references/` in `.gitignore`, and replaced the template `README.md` with a client-facing demo portfolio guide. Verified via `tools/verify-blog-and-yn-note.mjs`, `tools/verify-menu.mjs` (26/26), `npm run lint`, and `npm run build`.

**In progress:** none.

**Next:** Wire up interactive sub-pages, localized copy switching, modals, or real project/contact links if requested.

**Open differences:**
- Two-stage intro loading sequence: primary GTD wordmark shimmer loader hands off seamlessly into the custom YN Neon 4-stage loading screen before revealing the Hero intro.
- Top banner shows our user-requested demo strip ("This is a demo version") using our own palm-sunset artwork (`assets/site/banner/demo-banner.png`).
- Menu drawer omits Rockstar's motion dropdown and nested sub-menu drill-downs, showing our 7 flat portfolio items with animated right chevrons, bigger gaps, left-aligned top header, and a bottom-left language selector (UI state only; page copy remains English).
- Highlights has our 4 authored wide cards from `CONTENT.md` (live site has 5 including a GTA+ card).
- Clients cards use `height="tall"` (`::before { aspect-ratio: 1 }`) rather than live Shop's `3/2` top spacer so our pre-cut `1254×1858` square artwork (`clients.avif` key rack and `testimonial.avif` postcard) stays completely unobstructed above the text on the blurred bottom extension; card widths, gutters, CTAs, and responsive carousel behavior match live within 1px / 1%.
- Footer includes the `© 2026 Grand Theft Developer.` copyright, fan-made disclaimer, and `"This website is for demonstration purposes only."` lines required by `CONTENT.md` below the rating badge.

## Findings

- **Repo layout:** `assets/` and `references/` are at the repository root (not under `src/`). `vite.config.js` aliases `@assets` to `./assets`.
- **Asset map (verified across all 100 asset files; excludes macOS `.DS_Store`):**
  - **Docs & media links:** `assets/README.md` (asset guide & slot mapping); `assets/hosted-media.json` (Cloudinary video URLs: `services` neck-rotation 1280×720 24fps 1.42s/34f; `city` sportbike pullback 1280×720 24fps 6.2s/149f).
  - **Brand (`assets/brand/`):** `logo-poster.png` (1448×1086 RGBA transparent master logo: gradient VI + white wordmark, source for hero & footer logos); `loader-logo.svg` (monochrome `#212020` wordmark SVG path, `viewBox="184 27 1425 867"`, Loader screen shape).
  - **Fonts (`assets/fonts/`):** `outfit-variable.woff2` (100–900 sans), `barlow-condensed-700.woff2` (700), `barlow-condensed-900.woff2` (900) — SIL OFL, latin subset.
  - **Site (`assets/site/`, ready-to-load `.avif` cut to live slot ratios):**
    - `hero/desktop/` (all 2560×1440): `shard-01`..`10` (intro collage pieces), `poster` (assembled collage), `logo-vi` (gradient VI with wordmark cutout), `logo-gta` (wordmark only), `poster-logo` (combined VI + wordmark). Desktop shard sources: `01` `off-the-clock`, `02` `beachfront-classic-car`, `03` `code-master-supercar`, `04` `the-heist-case-study`, `05` `sunset-codeposter`, `06` `supercar-tech-stack`, `07` `performance-speedboat`, `08` `full-stack-developer`, `09` `achievements`, `10` `rooftop-full-stack`.
    - `hero/mobile/` (`shard-01`..`10`, `logo-vi`, `logo-gta`, `poster-logo` are 1366×1366; `poster.avif` is 640×640): Mobile shard sources: `01` `beachfront-classic-car`, `02` `code-master-supercar`, `03` `supercar-tech-stack`, `04` `off-the-clock`, `05` `the-heist-case-study`, `06` `rooftop-full-stack`, `07` `sportbike-rider`, `08` `performance-speedboat`, `09` `supercar-projects-tower`, `10` `achievements`.
    - `meet-the-developer/`: `scene.avif` (1672×858 ← `projects-developer-supercar`), `featured-desktop.avif` (1672×669, 5:2) & `featured-mobile.avif` (628×941, 2:3) (← `sportbike-rider`, "Ride Along" card), `card-1..3.avif` (1254×1858, square art + blurred bottom extension cut via `tools/cut-cards.py` ← `source/projects/ai-project.png`, `3d-web.png`, `mobile-project.png`).
    - `services/`: `card-tall-desktop.avif` (1641×887) & `card-tall-mobile.avif` (481×887) (← `site-glow-hotel-sign`, "Code Rescue"), `card-short.avif` (1672×941 ← `rooftop-full-stack`, "Full-Stack Builds").
    - `highlights/` (four ~5:2 wide cards under Miami, USA.): `open-to-work.avif` (1983×793 ← `sunset-coast`, subject right), `after-hours.avif` (1024×410 ← `after-hours-nightclub`, subject left), `the-heist.avif` (1983×793 ← `vault-heist`, figures center-right), `off-the-clock.avif` (1774×709 ← `alligator-float`, subject left).
    - `clients/`: `clients.avif` (1254×1858, blurred bottom via `tools/cut-cards.py` ← `source/clients/clients.png`), `testimonial.avif` (1254×1858, blurred bottom via `tools/cut-cards.py` ← `source/clients/reviews.png`).
    - `blog/`: `post-1.avif` (1672×941 ← `Creative AI Trends for 2027.png`), `post-2.avif` (1671×941 ← `Insights, Tutorials & Ideas.png`), `post-3.avif` (1671×941 ← `AI in System Design.png`) via `tools/cut-blog.py`.
    - `banner/`: `demo-banner.png` (`2160×120` ← cropped via `tools/cut-banner.py` from `source/news/Transparenter Palmen-Sonnenuntergangsbanner.png`, top "This is a demo version" strip).
    - `menu/`: `menu-logo.png` (`1325×757` ← trimmed via `tools/cut-menu-logo.py` from `source/menu/menu-logo.png`, centered YN palm emblem in left menu block).
    - `footer/`: `logo.avif` (807×540 ← cropped `brand/logo-poster.png`).
  - **Source (`assets/source/`, original `.png` masters & hero cutout masks — never loaded directly by the app):**
    - `banners/` (`alligator-float` 1774×887, `sunset-coast` 1983×793, `vault-heist` 1983×793), `blog/` (3 × ~1672×941), `clients/` (2 × 1254×1254), `projects/` (3 × 1254×1254), `posters/` (4 × ~941×1672, used in hero shards), `squares/` (4 × 1254×1254 + `achievements` 1199×1312, used in hero shards), `scenes/` (6 × 16:9 / 2:1, used across hero, Meet the Developer, Services, and After Hours), and `hero-masks/{desktop,mobile}/shard-01..10.png` (2560×1440 / 1366×1366 alpha masks for re-cutting hero shards).
- **Live site base styles (`https://www.rockstargames.com/VI`, headless Chromium verified against `references/01-hero-intro.mp4`):**
  - Body background: `rgb(12, 13, 27)` (`#0c0d1b`); base CSS fallback `rgb(17, 17, 23)` (`#111117`).
  - Text & rendering: `color: #ffffff`, `color-scheme: dark`, `-webkit-font-smoothing: antialiased`, `overflow-x: clip`, `margin: 0`.
  - Accent colors measured: `#fbd9e0` (`rgb(251, 217, 224)`) pink eyebrow, `#ffb2c6` primary pink pill/chevron (`#fc97b1` hover, `#f77e9c` active), `#fecddb` hero CTA pill, `#ccc2f5` lavender subheadline/body accent, `#fff9cb` nav icon hover (`#ebe5b7` active).
  - Fluid scale system (extracted from live `.jhqn1x1q` + `._19z1c6d1`): base unit `--u = min(1vw, 25.6px) / --scale` with `--scale`: `1` (`<768px` portrait), `2` (`<768px` landscape), `3` (`768–1023.98px`), `3.5` (`1024–1439.98px`), `4` (`>=1440px`), `4.5` (`min-aspect-ratio: 2.25/1`). Hero chevron uses `--hero-unit: max(5vw, 10vh)`.
  - Page horizontal gutters (live `._1uw8doi6`): `7.5%` (`<1024px`), `10%` (`1024–1439.98px`), `13%` (`1440–1919.98px`), `16%` (`>=1920px`).
  - Navbar tokens (live `._1u9hg1i*`): padding `6u` (`<768`), `7u` (`768–1023.98`), `10u` (`>=1024`); icon hit-targets `12u × 12u`; menu bars `5u` wide × `round(1u, 0.5px)` tall (`<768`), `7u` × `round(1.5u, 0.5px)` (`>=768`); nav "Hire Me" pill `min-height: 10u`, `padding: 0 5u`, `font-size: 3.5u`, hidden at scroll 0.
  - Hero responsive breakpoints (live `._191jtbm*`):
    - Desktop / landscape: `width: min(100%, 120svh)`, `aspect-ratio: 16/9`, 3-column bottom bar (`grid-template-columns: repeat(3, 1fr)`, `padding: 0 2.5u`), tagline `5.5u` / `4u`, CTA `min-height: 14u`, `padding: 0 7u`, `font-size: 4.5u`.
    - Tablet portrait (`aspect-ratio: 0.6/1 .. 1/1`, e.g. `768×1024`): `width: min(80%, 60svh)`, `aspect-ratio: 1/1` (serves `mobile/poster.avif` + `mobile/poster-logo.avif`), 3-column bottom bar below.
    - Phone portrait (`<768px` portrait, e.g. `375×812`): `width: min(100%, 40svh)`, `aspect-ratio: 160/177` (mobile square art with `object-fit: cover`), tagline moves above poster (`6u` / `4u`), tech tags row + `12u` CTA stack below.
    - Ultrawide (`min-aspect-ratio: 2.25/1`): `width: min(100%, 150svh)`, `aspect-ratio: 64/27`, gap `5u`.
  - Fonts: live site loads `ArtDeco` (400/500/700) + `ArtDecoCondensed` (700/900) with `font-display: swap`. Mapped to local `Outfit` (`--font-sans`) and `Barlow Condensed` (`--font-condensed`).
  - Live site currently shows a top promo strip ("GRAND THEFT AUTO VI OUT NOW"); omitted per Page map rules.
  - Hero collage layers at 1440px: `shard0`..`shard9`, `logo_vi`, `logo_gta`, `poster_full`, `poster_logo` (`1224×688` natural, `1440×810` rendered at 1440px).
  - Loader timings & styles (extracted from live chunk `0y_m9hurv2.ed.js` + `_2qmne3*` CSS):
    - Overlay background: `linear-gradient(189deg, #1f1f38 0.55%, #18182d 30.38%, #111222 65.19%, #0c0d1b 100%)`.
    - Masked logo silhouette (`assets/brand/loader-logo.svg`, aspect `1425/867`) pulses `#1f1f38 → #38365d` with back glow opacity `0.2 → 1 → 0.2` and diagonal `#ffb2c6 → #988bd0` shimmer sweep over `2.15s` infinite (`cubic-bezier(0.455, 0.03, 0.515, 0.955)` / `cubic-bezier(0.77, 0, 0.175, 1)`).
    - Handoff: waits for fonts + active hero images + current pulse iteration, emits `fadeout` so Hero intro starts behind it, fades logo `opacity → 0` (`1000ms`, `cubic-bezier(0.2, 0, 0.8, 1)`), then fades overlay `1 → 0` (`1300ms`, `cubic-bezier(0.4, 0, 0.8, 1)`).
  - Hero intro canvas & GSAP timeline (extracted from live chunk `69892`):
    - 12 layers (`shard-01..10`, `logo-vi`, `logo-gta`) projected on `100vw × 150svh` canvas with `5000 / (5000 + Math.max(z, -4999))` perspective (`z` from `-4314` to `-19197` → `0` over `2.6s`, `power3.inOut`).
    - Outer 9 shards start hidden (`alpha: 0`), jump to `0.5` at `t=0.557s`, clear `#0C0D1B` silhouette tint staggered from `0.464s..1.207s → 2.6s`, then brighten `0.5 → 1` over `1.114s` (`sine.inOut`) after landing. (On mobile, `shard-06` is the center `logoHole` and `shard-10` is bottom-right; on desktop, `shard-10` is `logoHole`.)
    - `logo-vi` fades `0 → 1` (`1.671s`, `0.557s`) with `#FFACFD` blur glow (`18→108px`); `logo-gta` wipes vertically top-to-bottom (`mask: 0 → 1`, `200px` soft edge, `1.671s`, `2.136s`, `power1.out`) with `#FFD398` glow; glows settle over `1.114s` (`power2.in`) from `3.027s`.
    - Content wrapper zooms `1.4286 → 1` (`3.529s`, `power2.inOut`) and fades `0 → 1` (`1.3s`, `power1.in`). CTA + headline reveal at `2.6s` (`0.78s`, `power1.in`); Navbar + secondary UI reveal at `2.6s` (`1.504s`, `power1.inOut`).
    - Final swap fades `.hero-poster-frame` as a single isolated composite (`0.5s`, `sine.inOut`) over the settled canvas so the logo never ghosts, then hides canvas and unlocks scroll. CTA ambient glow pulses `1.75s` `sine.inOut` yoyo.
  - **Scroll, cursor glow, Meet the Developer, and Services (extracted from live chunks `0jwxlcfahz_9x.js`, `09r8q0i68rj.7.js`, `17x5a5hn.copr.js`, `0pdj55r8vm61v.js`):**
    - **Lenis:** `lerp: 0.07, wheelMultiplier: 1.2` (switches to `0.09 / 2` on discrete wheel `|deltaY| >= 60`), disabled on touch (`ScrollTrigger.isTouch === 1`) and `prefers-reduced-motion: reduce`, synced via `gsap.ticker` (`lagSmoothing(0)`).
    - **Cursor glow (`_1637kzg7`):** `position: fixed`, `150vmax × 150vmax`, `z-index: -3` above `.page-bg` (`-4`) with transparent `body`, `radial-gradient(50% 50%, #1f1f38 0%, transparent 100%)` + `0.03` fractalNoise grain, `gsap.quickTo` (`0.4s`, `none`), default opacity `0.5` (boosts to `1` on interactive hover), fades to `0` over full-bleed scenes and returns to `0.5` over card sections (`top bottom+=25% → top bottom`).
    - **Hero scroll exit & Navbar CTA:** `heroRoot` pins (`pinSpacing: false`, `top top → bottom top`, `scrub: true`), scales `1 → 0.9` (`0.85` mobile), chevron fades `0..40` (`circ.out`), collage/UI fade `50..120` (`power3.out`), `pointer-events: none` at `50`, logo lingers `50..180` (`power3.out`). Navbar "Hire Me" pill fades in (`0.3s`, `power2.inOut`) at `trigger: viewportRef, start: "top top-=40%"` (`toggleActions: "play none none reverse"`).
    - **Grid & Promo cards (`_1uw8doi6` + `s7pzuf`):** `--grid-gap` scales `12px (<768)`, `16px (768)`, `18px (1024)`, `22.5px (1440)`, `25px (1920)`, `27.5px (2560)`; `--section-pad-y` `20u (<768)` / `32u (>=768)`; `--card-radius` `3u (<768)` / `7u (>=768)`. Full-width cards use `37/20` (tall) and `5/2` (short, `7/3` mobile landscape), stacking with `1/1` / `3/2` top spacer on portrait phones (`<768px`). Cards scrub `scale: 0.985 → 1` and track pointer radial mask (`--mask-x: -15%..5%`, `--mask-y: 133%..147%`).
    - **Meet the Developer (`_6sjiom` + `_158v41`):** Pinned scene `height: 135lvh; margin-top: -65lvh` (pulls behind Hero), pins `top top → cards top top` scaling bg `1.2→1` and content `1.05→0.9`, fades in `autoAlpha 0→1` & `brightness(0.2→1)` over `+=100%`, fades out as cards rise (`margin-top: 135lvh`). Project cards switch `33.33% (>=1280px)` → `50% (768–1279px & landscape)` → `100% (mobile portrait)` with pagination dots `<1280px`.
    - **Services (`gihvh7`) & Cloudinary video:** `services` (`1sec.mp4`) is `1280×720`, `24fps`, `1.417s` (34 frames). Cloudinary requires `g_auto` in its own chained component: desktop `ac_none,ki_0.2,q_auto:good` (40–72ms seek), mobile portrait 9:16 `c_fill,g_auto,ar_9:16,h_720/ac_none,ki_0.2,q_auto:good` (404×720, 34ms seek), and matching `so_0,f_auto,q_auto:good` `.jpg` first-frame posters. Scrub progress maps 34 frames to the active bright window `0.25..0.80` (~44px/frame at 1440px), holding frame 0 / frame 34 on either side.
    - **Miami, USA. (`n5j5p6`), Highlights (`_15id12y`), Clients (`_82fiuk`), Blog (`_10vlklc`/`_1af9x9y`), Footer (`jjnta2`/`_18g0m2t`/`vne2sz`):**
      - `city` (`video2.mp4`) is `1280×720`, `24fps`, `6.208s` (149 frames); desktop (`ac_none,ki_0.2,q_auto:good`, 42–75ms seek) and mobile 9:16 (`c_fill,g_auto,ar_9:16,h_720/ac_none,ki_0.2,q_auto:good`, 404×720, 9–77ms seek) map cleanly across `0.05..0.92` (~18px/frame at 1440px). Note: Cloudinary's very first cold transcode request can report a short streaming duration until cached; subsequent requests serve full `6.208s`.
      - Miami pulls `-150lvh` under Services, pins `100lvh` video scaling `1→1.1`, fades in `power3.in` (`+=150%` desktop / `+=100%` mobile), dissolves via radial-gradient mask (`top-=90% bottom` / `top-=150% bottom` → `top top`), restores cursor glow to `0.5` (`top bottom`, `+=30%`), and shifts bio `background-clip: text` gradient `#99743d/#ad4556 → #FEC497/#E9639B → #99C7FE/#D263E9`.
      - Platform scale multiplier `--platform-scale` (`--foundry-platform-scales-ratio`): `1` (`<1024px`), `1.125` (`1024–1919.98px`), `1.25` (`1920–2559.98px`), `1.375` (`>=2560px`) — governs footer logo (`144px * scale`), pill title (`16px * scale`), pill text (`14px * scale`), and pill max-width (`400px * scale`).
      - Small section vertical padding `--section-pad-sm` (`--_1uw8doi5`): `10u` (`<768px`) / `16u` (`>=768px`). Blog card radius is `3u` (`<768px`) / `3.5u` (`>=768px`), distinct from PromoCard's `3u` / `7u`.
    - **Navigation Menu (`.g0abma*` + `._1v4b2b8*` + `._1lwrtyb*` + `._1abwycq*`, extracted from live `chunks__0n2qmh0kgzry1.css` & `chunks__0p_rw5820acmp.js`):**
      - Trigger/close morph: stays fixed at `top: calc(var(--nav-pad) + var(--banner-offset)); right: var(--nav-pad);` (`12u × 12u`, `border-radius: 9999px`). On open, circle bg transitions `transparent → #2f2e52` (`#252644` hover/focus, `#1f1f38` active) and color `#fff9cb → #adb5ff` over `0.2s ease-in-out`; inner icon scales `1 → 0.6` and bars translate `±var(--menu-bar-h)` + rotate `±45deg` over `0.25s ease-in-out`.
      - Two-block layout below `--banner-offset`: right drawer width `--menu-drawer-w` is `85vw` (`<768px` portrait), `max(45vw, 53vh)` (`<768px` landscape), `min(40vw, 100vh)` (`>=768px`), `max(40vw, 100vh)` (`min-aspect-ratio: 2.25`); background `linear-gradient(189deg, #1f1f38 0.55%, #18182d 30.38%, #111222 65.19%, #0c0d1b 100%)`, slides in/out over `0.5s cubic-bezier(.645,.045,.355,1)`. Left backdrop blurs `rgba(17,17,23,.6)` + `blur(150px) brightness(1.2) saturate(2.5)` over `0.5s ease-in-out`; left panel (`width: calc(100vw - var(--menu-drawer-w))`, hidden `<768px` portrait) fades in over `1s ease-in-out` after `0.25s` delay with centered logo (`width: clamp(20vh, 35%, 50vh); filter: drop-shadow(0 0 164px #fff)`).
      - Drawer header (`._1abwycq0`) totals `34u` (`margin: 12u 15u 9u 15u; height: 13u`) on `>=768px`; nav items (`Barlow Condensed` 700 uppercase) use `10u` (`<768px`) / `15u` `line-height: 0.9` (`>=768px`), `#ccc2f5` default, `#fdfbff` hover, `#fff9cb` active.

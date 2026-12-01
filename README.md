# Grand Theft Developer — Demo Portfolio

A **demo developer portfolio website** inspired by the layout, typography, and cinematic scroll-driven motion of the GTA VI landing experience.

> **Demo Notice:** This website is built for demonstration purposes. All developer details, projects, client reviews, blog posts, and `#` links are sample placeholders designed to show what your finished custom portfolio can look like.
>
> **Disclaimer:** Fan-made GTA VI-style portfolio. Not affiliated with Rockstar Games.

---

## Highlights & Interactive Features

- **Dual-Stage Cinematic Preloader** — Shimmer wordmark loader followed by a 4-stage neon SVG outline and rising sunset liquid-fill loader (branded with `YN` — *your name/initials here*).
- **3D Layered Hero Intro** — Multi-layer collage animation that assembles seamlessly into the hero poster, paired with a scroll-pinned transition and floating top navigation bar.
- **Fullscreen Navigation Menu** — Morphing menu toggle, blurred backdrop with your emblem & tagline on the left, animated section links on the right, and an interactive language selector UI.
- **Scroll-Scrubbed Video Backdrops** — Frame-accurate scroll-driven video scenes in the **Services** and **Location / Bio** sections.
- **Complete Portfolio Structure**:
  - **Meet the Developer & Projects** — Pinned video teaser, featured card, and project showcase carousel.
  - **Services** — Two high-impact service cards over a scroll-scrubbed video backdrop.
  - **Bio Section** — Animated gradient bio text over a scroll-scrubbed city scene.
  - **Highlights** — Four wide alternating showcase cards (Availability, Community, Case Study, Personal).
  - **Clients & Reviews** — Carousel ready for client logos and testimonials.
  - **Blog** — Three-column responsive article grid / mobile carousel.
  - **Footer** — Call-to-action pill, social links, custom rating badge, and legal/demo notices.
- **Responsive & Accessible** — Tuned from mobile portrait (`375px`) and landscape (`844×390`) up to ultrawide displays (`2560px`), with keyboard navigation, focus states, and `prefers-reduced-motion` support.

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or newer)
- `npm`

### Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Open the local URL printed in your terminal (typically `http://localhost:5173`).

### Production Build & Preview

```bash
# Build for production (outputs to dist/)
npm run build

# Preview the production build locally
npm run preview
```

---

## Customizing This Portfolio for Your Brand

This demo is organized so your final copy, links, and artwork can be swapped in cleanly:

1. **Copy & Links** — Every headline, bio, project title, service description, blog post, and URL lives in [`src/content.js`](src/content.js) (mirrored in [`CONTENT.md`](CONTENT.md)). Update the `LINKS` object with your real email, résumé, social profiles, and project pages.
2. **Your Name & Emblem (`YN`)** — The placeholder `YN` monogram (*"here can be your name and last name"*) appears in the second loading screen (`src/components/YNNeonLoader.jsx`) and the menu overlay (`assets/site/menu/menu-logo.png`). Replace it with your own initials or logo mark.
3. **Artwork & Media** — Site-ready images are stored in `assets/site/` (with original artwork in `assets/source/` and helper crop scripts in `tools/`). Hosted scroll-scrubbed video URLs are configured in [`assets/hosted-media.json`](assets/hosted-media.json).
4. **Removing Demo Elements** — Before launching your live site, remove or edit the top `"This is a demo version"` banner (`src/components/DemoBanner.jsx`), the `*here can be your name and last name` caption (`BRAND_NOTE` in `src/content.js`), and the footer demo notice (`FOOTER.demoNotice`).

---

## Tech Stack

- **React 19** + **Vite 8**
- **Tailwind CSS v4**
- **GSAP 3** (`ScrollTrigger`) for scroll-pinned scenes and timelines
- **Lenis** for smooth scrolling

---

## Project Structure

```text
├── assets/
│   ├── brand/              # Master logo poster & primary loader SVG
│   ├── fonts/              # Local Outfit & Barlow Condensed web fonts
│   ├── site/               # Optimized AVIF/PNG assets loaded by the site
│   ├── source/             # Original artwork masters & hero masks
│   └── hosted-media.json   # Hosted URLs for scroll-scrubbed videos
├── src/
│   ├── components/         # Section & UI components (Loaders, Hero, Menu, Blog, Footer, etc.)
│   ├── context/            # Preload & smooth-scroll state providers
│   ├── utils/              # Asset preloader & video URL helpers
│   ├── content.js          # Centralized portfolio text & links
│   └── index.css           # Fluid scale tokens & responsive section styles
├── tools/                  # Image cropping & Playwright verification scripts
└── CONTENT.md              # Human-readable content reference
```

---

*Fan-made GTA VI-style developer portfolio demo. Not affiliated with Rockstar Games. This website is for demonstration purposes only.*

// Source of truth: CONTENT.md
// Edit CONTENT.md and update this file to match when customizing the portfolio.

export const LINKS = {
  top: '#top',
  hireMe: '#',
  watchIntro: '#',
  rideAlong: '#',
  projectAi: '#',
  project3dWeb: '#',
  projectMobile: '#',
  codeRescue: '#',
  fullStackBuilds: '#',
  afterHours: '#',
  caseStudy: '#',
  aboutMe: '#',
  clientsAll: '#',
  clientReview: '#',
  blogAll: '#',
  blogPost1: '#',
  blogPost2: '#',
  blogPost3: '#',
  buildYourOwn: '#',
  github: '#',
  linkedin: '#',
  x: '#',
  youtube: '#',
  email: '#',
  resume: '#',
  privacy: '#',
}

export const DISCLAIMER =
  'Fan-made GTA VI-style portfolio. Not affiliated with Rockstar Games.'

export const PAGE = {
  title: 'Grand Theft Developer · Jarvis, Full-Stack Developer',
  description: `Portfolio of Jarvis, a full-stack developer in Miami. ${DISCLAIMER}`,
}

export const BANNER = {
  text: 'This is a demo version',
}

export const NAVBAR = {
  monogram: 'GTD',
  monogramHref: LINKS.top,
  ctaLabel: 'Hire Me',
  ctaHref: LINKS.hireMe,
}

export const BRAND_NOTE = '*here can be your name and last name'

export const LOADER = {
  ynNote: BRAND_NOTE,
}

export const MENU = {
  brandTitle: 'Grand Theft Developer',
  logoNote: BRAND_NOTE,
  languageLabel: 'Select language',
  defaultLanguage: 'en-US',
  languages: [
    { code: 'en-US', label: 'English' },
    { code: 'de-DE', label: 'Deutsch' },
    { code: 'es-ES', label: 'Español' },
    { code: 'fr-FR', label: 'Français' },
    { code: 'it-IT', label: 'Italiano' },
    { code: 'pt-BR', label: 'Português' },
    { code: 'uk-UA', label: 'Українська' },
    { code: 'pl-PL', label: 'Polski' },
    { code: 'ja-JP', label: '日本語' },
  ],
  items: [
    { id: 'home', label: 'Home', href: '#top', target: '#top' },
    { id: 'projects', label: 'Projects', href: '#meet-the-developer', target: '#meet-the-developer' },
    { id: 'services', label: 'Services', href: '#services', target: '#services' },
    { id: 'about-me', label: 'About Me', href: '#miami', target: '#miami' },
    { id: 'my-process', label: 'My Process', href: '#highlights', target: '#highlights' },
    { id: 'tech-stack', label: 'Tech Stack', href: '#clients', target: '#clients' },
    { id: 'contact', label: 'Contact', href: '#footer', target: '#footer' },
  ],
}

export const HERO = {
  taglineLines: ['Full-stack developer', 'Booking spring 2027'],
  ctaLabel: 'Hire Me',
  ctaHref: LINKS.hireMe,
  techTags: ['React', 'Node.js', 'PostgreSQL'],
  disclaimer: DISCLAIMER,
}

export const MEET_THE_DEVELOPER = {
  scene: {
    eyebrow: 'Watch',
    title: 'Meet the Developer',
    ctaLabel: 'Play',
    href: LINKS.watchIntro,
  },
  featured: {
    eyebrow: 'Watch',
    title: 'Ride Along',
    ctaLabel: 'Play',
    href: LINKS.rideAlong,
  },
  projects: [
    {
      id: 'ai-book-assistant',
      eyebrow: 'AI',
      title: 'AI Book Assistant',
      href: LINKS.projectAi,
    },
    {
      id: '3d-basketball-website',
      eyebrow: '3D Web',
      title: '3D Basketball Website',
      href: LINKS.project3dWeb,
    },
    {
      id: 'react-native-language-app',
      eyebrow: 'Mobile',
      title: 'React Native Language App',
      href: LINKS.projectMobile,
      compactTitle: true,
    },
  ],
}

export const SERVICES = {
  cards: [
    {
      id: 'code-rescue',
      title: 'Code Rescue',
      text: 'For existing teams: slow pages, flaky deploys or a codebase nobody wants to touch. I find the problems, fix them and leave it documented.',
      ctaLabel: "See What's Included",
      href: LINKS.codeRescue,
    },
    {
      id: 'full-stack-builds',
      eyebrow: 'For new products',
      titleLines: ['Full-Stack', 'Builds'],
      text: 'Product, API and database, designed and shipped end to end, from the first sketch to production. Typically six to ten weeks.',
      ctaLabel: 'Start a Project',
      href: LINKS.fullStackBuilds,
    },
  ],
}

export const MIAMI = {
  title: 'Miami, USA.',
  bio: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
}

export const HIGHLIGHTS = [
  {
    id: 'open-to-work',
    eyebrow: 'Status',
    title: 'Open to Work',
    text: 'Available for freelance and contract work from spring 2027, remote or on site in Miami.',
    ctaLabel: 'Hire Me',
    href: LINKS.hireMe,
    textSide: 'left',
  },
  {
    id: 'after-hours',
    eyebrow: 'Community',
    title: 'After Hours',
    text: "When the deploy's done, I'm out with Miami's dev crowd: meetups, talks and the occasional late-night hackathon.",
    ctaLabel: 'View All',
    href: LINKS.afterHours,
    textSide: 'right',
  },
  {
    id: 'the-heist',
    eyebrow: 'Case Study',
    title: 'The Heist: Shipped in Six Weeks',
    text: "How I rebuilt a booking platform's checkout and cut drop-offs by 31%.",
    ctaLabel: 'Read the Case Study',
    href: LINKS.caseStudy,
    textSide: 'left',
  },
  {
    id: 'off-the-clock',
    eyebrow: 'Personal',
    title: 'Off the Clock',
    text: 'Open-source contributor, weekend game jammer and the one who always brings the coffee to the meetup.',
    ctaLabel: 'More About Me',
    href: LINKS.aboutMe,
    textSide: 'right',
  },
]

export const CLIENTS = {
  header: 'Clients',
  viewAllLabel: 'View All',
  viewAllHref: LINKS.clientsAll,
  cards: [
    {
      id: 'clients',
      eyebrow: 'Sample Clients',
      title: 'Startups, Agencies and Product Teams',
      ctaLabel: 'See All Clients',
      href: LINKS.clientsAll,
    },
    {
      id: 'testimonial',
      eyebrow: 'Sample Review',
      title: '“Incredibly fast, detail-oriented, and easy to work with.”',
      ctaLabel: 'Read the Review',
      href: LINKS.clientReview,
    },
  ],
}

export const BLOG = {
  header: 'Blog',
  viewAllLabel: 'View all',
  viewAllHref: LINKS.blogAll,
  posts: [
    {
      id: 'post-1',
      title: 'Creative AI Trends for 2027',
      date: 'November 24, 2026',
      href: LINKS.blogPost1,
    },
    {
      id: 'post-2',
      title: 'Insights, Tutorials & Ideas',
      date: 'November 10, 2026',
      href: LINKS.blogPost2,
    },
    {
      id: 'post-3',
      title: 'AI in System Design: Patterns, Tools & Best Practices',
      date: 'October 28, 2026',
      href: LINKS.blogPost3,
    },
  ],
}

export const FOOTER = {
  pill: {
    title: 'Build Your Own',
    text: 'Want a portfolio like this? Text me!',
    href: LINKS.buildYourOwn,
  },
  socials: [
    { label: 'GitHub', href: LINKS.github },
    { label: 'LinkedIn', href: LINKS.linkedin },
    { label: 'X', href: LINKS.x },
    { label: 'YouTube', href: LINKS.youtube },
  ],
  links: [
    { label: 'Email', href: LINKS.email },
    { label: 'Résumé', href: LINKS.resume },
    { label: 'Privacy', href: LINKS.privacy },
  ],
  badge: {
    title: 'Rated D for Developer',
    text: 'Clean Code, Mild Refactoring, Frequent Coffee.',
  },
  copyright: '© 2026 Grand Theft Developer.',
  disclaimer: DISCLAIMER,
  demoNotice: 'This website is for demonstration purposes only.',
}

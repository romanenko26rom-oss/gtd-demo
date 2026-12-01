#!/usr/bin/env node
/**
 * Reusable measurement tool for Hero scroll exit, Navbar pill reveal, Cursor glow,
 * Meet the Developer (Launch Trailer), and Services (Ultimate Edition) across all 7 viewports.
 * Works on both https://www.rockstargames.com/VI and http://localhost:5173.
 *
 * Usage:
 *   node tools/measure-scroll-sections.mjs <url> [--widths=375,768,1024,1440,1920,2560,844x390] [--out=.measure/sections-live.json] [--screenshots=.measure/live-shots]
 */

import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright-core'

function parseArgs(argv) {
  const args = {
    url: null,
    widths: ['375', '768', '1024', '1440', '1920', '2560', '844x390'],
    out: null,
    screenshots: null,
    wait: 4000,
    scrollStep: 50,
  }
  for (const arg of argv.slice(2)) {
    if (!arg.startsWith('--') && !args.url) args.url = arg
    else if (arg.startsWith('--widths=')) args.widths = arg.slice(9).split(',').filter(Boolean)
    else if (arg.startsWith('--out=')) args.out = arg.slice(6)
    else if (arg.startsWith('--screenshots=')) args.screenshots = arg.slice(14)
    else if (arg.startsWith('--wait=')) args.wait = Number(arg.slice(7)) || 0
    else if (arg.startsWith('--scroll-step=')) args.scrollStep = Number(arg.slice(14)) || 50
  }
  if (!args.url) {
    console.error('Usage: node tools/measure-scroll-sections.mjs <url> [options]')
    process.exit(1)
  }
  return args
}

function parseViewport(spec) {
  if (spec.includes('x')) {
    const [w, h] = spec.split('x').map(Number)
    return { width: w, height: h, label: spec }
  }
  const width = Number(spec)
  const height = width <= 430 ? 812 : width <= 768 ? 1024 : width >= 2560 ? 1440 : width >= 1920 ? 1080 : 900
  return { width, height, label: String(width) }
}

async function measureViewport(browser, url, vp, opts) {
  const isLive = url.includes('rockstargames.com')
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 2,
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))

  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  try {
    await page.waitForLoadState('networkidle', { timeout: 15000 })
  } catch {
    // ignore long-lived connections
  }
  await page.waitForTimeout(opts.wait)

  // Dismiss cookie banner if present
  await page.evaluate(() => {
    const rejectBtn = document.querySelector('#onetrust-reject-all-handler, #onetrust-accept-btn-handler')
    if (rejectBtn) rejectBtn.click()
    const otSdk = document.querySelector('#onetrust-consent-sdk')
    if (otSdk) otSdk.remove()
  })
  await page.waitForTimeout(300)

  // Selectors map for live vs local
  const sel = isLive
    ? {
        cursorGlow: '._1637kzg7',
        navCtaWrap: '._12q75i511',
        navCtaBtn: '._12q75i511 button, ._12q75i511 a',
        heroRoot: '._191jtbm0',
        heroViewport: '._191jtbm1',
        heroChevron: '._1ph7wmg0',
        mtdRoot: '._6sjiom1',
        mtdScene: '._6sjiom2',
        mtdBgWrap: '._6sjiom5',
        mtdContent: '._6sjiom8',
        mtdTextBlock: '._6sjiom9',
        mtdEyebrow: '._6sjiomb',
        mtdTitle: '._6sjioma',
        mtdPlayBtn: '._6sjiomc',
        mtdCardsWrap: '._158v410',
        mtdFeaturedCard: '._158v410 > button:nth-of-type(2)',
        mtdCarousel: '._158v411',
        mtdCarouselTrack: '._158v412',
        mtdCarouselItems: '._158v413',
        mtdPagination: '._158v414',
        servicesRoot: '.gihvh72',
        servicesVideoWrap: '.gihvh75',
        servicesGlow: '.gihvh7c',
        servicesCardsWrap: '.gihvh7f',
        servicesCards: '.gihvh7f > button, .gihvh7f > a',
      }
    : {
        cursorGlow: '[data-measure="cursor-glow"]',
        navCtaWrap: '[data-measure="nav-cta-wrap"]',
        navCtaBtn: '[data-measure="nav-cta-btn"]',
        heroRoot: '[data-measure="hero-root"]',
        heroViewport: '[data-measure="hero-viewport"]',
        heroChevron: '[data-measure="hero-chevron"]',
        mtdRoot: '[data-measure="mtd-root"]',
        mtdScene: '[data-measure="mtd-scene"]',
        mtdBgWrap: '[data-measure="mtd-bg-wrap"]',
        mtdContent: '[data-measure="mtd-content"]',
        mtdTextBlock: '[data-measure="mtd-text-block"]',
        mtdEyebrow: '[data-measure="mtd-eyebrow"]',
        mtdTitle: '[data-measure="mtd-title"]',
        mtdPlayBtn: '[data-measure="mtd-play-btn"]',
        mtdCardsWrap: '[data-measure="mtd-cards-wrap"]',
        mtdFeaturedCard: '[data-measure="mtd-featured-card"]',
        mtdCarousel: '[data-measure="mtd-carousel"]',
        mtdCarouselTrack: '[data-measure="mtd-carousel-track"]',
        mtdCarouselItems: '[data-measure="mtd-carousel-item"]',
        mtdPagination: '[data-measure="mtd-pagination"]',
        servicesRoot: '[data-measure="services-root"]',
        servicesVideoWrap: '[data-measure="services-video-wrap"]',
        servicesGlow: '[data-measure="services-glow"]',
        servicesCardsWrap: '[data-measure="services-cards-wrap"]',
        servicesCards: '[data-measure="services-card"]',
      }

  // First, capture static metrics at scrollY = 0
  const baseMetrics = await page.evaluate((s) => {
    const r = (el) => {
      if (!el) return null
      const b = el.getBoundingClientRect()
      return {
        x: Math.round(b.x * 100) / 100,
        y: Math.round((b.y + window.scrollY) * 100) / 100,
        vy: Math.round(b.y * 100) / 100,
        w: Math.round(b.width * 100) / 100,
        h: Math.round(b.height * 100) / 100,
      }
    }
    const pick = (el) => {
      if (!el) return null
      const cs = getComputedStyle(el)
      return {
        rect: r(el),
        display: cs.display,
        position: cs.position,
        zIndex: cs.zIndex,
        padding: cs.padding,
        margin: cs.margin,
        gap: cs.gap,
        rowGap: cs.rowGap,
        columnGap: cs.columnGap,
        borderRadius: cs.borderRadius,
        aspectRatio: cs.aspectRatio,
        backgroundColor: cs.backgroundColor,
        backgroundImage: cs.backgroundImage?.slice(0, 180),
        color: cs.color,
        fontFamily: cs.fontFamily,
        fontSize: cs.fontSize,
        fontWeight: cs.fontWeight,
        lineHeight: cs.lineHeight,
        letterSpacing: cs.letterSpacing,
        textTransform: cs.textTransform,
        textAlign: cs.textAlign,
        alignItems: cs.alignItems,
        justifyContent: cs.justifyContent,
        flexDirection: cs.flexDirection,
        gridTemplateRows: cs.gridTemplateRows,
        gridTemplateColumns: cs.gridTemplateColumns,
        opacity: cs.opacity,
        visibility: cs.visibility,
        transform: cs.transform,
        filter: cs.filter,
        objectPosition: cs.objectPosition,
      }
    }

    const inspectCard = (el) => {
      if (!el) return null
      const img = el.querySelector('img')
      const picture = el.querySelector('picture')
      const textBlock = el.querySelector('.s7pzuf19, [data-measure="card-text"]')
      const eyebrow = el.querySelector('.s7pzuf1q, [data-measure="card-eyebrow"]')
      const headline = el.querySelector('.s7pzuf1u, [data-measure="card-headline"]')
      const body = el.querySelector('.s7pzuf2i, [data-measure="card-body"]')
      const cta = el.querySelector('.s7pzuf2m, [data-measure="card-cta"]')
      const playIcon = el.querySelector('.s7pzuf2s, [data-measure="card-play"]')
      return {
        root: pick(el),
        picture: picture ? { maskImage: getComputedStyle(picture).maskImage?.slice(0, 180), opacity: getComputedStyle(picture).opacity, objectPosition: getComputedStyle(picture).objectPosition } : null,
        img: img ? { rect: r(img), objectFit: getComputedStyle(img).objectFit, objectPosition: getComputedStyle(img).objectPosition } : null,
        textBlock: pick(textBlock),
        eyebrow: eyebrow ? { text: eyebrow.textContent?.trim(), ...pick(eyebrow) } : null,
        headline: headline ? { text: headline.textContent?.trim(), ...pick(headline) } : null,
        body: body ? { text: body.textContent?.trim(), ...pick(body) } : null,
        cta: cta ? { text: cta.textContent?.trim(), ...pick(cta) } : null,
        playIcon: pick(playIcon),
      }
    }

    const q = (selStr) => (selStr ? document.querySelector(selStr) : null)
    const qa = (selStr) => (selStr ? Array.from(document.querySelectorAll(selStr)) : [])

    const projectItems = qa(s.mtdCarouselItems)
    const servicesCards = qa(s.servicesCards)

    // For live site, featured card might be 1st or 2nd visible button inside _158v410
    let featuredEl = q(s.mtdFeaturedCard)
    if (!featuredEl || featuredEl.getBoundingClientRect().width === 0) {
      const wrap = q(s.mtdCardsWrap)
      if (wrap) {
        featuredEl = Array.from(wrap.children).find(
          (c) => (c.tagName === 'BUTTON' || c.tagName === 'A') && c.getBoundingClientRect().width > 0
        )
      }
    }

    return {
      viewport: { width: window.innerWidth, height: window.innerHeight },
      scrollHeight: document.documentElement.scrollHeight,
      cursorGlow: pick(q(s.cursorGlow)),
      navCtaWrap: pick(q(s.navCtaWrap)),
      navCtaBtn: pick(q(s.navCtaBtn)),
      heroRoot: pick(q(s.heroRoot)),
      heroChevron: pick(q(s.heroChevron)),
      mtdRoot: pick(q(s.mtdRoot)),
      mtdScene: pick(q(s.mtdScene)),
      mtdBgWrap: pick(q(s.mtdBgWrap)),
      mtdContent: pick(q(s.mtdContent)),
      mtdTextBlock: pick(q(s.mtdTextBlock)),
      mtdEyebrow: pick(q(s.mtdEyebrow)),
      mtdTitle: pick(q(s.mtdTitle)),
      mtdPlayBtn: pick(q(s.mtdPlayBtn)),
      mtdCardsWrap: pick(q(s.mtdCardsWrap)),
      mtdFeaturedCard: inspectCard(featuredEl),
      mtdCarousel: pick(q(s.mtdCarousel)),
      mtdCarouselTrack: pick(q(s.mtdCarouselTrack)),
      mtdCarouselItems: projectItems.map((item) => ({
        item: pick(item),
        card: inspectCard(item.querySelector('button, a') || item.firstElementChild),
      })),
      mtdPagination: pick(q(s.mtdPagination)),
      servicesRoot: pick(q(s.servicesRoot)),
      servicesVideoWrap: pick(q(s.servicesVideoWrap)),
      servicesGlow: pick(q(s.servicesGlow)),
      servicesCardsWrap: pick(q(s.servicesCardsWrap)),
      servicesCards: servicesCards.map((c) => inspectCard(c)),
    }
  }, sel)

  // Sample every scrollStep px through Hero exit + Meet the Developer + Services
  const maxSampleY = Math.min(
    baseMetrics.scrollHeight - vp.height,
    (baseMetrics.servicesCardsWrap?.rect?.y || vp.height * 6) + (baseMetrics.servicesCardsWrap?.rect?.h || vp.height)
  )

  const scrollSamples = []
  // Use finer 50px step for Hero + Scene transition, then 150px through the rest unless scrollStep is specified
  for (let y = 0; y <= maxSampleY; y += y < vp.height * 2 ? opts.scrollStep : opts.scrollStep * 3) {
    await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y)
    await page.waitForTimeout(30)
    const sample = await page.evaluate((s) => {
      const q = (selStr) => (selStr ? document.querySelector(selStr) : null)
      const snap = (el) => {
        if (!el) return null
        const cs = getComputedStyle(el)
        const b = el.getBoundingClientRect()
        return {
          vy: Math.round(b.y),
          w: Math.round(b.width),
          h: Math.round(b.height),
          op: Math.round(parseFloat(cs.opacity) * 1000) / 1000,
          vis: cs.visibility,
          tr: cs.transform,
          flt: cs.filter,
          pe: cs.pointerEvents,
        }
      }
      return {
        y: Math.round(window.scrollY),
        hero: snap(q(s.heroRoot)),
        chevron: snap(q(s.heroChevron)),
        navCta: snap(q(s.navCtaWrap)),
        glow: snap(q(s.cursorGlow)),
        mtdBg: snap(q(s.mtdBgWrap)),
        mtdContent: snap(q(s.mtdContent)),
        mtdText: snap(q(s.mtdTextBlock)),
        mtdPlay: snap(q(s.mtdPlayBtn)),
        svcVid: snap(q(s.servicesVideoWrap)),
        svcGlow: snap(q(s.servicesGlow)),
      }
    }, sel)
    scrollSamples.push(sample)
  }

  // Optional screenshots at key scroll landmarks for 1440 and 375
  if (opts.screenshots && (vp.label === '1440' || vp.label === '375')) {
    fs.mkdirSync(opts.screenshots, { recursive: true })
    const landmarks = [
      { name: '01-hero-mid', y: Math.round(vp.height * 0.45) },
      { name: '02-mtd-scene', y: Math.round((baseMetrics.mtdScene?.rect?.y || vp.height) + vp.height * 0.95) },
      { name: '03-mtd-cards', y: Math.round((baseMetrics.mtdCardsWrap?.rect?.y || vp.height * 3) + 60) },
      { name: '04-services-vid', y: Math.round((baseMetrics.servicesVideoWrap?.rect?.y || vp.height * 4) + vp.height * 0.9) },
      { name: '05-services-cards', y: Math.round((baseMetrics.servicesCardsWrap?.rect?.y || vp.height * 6) - 40) },
    ]
    for (const lm of landmarks) {
      await page.evaluate((scrollY) => window.scrollTo(0, scrollY), Math.max(0, lm.y))
      await page.waitForTimeout(250)
      await page.screenshot({ path: path.join(opts.screenshots, `${vp.label}-${lm.name}.png`) })
    }
  }

  await context.close()
  return { baseMetrics, scrollSamples, errors }
}

async function main() {
  const opts = parseArgs(process.argv)
  const browser = await chromium.launch({ headless: true })
  try {
    const out = {}
    for (const spec of opts.widths) {
      const vp = parseViewport(spec)
      console.log(`Measuring ${vp.label}...`)
      out[vp.label] = await measureViewport(browser, opts.url, vp, opts)
    }
    const json = JSON.stringify(out, null, 2)
    if (opts.out) {
      fs.mkdirSync(path.dirname(opts.out), { recursive: true })
      fs.writeFileSync(opts.out, json, 'utf8')
      console.log(`Saved report to ${opts.out}`)
    } else {
      console.log(json)
    }
  } finally {
    await browser.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

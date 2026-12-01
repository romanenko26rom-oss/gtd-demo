#!/usr/bin/env node
/**
 * Reusable measurement tool for Miami USA (Vice City), Highlights (Feature cards),
 * Clients (Shop), Blog (Featured News), and Footer across all 7 viewports.
 * Works on both https://www.rockstargames.com/VI and http://localhost:5173.
 *
 * Usage:
 *   node tools/measure-rest.mjs <url> [--widths=375,768,1024,1440,1920,2560,844x390] [--out=.measure/rest-live.json] [--screenshots=.measure/rest-live-shots]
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
    scrollStep: 150,
  }
  for (const arg of argv.slice(2)) {
    if (!arg.startsWith('--') && !args.url) args.url = arg
    else if (arg.startsWith('--widths=')) args.widths = arg.slice(9).split(',').filter(Boolean)
    else if (arg.startsWith('--out=')) args.out = arg.slice(6)
    else if (arg.startsWith('--screenshots=')) args.screenshots = arg.slice(14)
    else if (arg.startsWith('--wait=')) args.wait = Number(arg.slice(7)) || 0
    else if (arg.startsWith('--scroll-step=')) args.scrollStep = Number(arg.slice(14)) || 150
  }
  if (!args.url) {
    console.error('Usage: node tools/measure-rest.mjs <url> [options]')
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

  await page.evaluate(() => {
    const rejectBtn = document.querySelector('#onetrust-reject-all-handler, #onetrust-accept-btn-handler')
    if (rejectBtn) rejectBtn.click()
    const otSdk = document.querySelector('#onetrust-consent-sdk')
    if (otSdk) otSdk.remove()
  })
  await page.waitForTimeout(300)

  const sel = isLive
    ? {
        cursorGlow: '._1637kzg7',
        miamiRoot: '.n5j5p63',
        miamiVideoWrap: '.n5j5p66',
        miamiContent: '.n5j5p6a',
        miamiTitle: '.n5j5p6d',
        miamiBio: '.n5j5p6e',
        highlightsRoot: '._15id12y0',
        highlightsGrid: '._15id12y1',
        highlightsCards: '._15id12y1 > button, ._15id12y1 > a',
        clientsRoot: '._82fiuk0',
        clientsHeader: '._82fiuk3',
        clientsTitle: '._82fiuk4',
        clientsViewAll: '._82fiuk5',
        clientsCarousel: '._82fiuk8',
        clientsTrack: '._82fiuk9',
        clientsItems: '._82fiuka',
        clientsPagination: '._82fiukb',
        blogRoot: '._10vlklc0',
        blogHeader: '._10vlklc1',
        blogTitle: '._10vlklc2',
        blogViewAll: '._10vlklc1 > a, ._10vlklc1 > button',
        blogCarousel: '._10vlklc3',
        blogTrack: '._10vlklc6',
        blogItems: '._10vlklc7',
        blogCards: '._1af9x9y0',
        blogPagination: '._10vlklc8',
        footerRoot: '.jjnta20',
        footerInner: '.jjnta25',
        footerLogoWrap: '.jjnta2b',
        footerLogo: '.jjnta2g',
        footerMain: '.jjnta2j',
        footerPill: '._18g0m2t0',
        footerPillTitle: '._18g0m2t1',
        footerPillText: '._18g0m2t2',
        footerNav: '.jjnta2w',
        footerSocials: '.jjnta2x',
        footerSocialLink: '.jjnta2y',
        footerLinks: '.jjnta2z',
        footerLinkItem: '.jjnta210',
        footerBadge: '.vne2sz0',
        footerBadgeRow: '.vne2sz3',
        footerBadgeText: '.vne2sz7',
      }
    : {
        cursorGlow: '[data-measure="cursor-glow"]',
        miamiRoot: '[data-measure="miami-root"]',
        miamiVideoWrap: '[data-measure="miami-video-wrap"]',
        miamiContent: '[data-measure="miami-content"]',
        miamiTitle: '[data-measure="miami-title"]',
        miamiBio: '[data-measure="miami-bio"]',
        highlightsRoot: '[data-measure="highlights-root"]',
        highlightsGrid: '[data-measure="highlights-grid"]',
        highlightsCards: '[data-measure="highlights-card"]',
        clientsRoot: '[data-measure="clients-root"]',
        clientsHeader: '[data-measure="clients-header"]',
        clientsTitle: '[data-measure="clients-title"]',
        clientsViewAll: '[data-measure="clients-view-all"]',
        clientsCarousel: '[data-measure="clients-carousel"]',
        clientsTrack: '[data-measure="clients-track"]',
        clientsItems: '[data-measure="clients-item"]',
        clientsPagination: '[data-measure="clients-pagination"]',
        blogRoot: '[data-measure="blog-root"]',
        blogHeader: '[data-measure="blog-header"]',
        blogTitle: '[data-measure="blog-title"]',
        blogViewAll: '[data-measure="blog-view-all"]',
        blogCarousel: '[data-measure="blog-carousel"]',
        blogTrack: '[data-measure="blog-track"]',
        blogItems: '[data-measure="blog-item"]',
        blogCards: '[data-measure="blog-card"]',
        blogPagination: '[data-measure="blog-pagination"]',
        footerRoot: '[data-measure="footer-root"]',
        footerInner: '[data-measure="footer-inner"]',
        footerLogoWrap: '[data-measure="footer-logo-wrap"]',
        footerLogo: '[data-measure="footer-logo"]',
        footerMain: '[data-measure="footer-main"]',
        footerPill: '[data-measure="footer-pill"]',
        footerPillTitle: '[data-measure="footer-pill-title"]',
        footerPillText: '[data-measure="footer-pill-text"]',
        footerNav: '[data-measure="footer-nav"]',
        footerSocials: '[data-measure="footer-socials"]',
        footerSocialLink: '[data-measure="footer-social-link"]',
        footerLinks: '[data-measure="footer-links"]',
        footerLinkItem: '[data-measure="footer-link-item"]',
        footerBadge: '[data-measure="footer-badge"]',
        footerBadgeRow: '[data-measure="footer-badge-row"]',
        footerBadgeText: '[data-measure="footer-badge-text"]',
      }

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
        paddingTop: cs.paddingTop,
        paddingBottom: cs.paddingBottom,
        margin: cs.margin,
        marginTop: cs.marginTop,
        gap: cs.gap,
        rowGap: cs.rowGap,
        columnGap: cs.columnGap,
        borderRadius: cs.borderRadius,
        borderWidth: cs.borderWidth,
        borderColor: cs.borderColor,
        aspectRatio: cs.aspectRatio,
        backgroundColor: cs.backgroundColor,
        backgroundImage: cs.backgroundImage?.slice(0, 220),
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
        gridColumn: cs.gridColumn,
        opacity: cs.opacity,
        visibility: cs.visibility,
        maxWidth: cs.maxWidth,
        minHeight: cs.minHeight,
      }
    }

    const inspectPromoCard = (el) => {
      if (!el) return null
      const textBlock = el.querySelector('.s7pzuf19, [data-measure="card-text"]')
      const eyebrow = el.querySelector('.s7pzuf1q, [data-measure="card-eyebrow"]')
      const headline = el.querySelector('.s7pzuf1u, [data-measure="card-headline"]')
      const body = el.querySelector('.s7pzuf2i, [data-measure="card-body"]')
      const cta = el.querySelector('.s7pzuf2m, [data-measure="card-cta"]')
      return {
        root: pick(el),
        textBlock: pick(textBlock),
        eyebrow: eyebrow ? { text: eyebrow.textContent?.trim(), ...pick(eyebrow) } : null,
        headline: headline ? { text: headline.textContent?.trim(), ...pick(headline) } : null,
        body: body ? { text: body.textContent?.trim(), ...pick(body) } : null,
        cta: cta ? { text: cta.textContent?.trim(), ...pick(cta) } : null,
      }
    }

    const inspectBlogCard = (el) => {
      if (!el) return null
      const imgWrap = el.querySelector('._1af9x9y1, [data-measure="blog-card-media"]')
      const img = el.querySelector('._1af9x9y2, [data-measure="blog-card-img"]')
      const textGroup = el.querySelector('._1af9x9y3, [data-measure="blog-card-body"]')
      const title = el.querySelector('._1af9x9y6, [data-measure="blog-card-title"]')
      const date = el.querySelector('._1af9x9y9, [data-measure="blog-card-date"]')
      return {
        root: pick(el),
        imgWrap: pick(imgWrap),
        img: pick(img),
        textGroup: pick(textGroup),
        title: title ? { text: title.textContent?.trim(), ...pick(title) } : null,
        date: date ? { text: date.textContent?.trim(), ...pick(date) } : null,
      }
    }

    const q = (selStr) => (selStr ? document.querySelector(selStr) : null)
    const qa = (selStr) => (selStr ? Array.from(document.querySelectorAll(selStr)) : [])

    return {
      viewport: { width: window.innerWidth, height: window.innerHeight },
      scrollHeight: document.documentElement.scrollHeight,
      miamiRoot: pick(q(s.miamiRoot)),
      miamiVideoWrap: pick(q(s.miamiVideoWrap)),
      miamiContent: pick(q(s.miamiContent)),
      miamiTitle: pick(q(s.miamiTitle)),
      miamiBio: pick(q(s.miamiBio)),
      highlightsRoot: pick(q(s.highlightsRoot)),
      highlightsGrid: pick(q(s.highlightsGrid)),
      highlightsCards: qa(s.highlightsCards).map((el) => inspectPromoCard(el)),
      clientsRoot: pick(q(s.clientsRoot)),
      clientsHeader: pick(q(s.clientsHeader)),
      clientsTitle: pick(q(s.clientsTitle)),
      clientsViewAll: pick(q(s.clientsViewAll)),
      clientsCarousel: pick(q(s.clientsCarousel)),
      clientsTrack: pick(q(s.clientsTrack)),
      clientsItems: qa(s.clientsItems).map((item) => ({
        item: pick(item),
        card: inspectPromoCard(item.querySelector('button, a') || item.firstElementChild),
      })),
      clientsPagination: pick(q(s.clientsPagination)),
      blogRoot: pick(q(s.blogRoot)),
      blogHeader: pick(q(s.blogHeader)),
      blogTitle: pick(q(s.blogTitle)),
      blogViewAll: pick(q(s.blogViewAll)),
      blogCarousel: pick(q(s.blogCarousel)),
      blogTrack: pick(q(s.blogTrack)),
      blogItems: qa(s.blogItems).map((el) => pick(el)),
      blogCards: qa(s.blogCards).map((el) => inspectBlogCard(el)),
      blogPagination: pick(q(s.blogPagination)),
      footerRoot: pick(q(s.footerRoot)),
      footerInner: pick(q(s.footerInner)),
      footerLogoWrap: pick(q(s.footerLogoWrap)),
      footerLogo: pick(q(s.footerLogo)),
      footerMain: pick(q(s.footerMain)),
      footerPill: pick(q(s.footerPill)),
      footerPillTitle: pick(q(s.footerPillTitle)),
      footerPillText: pick(q(s.footerPillText)),
      footerNav: pick(q(s.footerNav)),
      footerSocials: pick(q(s.footerSocials)),
      footerSocialLink: pick(q(s.footerSocialLink)),
      footerLinks: pick(q(s.footerLinks)),
      footerLinkItem: pick(q(s.footerLinkItem)),
      footerBadge: pick(q(s.footerBadge)),
      footerBadgeRow: pick(q(s.footerBadgeRow)),
      footerBadgeText: pick(q(s.footerBadgeText)),
    }
  }, sel)

  // Scroll samples from Miami start to page bottom
  const startY = Math.max(0, Math.round((baseMetrics.miamiRoot?.rect?.y || 0) - vp.height * 0.5))
  const endY = Math.max(startY, baseMetrics.scrollHeight - vp.height)
  const scrollSamples = []
  for (let y = startY; y <= endY; y += opts.scrollStep) {
    await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y)
    await page.waitForTimeout(25)
    const sample = await page.evaluate((s) => {
      const q = (selStr) => (selStr ? document.querySelector(selStr) : null)
      const snap = (el) => {
        if (!el) return null
        const cs = getComputedStyle(el)
        const b = el.getBoundingClientRect()
        return {
          vy: Math.round(b.y),
          op: Math.round(parseFloat(cs.opacity) * 1000) / 1000,
          vis: cs.visibility,
          bgImg: cs.backgroundImage?.slice(0, 90),
          mask: (cs.maskImage || cs.webkitMaskImage || '').slice(0, 110),
          flt: cs.filter,
        }
      }
      return {
        y: Math.round(window.scrollY),
        glow: snap(q(s.cursorGlow)),
        miamiVid: snap(q(s.miamiVideoWrap)),
        miamiContent: snap(q(s.miamiContent)),
      }
    }, sel)
    scrollSamples.push(sample)
  }

  // Optional screenshots at key landmarks for 1440 and 375
  if (opts.screenshots && (vp.label === '1440' || vp.label === '375')) {
    fs.mkdirSync(opts.screenshots, { recursive: true })
    const landmarks = [
      { name: '01-miami-video', y: Math.round((baseMetrics.miamiRoot?.rect?.y || 0) + vp.height * 1.1) },
      { name: '02-miami-bio', y: Math.round((baseMetrics.miamiContent?.rect?.y || 0) - vp.height * 0.35) },
      { name: '03-highlights', y: Math.round((baseMetrics.highlightsRoot?.rect?.y || 0) + 40) },
      { name: '04-clients', y: Math.round((baseMetrics.clientsRoot?.rect?.y || 0) - 40) },
      { name: '05-blog', y: Math.round((baseMetrics.blogRoot?.rect?.y || 0) - 40) },
      { name: '06-footer', y: Math.max(0, baseMetrics.scrollHeight - vp.height) },
    ]
    for (const lm of landmarks) {
      await page.evaluate((scrollY) => window.scrollTo(0, scrollY), Math.max(0, lm.y))
      await page.waitForTimeout(300)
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

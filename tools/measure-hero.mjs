#!/usr/bin/env node
/**
 * Measures the Navbar and Hero DOM tree, computed styles, CSS rules, and bounding boxes
 * across all required viewport widths. Reusable for both the live site and localhost.
 *
 * Usage:
 *   node tools/measure-hero.mjs <url> [--widths=375,768,1024,1440,1920,2560,844x390] [--out=.measure/hero-live.json] [--screenshot=.measure/hero-live]
 */

import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright-core'

function parseArgs(argv) {
  const args = {
    url: null,
    widths: ['375', '768', '1024', '1440', '1920', '2560', '844x390'],
    out: null,
    screenshot: null,
    wait: 3500,
    hidePromo: false,
  }
  for (const arg of argv.slice(2)) {
    if (!arg.startsWith('--') && !args.url) args.url = arg
    else if (arg.startsWith('--widths=')) args.widths = arg.slice('--widths='.length).split(',').filter(Boolean)
    else if (arg.startsWith('--out=')) args.out = arg.slice('--out='.length)
    else if (arg.startsWith('--screenshot=')) args.screenshot = arg.slice('--screenshot='.length)
    else if (arg.startsWith('--wait=')) args.wait = Number(arg.slice('--wait='.length)) || 0
    else if (arg === '--hide-promo') args.hidePromo = true
  }
  if (!args.url) {
    console.error('Usage: node tools/measure-hero.mjs <url> [options]')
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

async function measureAtViewport(browser, url, vp, opts) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 2,
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  })
  const page = await context.newPage()
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 })
  try {
    await page.waitForLoadState('networkidle', { timeout: 15000 })
  } catch {
    // ignore background requests
  }
  if (opts.wait > 0) await page.waitForTimeout(opts.wait)

  // Dismiss cookie banner if present so screenshots and hit targets are clear
  await page.evaluate(() => {
    const rejectBtn = document.querySelector('#onetrust-reject-all-handler, #onetrust-accept-btn-handler')
    if (rejectBtn) rejectBtn.click()
    const otSdk = document.querySelector('#onetrust-consent-sdk')
    if (otSdk) otSdk.remove()
  })
  await page.waitForTimeout(300)

  const data = await page.evaluate(async () => {
    await document.fonts.ready

    const pickStyles = (el) => {
      const cs = getComputedStyle(el)
      return {
        display: cs.display,
        position: cs.position,
        top: cs.top,
        left: cs.left,
        right: cs.right,
        bottom: cs.bottom,
        zIndex: cs.zIndex,
        width: cs.width,
        height: cs.height,
        minHeight: cs.minHeight,
        maxWidth: cs.maxWidth,
        maxHeight: cs.maxHeight,
        aspectRatio: cs.aspectRatio,
        margin: cs.margin,
        padding: cs.padding,
        gap: cs.gap,
        rowGap: cs.rowGap,
        columnGap: cs.columnGap,
        flexDirection: cs.flexDirection,
        alignItems: cs.alignItems,
        justifyContent: cs.justifyContent,
        gridTemplateColumns: cs.gridTemplateColumns,
        gridTemplateRows: cs.gridTemplateRows,
        backgroundColor: cs.backgroundColor,
        backgroundImage: cs.backgroundImage,
        color: cs.color,
        fontFamily: cs.fontFamily,
        fontSize: cs.fontSize,
        fontWeight: cs.fontWeight,
        lineHeight: cs.lineHeight,
        letterSpacing: cs.letterSpacing,
        textTransform: cs.textTransform,
        textAlign: cs.textAlign,
        borderRadius: cs.borderRadius,
        border: cs.border,
        boxShadow: cs.boxShadow,
        backdropFilter: cs.backdropFilter,
        opacity: cs.opacity,
        transform: cs.transform,
        overflow: cs.overflow,
        objectFit: cs.objectFit,
        objectPosition: cs.objectPosition,
        pointerEvents: cs.pointerEvents,
        visibility: cs.visibility,
      }
    }

    const rectOf = (el) => {
      const r = el.getBoundingClientRect()
      return {
        x: Math.round(r.x * 100) / 100,
        y: Math.round(r.y * 100) / 100,
        w: Math.round(r.width * 100) / 100,
        h: Math.round(r.height * 100) / 100,
        right: Math.round(r.right * 100) / 100,
        bottom: Math.round(r.bottom * 100) / 100,
      }
    }

    // Walk top-level visible elements inside the first ~1400px of viewport (navbar + hero)
    const dumpTree = (el, depth = 0, maxDepth = 7) => {
      if (!el || depth > maxDepth) return null
      const tag = el.tagName?.toLowerCase()
      if (!tag || ['script', 'style', 'noscript', 'link', 'meta'].includes(tag)) return null
      const r = rectOf(el)
      // Skip things far below hero (keep fixed elements like navbar and anything near top)
      const cs = getComputedStyle(el)
      if (cs.position !== 'fixed' && r.y > window.innerHeight * 2.2 && depth > 1) return null

      const textDirect = Array.from(el.childNodes)
        .filter((n) => n.nodeType === 3)
        .map((n) => n.textContent.trim())
        .filter(Boolean)
        .join(' ')

      const node = {
        tag,
        id: el.id || undefined,
        role: el.getAttribute('role') || undefined,
        ariaLabel: el.getAttribute('aria-label') || undefined,
        className: typeof el.className === 'string' ? el.className.slice(0, 120) : undefined,
        text: textDirect || undefined,
        href: el.getAttribute('href') || undefined,
        src: tag === 'img' ? (el.currentSrc || el.getAttribute('src') || '').slice(-80) : undefined,
        natural: tag === 'img' ? [el.naturalWidth, el.naturalHeight] : undefined,
        svgViewBox: tag === 'svg' ? el.getAttribute('viewBox') : undefined,
        rect: r,
        styles: pickStyles(el),
      }

      if (tag !== 'svg' && depth < maxDepth) {
        const children = Array.from(el.children)
          .map((c) => dumpTree(c, depth + 1, maxDepth))
          .filter(Boolean)
        if (children.length) node.children = children
      }
      return node
    }

    // Find promo banner height if present
    const promoVar = getComputedStyle(document.documentElement).getPropertyValue('--promo-banner-height').trim()

    return {
      viewport: { width: window.innerWidth, height: window.innerHeight },
      scrollHeight: document.documentElement.scrollHeight,
      promoVar,
      tree: dumpTree(document.body, 0, 10),
    }
  })

  if (opts.screenshot) {
    fs.mkdirSync(path.dirname(opts.screenshot), { recursive: true })
    await page.screenshot({ path: `${opts.screenshot}-${vp.label}.png`, fullPage: false })
  }

  await context.close()
  return data
}

async function main() {
  const opts = parseArgs(process.argv)
  const browser = await chromium.launch({ headless: true })
  try {
    const results = {}
    for (const spec of opts.widths) {
      const vp = parseViewport(spec)
      results[vp.label] = await measureAtViewport(browser, opts.url, vp, opts)
    }
    const out = JSON.stringify(results, null, 2)
    if (opts.out) {
      fs.mkdirSync(path.dirname(opts.out), { recursive: true })
      fs.writeFileSync(opts.out, out, 'utf8')
      console.log(`Saved ${opts.out}`)
    } else {
      console.log(out)
    }
  } finally {
    await browser.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

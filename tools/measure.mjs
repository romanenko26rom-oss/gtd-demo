#!/usr/bin/env node
/**
 * Reusable measurement tool for comparing the live GTA VI site and localhost.
 *
 * Usage:
 *   node tools/measure.mjs <url> [--widths=375,768,1024,1440,1920,2560] [--selectors=html,body] [--scroll-step=0] [--out=.measure/report.json] [--screenshot=.measure/shot]
 *
 * Options:
 *   --widths        Comma-separated viewport widths (default: 1440). Supports WxH (e.g. 844x390) or W (default height 900, 812 for <=430).
 *   --selectors     Comma-separated CSS selectors to inspect (default: html,body).
 *   --scroll-step   If > 0, sample bounding boxes & computed styles every N px of scroll (default: 0, no scroll sweep).
 *   --out           Path to write JSON report (default: stdout).
 *   --screenshot    Prefix path for screenshots (writes <prefix>-<width>.png).
 *   --wait          Extra milliseconds to wait after networkidle/load (default: 2000).
 *   --dump-head     Include head meta, favicon links, font-face rules, and loaded document.fonts (default: true).
 */

import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright-core'

function parseArgs(argv) {
  const args = {
    url: null,
    widths: ['1440'],
    selectors: ['html', 'body'],
    scrollStep: 0,
    out: null,
    screenshot: null,
    wait: 2000,
    dumpHead: true,
  }

  for (const arg of argv.slice(2)) {
    if (!arg.startsWith('--') && !args.url) {
      args.url = arg
    } else if (arg.startsWith('--widths=')) {
      args.widths = arg.slice('--widths='.length).split(',').filter(Boolean)
    } else if (arg.startsWith('--selectors=')) {
      args.selectors = arg.slice('--selectors='.length).split(',').filter(Boolean)
    } else if (arg.startsWith('--scroll-step=')) {
      args.scrollStep = Number(arg.slice('--scroll-step='.length)) || 0
    } else if (arg.startsWith('--out=')) {
      args.out = arg.slice('--out='.length)
    } else if (arg.startsWith('--screenshot=')) {
      args.screenshot = arg.slice('--screenshot='.length)
    } else if (arg.startsWith('--wait=')) {
      args.wait = Number(arg.slice('--wait='.length)) || 0
    } else if (arg === '--no-head') {
      args.dumpHead = false
    }
  }

  if (!args.url) {
    console.error('Usage: node tools/measure.mjs <url> [options]')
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
  const height = width <= 430 ? 812 : width <= 768 ? 1024 : 900
  return { width, height, label: String(width) }
}

const STYLE_PROPS = [
  'backgroundColor',
  'backgroundImage',
  'color',
  'colorScheme',
  'fontFamily',
  'fontSize',
  'fontWeight',
  'lineHeight',
  'letterSpacing',
  'textRendering',
  'webkitFontSmoothing',
  'overflowX',
  'overflowY',
  'margin',
  'padding',
  'display',
  'position',
  'width',
  'height',
  'maxWidth',
  'opacity',
  'transform',
]

async function measureViewport(browser, url, vp, opts) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 2,
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  })
  const page = await context.newPage()
  const consoleErrors = []
  const failedRequests = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  })
  page.on('pageerror', (err) => consoleErrors.push(err.message))
  page.on('requestfailed', (req) => {
    failedRequests.push({ url: req.url(), error: req.failure()?.errorText })
  })

  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 })
  try {
    await page.waitForLoadState('networkidle', { timeout: 15000 })
  } catch {
    // Some sites keep background requests open; continue after wait
  }
  if (opts.wait > 0) {
    await page.waitForTimeout(opts.wait)
  }

  const snapshot = await page.evaluate(
    async ({ selectors, styleProps, dumpHead }) => {
      await document.fonts.ready

      const getElMetrics = (sel) => {
        const nodes = Array.from(document.querySelectorAll(sel))
        return nodes.slice(0, 10).map((el, index) => {
          const cs = getComputedStyle(el)
          const rect = el.getBoundingClientRect()
          const styles = {}
          for (const prop of styleProps) {
            styles[prop] = cs[prop]
          }
          return {
            index,
            tag: el.tagName.toLowerCase(),
            id: el.id || null,
            className: typeof el.className === 'string' ? el.className : null,
            rect: {
              x: Math.round(rect.x * 100) / 100,
              y: Math.round(rect.y * 100) / 100,
              width: Math.round(rect.width * 100) / 100,
              height: Math.round(rect.height * 100) / 100,
            },
            styles,
          }
        })
      }

      const elements = {}
      for (const sel of selectors) {
        elements[sel] = getElMetrics(sel)
      }

      let head = null
      if (dumpHead) {
        const links = Array.from(document.querySelectorAll('head link')).map((l) => ({
          rel: l.getAttribute('rel'),
          href: l.getAttribute('href'),
          type: l.getAttribute('type'),
          sizes: l.getAttribute('sizes'),
          as: l.getAttribute('as'),
        }))
        const metas = Array.from(document.querySelectorAll('head meta')).map((m) => ({
          name: m.getAttribute('name'),
          property: m.getAttribute('property'),
          content: m.getAttribute('content'),
        }))
        const loadedFonts = Array.from(document.fonts).map((f) => ({
          family: f.family,
          weight: f.weight,
          style: f.style,
          status: f.status,
          unicodeRange: f.unicodeRange,
        }))

        const fontFaces = []
        const rootVars = {}
        for (const sheet of Array.from(document.styleSheets)) {
          let rules
          try {
            rules = sheet.cssRules
          } catch {
            continue
          }
          for (const rule of Array.from(rules)) {
            if (rule instanceof CSSFontFaceRule) {
              fontFaces.push({
                fontFamily: rule.style.fontFamily,
                fontWeight: rule.style.fontWeight,
                fontStyle: rule.style.fontStyle,
                fontDisplay: rule.style.fontDisplay,
                src: rule.style.src?.slice(0, 200),
              })
            } else if (
              rule instanceof CSSStyleRule &&
              (rule.selectorText === ':root' || rule.selectorText === 'html' || rule.selectorText === 'body')
            ) {
              for (const prop of Array.from(rule.style)) {
                if (prop.startsWith('--') || prop.includes('background') || prop.includes('font') || prop === 'color') {
                  rootVars[`${rule.selectorText}::${prop}`] = rule.style.getPropertyValue(prop).trim()
                }
              }
            }
          }
        }

        head = {
          title: document.title,
          links,
          metas,
          loadedFonts,
          fontFaces,
          rootVars,
        }
      }

      return {
        url: location.href,
        viewport: { width: window.innerWidth, height: window.innerHeight },
        documentSize: {
          scrollWidth: document.documentElement.scrollWidth,
          scrollHeight: document.documentElement.scrollHeight,
        },
        elements,
        head,
      }
    },
    { selectors: opts.selectors, styleProps: STYLE_PROPS, dumpHead: opts.dumpHead }
  )

  const scrollSamples = []
  if (opts.scrollStep > 0) {
    const maxScroll = Math.max(0, snapshot.documentSize.scrollHeight - vp.height)
    for (let y = 0; y <= maxScroll; y += opts.scrollStep) {
      await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y)
      await page.waitForTimeout(50)
      const sample = await page.evaluate((selectors) => {
        const boxes = {}
        for (const sel of selectors) {
          const el = document.querySelector(sel)
          if (!el) continue
          const r = el.getBoundingClientRect()
          const cs = getComputedStyle(el)
          boxes[sel] = {
            x: Math.round(r.x * 100) / 100,
            y: Math.round(r.y * 100) / 100,
            w: Math.round(r.width * 100) / 100,
            h: Math.round(r.height * 100) / 100,
            opacity: cs.opacity,
            transform: cs.transform,
          }
        }
        return { scrollY: window.scrollY, boxes }
      }, opts.selectors)
      scrollSamples.push(sample)
    }
  }

  if (opts.screenshot) {
    const dir = path.dirname(opts.screenshot)
    fs.mkdirSync(dir, { recursive: true })
    await page.screenshot({ path: `${opts.screenshot}-${vp.label}.png`, fullPage: false })
  }

  await context.close()
  return { ...snapshot, scrollSamples, consoleErrors, failedRequests }
}

async function main() {
  const opts = parseArgs(process.argv)
  const browser = await chromium.launch({ headless: true })
  try {
    const results = {}
    for (const spec of opts.widths) {
      const vp = parseViewport(spec)
      results[vp.label] = await measureViewport(browser, opts.url, vp, opts)
    }
    const json = JSON.stringify(results, null, 2)
    if (opts.out) {
      fs.mkdirSync(path.dirname(opts.out), { recursive: true })
      fs.writeFileSync(opts.out, json, 'utf8')
      console.log(`Wrote measurement report to ${opts.out}`)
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

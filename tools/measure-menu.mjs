#!/usr/bin/env node
/**
 * Measures the Navigation Menu overlay (closed button, open drawer, left panel, logo,
 * close button, menu items, header/footer) on a target URL across all 7 required viewports.
 *
 * Usage:
 *   node tools/measure-menu.mjs --url=https://www.rockstargames.com/VI --out=.measure/menu-live.json --shots=.measure/menu-live-shots
 *   node tools/measure-menu.mjs --url=http://localhost:5173 --out=.measure/menu-local.json --shots=.measure/menu-local-shots
 */

import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright-core'

const url =
  process.argv.find((a) => a.startsWith('--url='))?.slice(6) ||
  'https://www.rockstargames.com/VI'
const outFile =
  process.argv.find((a) => a.startsWith('--out='))?.slice(6) ||
  '.measure/menu-live.json'
const shotsDir =
  process.argv.find((a) => a.startsWith('--shots='))?.slice(8) || ''
const captureFrames = process.argv.includes('--frames')

const VIEWPORTS = [
  { name: '375', width: 375, height: 812 },
  { name: '844x390', width: 844, height: 390 },
  { name: '768', width: 768, height: 1024 },
  { name: '1024', width: 1024, height: 768 },
  { name: '1440', width: 1440, height: 900 },
  { name: '1920', width: 1920, height: 1080 },
  { name: '2560', width: 2560, height: 1440 },
]

if (shotsDir) fs.mkdirSync(shotsDir, { recursive: true })
fs.mkdirSync(path.dirname(outFile), { recursive: true })

const browser = await chromium.launch({ headless: true })

async function measureViewport(vp) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  })
  const page = await context.newPage()
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  try {
    await page.waitForLoadState('networkidle', { timeout: 15000 })
  } catch {
    // ignore long-lived connections
  }
  // Wait for loader/hero intro to settle
  await page.waitForTimeout(5000)

  // Dismiss cookie banner if present on live site
  await page.evaluate(() => {
    const rejectBtn = document.querySelector(
      '#onetrust-reject-all-handler, #onetrust-accept-btn-handler'
    )
    if (rejectBtn) rejectBtn.click()
    const otSdk = document.querySelector('#onetrust-consent-sdk')
    if (otSdk) otSdk.remove()
  })
  await page.waitForTimeout(300)

  const readEl = (el) => {
    if (!el) return null
    const r = el.getBoundingClientRect()
    const cs = getComputedStyle(el)
    return {
      tag: el.tagName.toLowerCase(),
      className: typeof el.className === 'string' ? el.className : '',
      ariaLabel: el.getAttribute('aria-label'),
      text: el.textContent?.trim().slice(0, 120),
      rect: {
        x: Math.round(r.x * 100) / 100,
        y: Math.round(r.y * 100) / 100,
        w: Math.round(r.width * 100) / 100,
        h: Math.round(r.height * 100) / 100,
        right: Math.round(r.right * 100) / 100,
        bottom: Math.round(r.bottom * 100) / 100,
      },
      styles: {
        position: cs.position,
        display: cs.display,
        top: cs.top,
        right: cs.right,
        left: cs.left,
        bottom: cs.bottom,
        width: cs.width,
        height: cs.height,
        padding: cs.padding,
        margin: cs.margin,
        gap: cs.gap,
        zIndex: cs.zIndex,
        opacity: cs.opacity,
        color: cs.color,
        backgroundColor: cs.backgroundColor,
        backgroundImage: cs.backgroundImage,
        borderRadius: cs.borderRadius,
        backdropFilter: cs.backdropFilter,
        filter: cs.filter,
        fontFamily: cs.fontFamily,
        fontSize: cs.fontSize,
        fontWeight: cs.fontWeight,
        lineHeight: cs.lineHeight,
        letterSpacing: cs.letterSpacing,
        textTransform: cs.textTransform,
        transform: cs.transform,
        gridTemplateColumns: cs.gridTemplateColumns,
        gridTemplateRows: cs.gridTemplateRows,
        gridTemplateAreas: cs.gridTemplateAreas,
      },
    }
  }

  // Measure closed menu trigger button
  const closedInfo = await page.evaluate(() => {
    const btn =
      document.querySelector('[data-measure="nav-menu-btn"]') ||
      document.querySelector('button.g0abma3')
    if (!btn) return null
    const bars = Array.from(btn.querySelectorAll('.nav-menu-bar, .g0abma8'))
    const r = btn.getBoundingClientRect()
    const cs = getComputedStyle(btn)
    return {
      rect: { x: r.x, y: r.y, w: r.width, h: r.height },
      color: cs.color,
      bg: cs.backgroundColor,
      bars: bars.map((b) => {
        const br = b.getBoundingClientRect()
        const bcs = getComputedStyle(b)
        return {
          rect: { x: br.x, y: br.y, w: br.width, h: br.height },
          transform: bcs.transform,
        }
      }),
    }
  })

  // Click menu button to open
  const triggerSel = '[data-measure="nav-menu-btn"], button.g0abma3'
  await page.locator(triggerSel).first().click()

  if (captureFrames && shotsDir && vp.name === '1440') {
    const framesDir = path.join(shotsDir, 'open-frames')
    fs.mkdirSync(framesDir, { recursive: true })
    for (let i = 0; i < 16; i++) {
      await page.screenshot({
        path: path.join(framesDir, `open_${String(i).padStart(2, '0')}.png`),
      })
      await page.waitForTimeout(70)
    }
  } else {
    await page.waitForTimeout(1150)
  }

  if (shotsDir) {
    await page.screenshot({
      path: path.join(shotsDir, `menu-${vp.name}.png`),
    })
  }

  // Measure open menu elements (supports both live classes and our data-measure attributes)
  const openInfo = await page.evaluate(() => {
    const pick = (localSel, liveSel) =>
      document.querySelector(localSel) || document.querySelector(liveSel)

    const dump = (el) => {
      if (!el) return null
      const r = el.getBoundingClientRect()
      const cs = getComputedStyle(el)
      return {
        tag: el.tagName.toLowerCase(),
        className: typeof el.className === 'string' ? el.className : '',
        text: el.textContent?.trim().slice(0, 120),
        rect: {
          x: Math.round(r.x * 100) / 100,
          y: Math.round(r.y * 100) / 100,
          w: Math.round(r.width * 100) / 100,
          h: Math.round(r.height * 100) / 100,
          right: Math.round(r.right * 100) / 100,
          bottom: Math.round(r.bottom * 100) / 100,
        },
        styles: {
          position: cs.position,
          display: cs.display,
          top: cs.top,
          right: cs.right,
          left: cs.left,
          bottom: cs.bottom,
          width: cs.width,
          height: cs.height,
          padding: cs.padding,
          margin: cs.margin,
          gap: cs.gap,
          zIndex: cs.zIndex,
          opacity: cs.opacity,
          color: cs.color,
          backgroundColor: cs.backgroundColor,
          backgroundImage: cs.backgroundImage,
          borderRadius: cs.borderRadius,
          backdropFilter: cs.backdropFilter,
          filter: cs.filter,
          fontFamily: cs.fontFamily,
          fontSize: cs.fontSize,
          fontWeight: cs.fontWeight,
          lineHeight: cs.lineHeight,
          letterSpacing: cs.letterSpacing,
          textTransform: cs.textTransform,
          transform: cs.transform,
          gridTemplateColumns: cs.gridTemplateColumns,
          gridTemplateRows: cs.gridTemplateRows,
          gridTemplateAreas: cs.gridTemplateAreas,
        },
      }
    }

    const dialog = pick('[data-measure="menu-dialog"]', '[role="dialog"]')
    const root = pick('[data-measure="menu-root"]', '._1v4b2b8a')
    const backdrop = pick('[data-measure="menu-backdrop"]', '._1v4b2b8b')
    const leftPanel = pick('[data-measure="menu-left"]', '._1v4b2b8e')
    const logo = pick('[data-measure="menu-logo"]', '._1v4b2b8u')
    const leftBottom = pick('[data-measure="menu-left-bottom"]', '._1v4b2b8h')
    const drawer = pick('[data-measure="menu-drawer"]', '._1v4b2b810')
    const closeBtn = pick('[data-measure="menu-close-btn"]', '._53slvc2')
    const closeIcon = closeBtn?.querySelector('.nav-menu-icon, .g0abma5')
    const closeBars = closeBtn
      ? Array.from(closeBtn.querySelectorAll('.nav-menu-bar, .g0abma8')).map(dump)
      : []
    const listWrap = pick('[data-measure="menu-list-wrap"]', '._1lwrtyb9')
    const listViewport = pick('[data-measure="menu-list-viewport"]', '._1lwrtybb')
    const listUl = pick('[data-measure="menu-list"]', '._1lwrtybc')
    const items = Array.from(
      document.querySelectorAll('[data-measure="menu-item"], ._1lwrtybe')
    ).map((el) => ({
      ...dump(el),
      active: el.getAttribute('data-active') === 'true' || el.getAttribute('aria-current') === 'page',
    }))
    const footer = pick('[data-measure="menu-footer"]', '._1v4b2b816')
    const mobileCta = pick('[data-measure="menu-mobile-cta"]', '._1v4b2b814')
    const banner = pick('[data-measure="demo-banner"]', '[class*="_1bkvte"]')

    // Also dump children inside drawer on live site to see header / brand bar
    const drawerChildren = drawer
      ? Array.from(drawer.children).map((c) => ({
          tag: c.tagName.toLowerCase(),
          className: typeof c.className === 'string' ? c.className : '',
          text: c.textContent?.trim().slice(0, 80),
          rect: (() => {
            const r = c.getBoundingClientRect()
            return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }
          })(),
        }))
      : []

    return {
      bodyOverflow: getComputedStyle(document.body).overflow,
      htmlOverflow: getComputedStyle(document.documentElement).overflow,
      banner: dump(banner),
      dialog: dump(dialog),
      root: dump(root),
      backdrop: dump(backdrop),
      leftPanel: dump(leftPanel),
      logo: dump(logo),
      leftBottom: dump(leftBottom),
      drawer: dump(drawer),
      drawerChildren,
      closeBtn: dump(closeBtn),
      closeIcon: dump(closeIcon),
      closeBars,
      listWrap: dump(listWrap),
      listViewport: dump(listViewport),
      listUl: dump(listUl),
      items,
      footer: dump(footer),
      mobileCta: dump(mobileCta),
    }
  })

  await context.close()
  return { viewport: vp, closed: closedInfo, open: openInfo }
}

const results = {}
for (const vp of VIEWPORTS) {
  console.log(`Measuring ${url} @ ${vp.name}...`)
  results[vp.name] = await measureViewport(vp)
}

fs.writeFileSync(outFile, JSON.stringify({ url, results }, null, 2))
console.log(`Saved measurements to ${outFile}`)
await browser.close()

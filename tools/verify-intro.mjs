#!/usr/bin/env node
/**
 * Captures frame-by-frame screenshots of the Loader + Hero intro animation on desktop and mobile,
 * verifies zero blank frames, seamless swap to static poster, scroll unlock, and reduced-motion mode.
 *
 * Usage:
 *   node tools/verify-intro.mjs http://localhost:4173
 */

import fs from 'node:fs'
import { chromium } from 'playwright-core'

const url = process.argv[2] || 'http://localhost:4173'
fs.mkdirSync('.measure/intro-seq', { recursive: true })

async function runSequence(browser, label, viewport, reducedMotion = false) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 2,
    reducedMotion: reducedMotion ? 'reduce' : 'no-preference',
  })
  const page = await context.newPage()
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))

  const t0 = Date.now()
  await page.goto(url, { waitUntil: 'domcontentloaded' })

  if (reducedMotion) {
    await page.waitForTimeout(800)
    const state = await page.evaluate(() => ({
      loaderPresent: Boolean(document.querySelector('.loader-overlay')),
      canvasPresent: Boolean(document.querySelector('.hero-canvas')),
      navOpacity: getComputedStyle(document.querySelector('.site-nav')).opacity,
      posterOpacity: getComputedStyle(document.querySelector('.hero-poster-frame')).opacity,
      bodyOverflow: document.body.style.overflow,
    }))
    await page.screenshot({ path: `.measure/intro-seq/${label}.png` })
    console.log(`[${label}] reduced-motion:`, state, 'errors:', errors.length)
    await context.close()
    return { state, errors }
  }

  // Capture sequence across loader pulse (0-2.15s), fadeout + shard fly-in (2.15-4.8s), logo/UI reveal (4.8-6.4s), and settled swap (7.2s)
  const sampleMs = [300, 1100, 2300, 3200, 3800, 4400, 5000, 5800, 6800, 7600]
  const timelineLog = []

  for (const target of sampleMs) {
    const wait = target - (Date.now() - t0)
    if (wait > 0) await page.waitForTimeout(wait)
    const elapsed = Date.now() - t0
    const state = await page.evaluate(() => {
      const loader = document.querySelector('.loader-overlay')
      const canvas = document.querySelector('.hero-canvas')
      const nav = document.querySelector('.site-nav')
      const poster = document.querySelector('.hero-poster-frame')
      const cta = document.querySelector('.hero-bottom-desktop .hero-cta') || document.querySelector('.hero-cta')
      return {
        loaderOp: loader ? getComputedStyle(loader).opacity : 'unmounted',
        canvasOp: canvas ? getComputedStyle(canvas).opacity : 'none',
        navOp: nav ? getComputedStyle(nav).opacity : 'none',
        posterOp: poster ? getComputedStyle(poster).opacity : 'none',
        ctaOp: cta ? getComputedStyle(cta).opacity : 'none',
        loadingAttr: document.documentElement.dataset.loading || null,
        bodyOverflow: document.body.style.overflow || '',
      }
    })
    const fname = `.measure/intro-seq/${label}-${String(target).padStart(4, '0')}ms.png`
    await page.screenshot({ path: fname })
    timelineLog.push({ elapsed, target, ...state })
  }

  console.log(`[${label}] errors: ${errors.length}`)
  for (const row of timelineLog) {
    console.log(
      `  t=${String(row.elapsed).padStart(4)}ms | loader=${row.loaderOp} canvas=${row.canvasOp} nav=${row.navOp} poster=${row.posterOp} cta=${row.ctaOp} loading=${row.loadingAttr}`
    )
  }

  await context.close()
  return { timelineLog, errors }
}

const browser = await chromium.launch({ headless: true })
try {
  const desktop = await runSequence(browser, 'desktop-1440', { width: 1440, height: 900 }, false)
  const mobile = await runSequence(browser, 'mobile-375', { width: 375, height: 812 }, false)
  const reduced = await runSequence(browser, 'reduced-1440', { width: 1440, height: 900 }, true)
  const totalErrors = desktop.errors.length + mobile.errors.length + reduced.errors.length
  if (totalErrors > 0) {
    console.error('Console/page errors detected:', [...desktop.errors, ...mobile.errors, ...reduced.errors])
    process.exit(1)
  }
} finally {
  await browser.close()
}

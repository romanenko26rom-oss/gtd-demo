#!/usr/bin/env node
/**
 * Verifies:
 *  1. Blog section shows the 3 updated images, titles, and dates with crisp 16:9 aspect ratio
 *  2. Second YN loader shows "*here can be your name and last name" centered directly below YN letters
 *     without overlapping the 0%/LOADING indicator across desktop, tablet, mobile, and landscape
 *  3. Menu left block shows "*here can be your name and last name" centered below the YN logo
 *     without shifting menu-logo center or colliding with menu-left-bottom
 */

import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright-core'

const url =
  process.argv.find((a) => a.startsWith('--url='))?.slice(6) ||
  'http://localhost:4173'
const shotsDir = '.measure/blog-yn-note-shots'
fs.mkdirSync(shotsDir, { recursive: true })

const EXPECTED_NOTE = '*here can be your name and last name'
const EXPECTED_BLOG = [
  'Creative AI Trends for 2027',
  'Insights, Tutorials & Ideas',
  'AI in System Design: Patterns, Tools & Best Practices',
]

const results = []
const assert = (name, ok, detail = '') => {
  results.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`)
}

const browser = await chromium.launch({ headless: true })

// 1. Check YN loader note across desktop, tablet, mobile portrait, mobile landscape
for (const vp of [
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'mobile-375', width: 375, height: 812 },
  { name: 'landscape-844x390', width: 844, height: 390 },
]) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } })
  const page = await context.newPage()
  await page.goto(url, { waitUntil: 'domcontentloaded' })

  let snap = null
  const start = Date.now()
  while (Date.now() - start < 10000) {
    snap = await page.evaluate(() => {
      const primary = document.querySelector('[data-measure="loader-primary"]')
      const yn = document.querySelector('[data-measure="yn-loader"]')
      const note = document.querySelector('[data-measure="yn-loader-note"]')
      const logo = document.querySelector('[data-measure="yn-loader-logo"]')
      const ind = document.querySelector('[data-measure="yn-loader-indicator"]')
      if (!yn || (primary && parseFloat(getComputedStyle(primary).opacity) > 0.2)) {
        return null
      }
      const noteOp = note ? parseFloat(getComputedStyle(note).opacity) : 0
      if (noteOp < 0.9) return null
      const nr = note.getBoundingClientRect()
      const lr = logo.getBoundingClientRect()
      const ir = ind.getBoundingClientRect()
      return {
        text: note.textContent?.trim(),
        noteOp,
        noteCenterDelta: Math.abs(nr.left + nr.width / 2 - window.innerWidth / 2),
        belowLetters: nr.top > lr.top + lr.height * 0.78,
        clearsIndicator: nr.bottom < ir.top - 4,
        insideViewport: nr.left >= 0 && nr.right <= window.innerWidth,
        gapToIndicator: Math.round(ir.top - nr.bottom),
      }
    })
    if (snap) break
    await page.waitForTimeout(80)
  }

  await page.screenshot({ path: path.join(shotsDir, `yn-loader-${vp.name}.png`) })
  assert(
    `YN loader note visible, centered & clear on ${vp.name}`,
    !!snap &&
      snap.text === EXPECTED_NOTE &&
      snap.noteCenterDelta <= 2 &&
      snap.belowLetters &&
      snap.clearsIndicator &&
      snap.insideViewport,
    JSON.stringify(snap)
  )
  await context.close()
}

// 2. Check Menu left block note & Blog section across desktop (1440), tablet (768), landscape (844x390), mobile (375)
for (const vp of [
  { name: 'desktop-1440', width: 1440, height: 900, hasLeft: true },
  { name: 'tablet-768', width: 768, height: 1024, hasLeft: true },
  { name: 'landscape-844x390', width: 844, height: 390, hasLeft: true },
  { name: 'mobile-375', width: 375, height: 812, hasLeft: false },
]) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(300)

  // Open menu and check left block note where visible
  if (vp.hasLeft) {
    await page.locator('[data-measure="nav-menu-btn"]').click()
    await page.waitForTimeout(200)
    const menuSnap = await page.evaluate(() => {
      const left = document.querySelector('[data-measure="menu-left"]')?.getBoundingClientRect()
      const logo = document.querySelector('[data-measure="menu-logo"]')?.getBoundingClientRect()
      const note = document.querySelector('[data-measure="menu-logo-note"]')
      const noteRect = note?.getBoundingClientRect()
      const bottom = document.querySelector('[data-measure="menu-left-bottom"]')?.getBoundingClientRect()
      if (!left || !logo || !noteRect || !bottom) return null
      return {
        text: note.textContent?.trim(),
        logoCenterXDelta: Math.abs(logo.left + logo.width / 2 - (left.left + left.width / 2)),
        logoCenterYDelta: Math.abs(logo.top + logo.height / 2 - (left.top + left.height / 2)),
        noteCenterXDelta: Math.abs(noteRect.left + noteRect.width / 2 - (logo.left + logo.width / 2)),
        belowLogo: noteRect.top > logo.bottom + 4,
        clearsBottom: noteRect.bottom < bottom.top - 4,
        fitsInLeft: noteRect.left >= left.left && noteRect.right <= left.right,
        gapToBottom: Math.round(bottom.top - noteRect.bottom),
      }
    })
    await page.screenshot({ path: path.join(shotsDir, `menu-${vp.name}.png`) })
    assert(
      `Menu left note centered below YN logo & clear on ${vp.name}`,
      !!menuSnap &&
        menuSnap.text === EXPECTED_NOTE &&
        menuSnap.logoCenterXDelta <= 1.5 &&
        menuSnap.logoCenterYDelta <= 1.5 &&
        menuSnap.noteCenterXDelta <= 1.5 &&
        menuSnap.belowLogo &&
        menuSnap.clearsBottom &&
        menuSnap.fitsInLeft,
      JSON.stringify(menuSnap)
    )
    await page.keyboard.press('Escape')
    await page.waitForTimeout(150)
  }

  // Scroll to Blog section and check images, titles, dates
  await page.locator('#blog').scrollIntoViewIfNeeded()
  await page.waitForTimeout(500)
  await page.screenshot({ path: path.join(shotsDir, `blog-${vp.name}.png`) })

  // Ensure lazy-loaded off-screen carousel slides load before checking natural dimensions
  for (let i = 0; i < 3; i++) {
    await page.locator('[data-measure="blog-card"]').nth(i).scrollIntoViewIfNeeded()
    await page.waitForTimeout(150)
  }

  const blogSnap = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('[data-measure="blog-card"]'))
    return cards.map((card) => {
      const img = card.querySelector('img')
      const title = card.querySelector('[data-measure="blog-card-title"]')?.textContent?.trim()
      const date = card.querySelector('[data-measure="blog-card-date"]')?.textContent?.trim()
      return {
        title,
        date,
        loaded: !!img && img.complete && img.naturalWidth >= 1670 && img.naturalHeight === 941,
        natural: img ? `${img.naturalWidth}x${img.naturalHeight}` : null,
      }
    })
  })

  assert(
    `Blog section shows all 3 updated posts & 16:9 images on ${vp.name}`,
    blogSnap.length === 3 &&
      blogSnap.every((c, i) => c.title === EXPECTED_BLOG[i] && !!c.date && c.loaded),
    JSON.stringify(blogSnap)
  )

  await context.close()
}

await browser.close()

const failedCount = results.filter((r) => !r.ok).length
console.log(`\nSummary: ${results.length - failedCount}/${results.length} checks passed`)
if (failedCount > 0) process.exit(1)

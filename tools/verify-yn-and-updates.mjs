#!/usr/bin/env node
/**
 * Verifies:
 *  1. Sequential First Loader -> Second YN Neon Loader (all 4 stages) -> seamless Hero reveal
 *  2. Strictly monotonic numeric progress (0 -> 100), hollow at <=35%, rising fill 35->100%, responsive logo sizes
 *  3. Left-aligned menu header ("GTD | Grand Theft Developer")
 *  4. Miami bio Lorem ipsum copy
 *  5. New Projects (3) and Clients (2) 1254x1858 AVIF card images
 *  6. prefers-reduced-motion skips loaders immediately with scrolling enabled
 *
 * Usage:
 *   node tools/verify-yn-and-updates.mjs --url=http://localhost:5173
 */

import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright-core'

const url =
  process.argv.find((a) => a.startsWith('--url='))?.slice(6) ||
  'http://localhost:5173'
const shotsDir = '.measure/yn-loader-shots'
fs.mkdirSync(shotsDir, { recursive: true })

const results = []
const assert = (name, ok, detail = '') => {
  results.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`)
}

const browser = await chromium.launch({ headless: true })

// 1. Desktop 1440px full two-stage loading timeline + visual captures + content/image verification
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()
  const pageErrors = []
  page.on('pageerror', (err) => pageErrors.push(err.message))

  await page.goto(url, { waitUntil: 'domcontentloaded' })

  const samples = []
  let capturedPrimary = false
  let capturedStage1 = false
  let capturedStage2 = false
  let capturedStage3 = false
  let capturedStage4 = false
  let ynDesktopBox = null

  const startMs = Date.now()
  while (Date.now() - startMs < 14000) {
    const snap = await page.evaluate(() => {
      const primary = document.querySelector('[data-measure="loader-primary"]')
      const yn = document.querySelector('[data-measure="yn-loader"]')
      const pctEl = document.querySelector('[data-measure="yn-loader-percent"]')
      const fillRect = document.querySelector('[data-measure="yn-fill-rect"]')
      const logoWrap = document.querySelector('[data-measure="yn-loader-logo"]')
      const logoRect = logoWrap?.getBoundingClientRect()
      return {
        hasPrimary: !!primary && parseFloat(getComputedStyle(primary).opacity) > 0.2,
        hasYn: !!yn,
        ynOpacity: yn ? parseFloat(getComputedStyle(yn).opacity) : 0,
        ynStage: yn?.dataset.stage || null,
        pctText: pctEl?.textContent || null,
        pctNum: pctEl ? parseInt(pctEl.textContent, 10) : null,
        fillH: fillRect ? parseFloat(fillRect.getAttribute('height') || '0') : null,
        logoBox: logoRect ? { w: Math.round(logoRect.width), h: Math.round(logoRect.height) } : null,
        loadingAttr: document.documentElement.dataset.loading || null,
      }
    })

    if (snap.hasPrimary && !capturedPrimary) {
      capturedPrimary = true
      await page.screenshot({ path: path.join(shotsDir, '01-primary-loader.png') })
    }

    if (snap.hasYn && !snap.hasPrimary) {
      if (snap.logoBox && !ynDesktopBox) ynDesktopBox = snap.logoBox
      if (snap.pctNum !== null && !Number.isNaN(snap.pctNum)) {
        samples.push({ t: Date.now() - startMs, stage: snap.ynStage, pct: snap.pctNum, fillH: snap.fillH })
      }
      if (!capturedStage1 && snap.pctNum !== null && snap.pctNum >= 4 && snap.pctNum <= 15) {
        capturedStage1 = true
        await page.screenshot({ path: path.join(shotsDir, '02-yn-stage1-outline.png') })
      } else if (!capturedStage2 && snap.pctNum !== null && snap.pctNum >= 18 && snap.pctNum <= 35) {
        capturedStage2 = true
        await page.screenshot({ path: path.join(shotsDir, '03-yn-stage2-neon.png') })
      } else if (!capturedStage3 && snap.pctNum !== null && snap.pctNum >= 50 && snap.pctNum <= 85) {
        capturedStage3 = true
        await page.screenshot({ path: path.join(shotsDir, '04-yn-stage3-fill.png') })
      } else if (!capturedStage4 && snap.pctNum === 100 && snap.ynOpacity > 0.85) {
        capturedStage4 = true
        await page.screenshot({ path: path.join(shotsDir, '05-yn-stage4-complete.png') })
      }
    }

    if (!snap.hasPrimary && !snap.hasYn && !snap.loadingAttr) {
      break
    }
    await page.waitForTimeout(90)
  }

  // Allow Hero intro to finish settling
  await page.waitForTimeout(500)
  await page.screenshot({ path: path.join(shotsDir, '06-hero-revealed.png') })

  let monotonic = true
  for (let i = 1; i < samples.length; i++) {
    if (samples[i].pct < samples[i - 1].pct) {
      monotonic = false
      break
    }
  }
  const sawHollowAt35 = samples.some((s) => s.pct <= 35 && s.fillH <= 2)
  const sawRisingFill = samples.some((s) => s.pct >= 45 && s.pct <= 95 && s.fillH > 50 && s.fillH < 640)
  const reached100 = samples.some((s) => s.pct === 100 && s.fillH >= 665)

  assert('No page JS errors during full dual-loader + Hero intro', pageErrors.length === 0, JSON.stringify(pageErrors))
  assert('First GTD loader appeared before YN loader', capturedPrimary)
  assert(
    'YN desktop logo sized 320–400px with 4:3 aspect ratio',
    !!ynDesktopBox && ynDesktopBox.w >= 320 && ynDesktopBox.w <= 400 && Math.abs(ynDesktopBox.w / ynDesktopBox.h - 4 / 3) < 0.03,
    JSON.stringify(ynDesktopBox)
  )
  assert('Progress counter strictly monotonic (never moves backward)', monotonic && samples.length >= 6, `samples=${samples.length}`)
  assert('Letters remain hollow through Stage 01–02 (<=35%)', sawHollowAt35)
  assert('Stage 03 liquid fill rises progressively (35% -> 100%)', sawRisingFill)
  assert('Stage 04 reaches 100% full height (668 units)', reached100)

  const postState = await page.evaluate(() => ({
    loadersGone:
      !document.querySelector('[data-measure="loader-primary"]') &&
      !document.querySelector('[data-measure="yn-loader"]'),
    scrollUnlocked: !document.documentElement.dataset.loading && document.body.style.overflow === '',
  }))
  assert('Both loaders unmounted and page scroll restored', postState.loadersGone && postState.scrollUnlocked, JSON.stringify(postState))

  // Check Menu left-aligned header
  await page.locator('[data-measure="nav-menu-btn"]').click()
  await page.waitForTimeout(700)
  const menuHeaderCheck = await page.evaluate(() => {
    const drawer = document.querySelector('[data-measure="menu-drawer"]').getBoundingClientRect()
    const mono = document.querySelector('.menu-header-monogram').getBoundingClientRect()
    const title = document.querySelector('.menu-header-title').getBoundingClientRect()
    const close = document.querySelector('[data-measure="menu-close-btn"]').getBoundingClientRect()
    const firstItem = document.querySelector('[data-measure="menu-item"]').getBoundingClientRect()
    return {
      leftDelta: Math.abs(mono.left - (firstItem.left + 14.4)),
      onLeftHalf: mono.left < drawer.left + drawer.width * 0.25,
      clearsClose: title.right < close.left - 8,
    }
  })
  await page.screenshot({ path: path.join(shotsDir, '07-menu-header-left.png') })
  assert(
    'Menu header "GTD | Grand Theft Developer" aligned on left side of drawer',
    menuHeaderCheck.onLeftHalf && menuHeaderCheck.clearsClose,
    JSON.stringify(menuHeaderCheck)
  )
  await page.keyboard.press('Escape')
  await page.waitForTimeout(650)

  // Check Miami Lorem ipsum bio & new Projects + Clients card images
  const contentChecks = await page.evaluate(() => {
    const bio = document.querySelector('[data-measure="miami-bio"]')?.textContent?.trim() || ''
    const projImgs = Array.from(document.querySelectorAll('.mtd-project-card img')).map((img) => ({
      src: img.currentSrc || img.src,
      w: img.naturalWidth,
      h: img.naturalHeight,
    }))
    const clientImgs = Array.from(document.querySelectorAll('.clients-card img')).map((img) => ({
      src: img.currentSrc || img.src,
      w: img.naturalWidth,
      h: img.naturalHeight,
    }))
    return { bio, projImgs, clientImgs }
  })
  assert(
    'Miami bio updated to Lorem ipsum',
    contentChecks.bio.startsWith('Lorem ipsum dolor sit amet') && !contentChecks.bio.includes('Jarvis'),
    contentChecks.bio.slice(0, 60)
  )

  // Scroll to Projects, Miami, and Clients to load lazy images & take screenshots
  await page.locator('.mtd-carousel').scrollIntoViewIfNeeded()
  await page.waitForTimeout(700)
  await page.screenshot({ path: path.join(shotsDir, '08-projects-cards.png') })

  await page.locator('#clients').scrollIntoViewIfNeeded()
  await page.waitForTimeout(700)
  await page.screenshot({ path: path.join(shotsDir, '09-clients-cards.png') })

  const loadedCards = await page.evaluate(() => {
    const proj = Array.from(document.querySelectorAll('.mtd-project-card img')).map((i) => ({
      complete: i.complete,
      w: i.naturalWidth,
      h: i.naturalHeight,
    }))
    const clients = Array.from(document.querySelectorAll('.clients-card img')).map((i) => ({
      complete: i.complete,
      w: i.naturalWidth,
      h: i.naturalHeight,
    }))
    return { proj, clients }
  })
  assert(
    'All 3 new Project cards loaded at 1254x1858',
    loadedCards.proj.length === 3 && loadedCards.proj.every((i) => i.complete && i.w === 1254 && i.h === 1858),
    JSON.stringify(loadedCards.proj)
  )
  assert(
    'Both new Client cards loaded at 1254x1858',
    loadedCards.clients.length === 2 && loadedCards.clients.every((i) => i.complete && i.w === 1254 && i.h === 1858),
    JSON.stringify(loadedCards.clients)
  )

  await context.close()
}

// 2. Responsive YN loader logo widths on Tablet (768px) & Mobile (375px)
for (const vp of [
  { name: 'tablet-768', width: 768, height: 1024, minW: 260, maxW: 320 },
  { name: 'mobile-375', width: 375, height: 812, minW: 180, maxW: 240 },
]) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } })
  const page = await context.newPage()
  await page.goto(url, { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(2600)
  const box = await page.evaluate(() => {
    const el = document.querySelector('[data-measure="yn-loader-logo"]')
    if (!el) return null
    const r = el.getBoundingClientRect()
    return {
      w: Math.round(r.width),
      h: Math.round(r.height),
      cx: Math.round(r.left + r.width / 2),
      vwCenter: Math.round(window.innerWidth / 2),
    }
  })
  await page.screenshot({ path: path.join(shotsDir, `10-yn-${vp.name}.png`) })
  assert(
    `YN logo responsive & centered on ${vp.name} (${vp.minW}–${vp.maxW}px)`,
    !!box && box.w >= vp.minW && box.w <= vp.maxW && Math.abs(box.cx - box.vwCenter) <= 2,
    JSON.stringify(box)
  )
  await context.close()
}

// 3. prefers-reduced-motion skips both loaders immediately
{
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(200)
  const rm = await page.evaluate(() => ({
    noPrimary: !document.querySelector('[data-measure="loader-primary"]'),
    noYn: !document.querySelector('[data-measure="yn-loader"]'),
    scrollUnlocked: !document.documentElement.dataset.loading && document.body.style.overflow === '',
  }))
  assert('prefers-reduced-motion skips both loaders with scrolling unlocked', rm.noPrimary && rm.noYn && rm.scrollUnlocked, JSON.stringify(rm))
  await context.close()
}

await browser.close()

const failedCount = results.filter((r) => !r.ok).length
console.log(`\nSummary: ${results.length - failedCount}/${results.length} checks passed`)
if (failedCount > 0) process.exit(1)

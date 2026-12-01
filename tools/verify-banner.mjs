#!/usr/bin/env node
/**
 * Verifies the top DemoBanner, Navbar scroll handoff, Footer pill copy, and footer demo notice
 * across all 7 viewports plus prefers-reduced-motion: reduce.
 *
 * Usage:
 *   node tools/verify-banner.mjs [http://localhost:4173]
 */

import fs from 'node:fs'
import { chromium } from 'playwright-core'

const URL = process.argv[2] || 'http://localhost:4173'

fs.mkdirSync('.measure/banner-shots', { recursive: true })

const browser = await chromium.launch({ headless: true })
const viewports = [
  { label: '375', width: 375, height: 812 },
  { label: '768', width: 768, height: 1024 },
  { label: '1024', width: 1024, height: 900 },
  { label: '1440', width: 1440, height: 900 },
  { label: '1920', width: 1920, height: 1080 },
  { label: '2560', width: 2560, height: 1440 },
  { label: '844x390', width: 844, height: 390 },
]

try {
  const report = {}
  for (const vp of viewports) {
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 2,
    })
    const page = await ctx.newPage()
    const errors = []
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    page.on('pageerror', (e) => errors.push(e.message))

    await page.goto(URL, { waitUntil: 'networkidle' })
    await page.waitForTimeout(5500)

    const atTop = await page.evaluate(() => {
      const b = document.querySelector('[data-measure="demo-banner"]')
      const bt = document.querySelector('[data-measure="demo-banner-text"]')
      const nav = document.querySelector('.site-nav')
      const pill = document.querySelector('[data-measure="footer-pill-text"]')
      const demoNotice = document.querySelector('[data-measure="footer-demo-notice"]')
      const br = b.getBoundingClientRect()
      const nr = nav.getBoundingClientRect()
      const bcs = getComputedStyle(b)
      const btcs = getComputedStyle(bt)
      return {
        bannerRect: { y: Math.round(br.y), w: Math.round(br.width), h: Math.round(br.height) },
        bannerOpacity: parseFloat(bcs.opacity),
        bannerText: bt.textContent.trim(),
        bannerFont: {
          ff: btcs.fontFamily,
          fs: btcs.fontSize,
          fw: btcs.fontWeight,
          ls: btcs.letterSpacing,
          tt: btcs.textTransform,
          color: btcs.color,
        },
        navTop: Math.round(nr.y),
        pillText: pill.textContent.trim(),
        demoNotice: demoNotice.textContent.trim(),
        overflowX: document.documentElement.scrollWidth > window.innerWidth,
      }
    })

    if (vp.label === '1440' || vp.label === '375' || vp.label === '2560') {
      await page.screenshot({ path: `.measure/banner-shots/${vp.label}-top.png` })
    }

    await page.evaluate(() => window.scrollTo(0, 120))
    await page.waitForTimeout(300)
    const afterScroll = await page.evaluate(() => {
      const b = document.querySelector('[data-measure="demo-banner"]')
      const nav = document.querySelector('.site-nav')
      return {
        bannerOpacity: parseFloat(getComputedStyle(b).opacity),
        navTop: Math.round(nav.getBoundingClientRect().y),
      }
    })

    if (vp.label === '1440' || vp.label === '375') {
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight - window.innerHeight))
      await page.waitForTimeout(350)
      await page.screenshot({ path: `.measure/banner-shots/${vp.label}-footer.png` })
    }

    report[vp.label] = { atTop, afterScroll, errors }
    await ctx.close()
  }

  const rmCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const rmPage = await rmCtx.newPage()
  await rmPage.goto(URL, { waitUntil: 'networkidle' })
  await rmPage.waitForTimeout(400)
  const rmTop = await rmPage.evaluate(() => {
    const b = document.querySelector('[data-measure="demo-banner"]')
    const nav = document.querySelector('.site-nav')
    return {
      bannerOp: parseFloat(getComputedStyle(b).opacity),
      bannerH: Math.round(b.getBoundingClientRect().height),
      navTop: Math.round(nav.getBoundingClientRect().y),
    }
  })
  await rmPage.evaluate(() => window.scrollTo(0, 120))
  await rmPage.waitForTimeout(200)
  const rmScrolled = await rmPage.evaluate(() => {
    const b = document.querySelector('[data-measure="demo-banner"]')
    const nav = document.querySelector('.site-nav')
    return {
      bannerOp: parseFloat(getComputedStyle(b).opacity),
      navTop: Math.round(nav.getBoundingClientRect().y),
    }
  })
  await rmCtx.close()

  console.log(JSON.stringify({ report, rmTop, rmScrolled }, null, 2))
} finally {
  await browser.close()
}

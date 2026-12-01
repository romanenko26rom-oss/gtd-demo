#!/usr/bin/env node
/**
 * Full-page verification tool:
 * 1. Hero scroll exit, Navbar "Hire Me" pill reveal, Cursor glow handoffs (Hero -> MTD -> Services -> Miami -> Footer)
 * 2. Services & Miami scroll-scrubbed Cloudinary videos (desktop 16:9 + mobile portrait 9:16) update frames on scroll
 * 3. Miami radial-mask dissolve + scrolling bio text gradient shift
 * 4. Mobile portrait Clients & Blog carousels: pagination click scrolls cleanly, peeking next card, zero document overflow
 * 5. prefers-reduced-motion: reduce produces static, readable layout with no hidden sections or active scrub videos
 * 6. Keyboard focusability + visible focus outlines on Highlights, Clients, Blog, and Footer interactive controls
 * 7. Zero console/page errors
 */

import { chromium } from 'playwright-core'

const URL = process.argv[2] || 'http://localhost:5173'

const browser = await chromium.launch({ headless: true })

try {
  // --- 1. Desktop (1440x900) interactive scroll, video scrub, cursor glow, keyboard ---
  const deskCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  })
  const page = await deskCtx.newPage()
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))

  await page.goto(URL, { waitUntil: 'networkidle' })
  await page.waitForTimeout(5500)

  await page.mouse.move(400, 300)
  await page.waitForTimeout(400)
  const glowAtTop = await page.evaluate(() => {
    const el = document.querySelector('[data-measure="cursor-glow"]')
    const navPill = document.querySelector('[data-measure="nav-cta-btn"]')
    const navWrap = document.querySelector('[data-measure="nav-cta-wrap"]')
    return {
      glowOpacity: parseFloat(getComputedStyle(el).opacity),
      navPillTabIndex: navPill?.tabIndex,
      navWrapOpacity: parseFloat(getComputedStyle(navWrap).opacity),
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
    }
  })

  // Measure bounds for Services and Miami
  const bounds = await page.evaluate(() => {
    const absTop = (sel) => {
      const el = document.querySelector(sel)
      return el ? el.getBoundingClientRect().top + window.scrollY : 0
    }
    return {
      servicesVidTop: absTop('[data-measure="services-video-wrap"]'),
      servicesCardsTop: absTop('[data-measure="services-cards-wrap"]'),
      miamiRootTop: absTop('[data-measure="miami-root"]'),
      miamiContentTop: absTop('[data-measure="miami-content"]'),
      highlightsTop: absTop('[data-measure="highlights-root"]'),
      footerTop: absTop('[data-measure="footer-root"]'),
    }
  })

  // Scrub Services video
  const servicesVideoSamples = []
  for (const frac of [0.2, 0.55, 0.8]) {
    const y = Math.round(bounds.servicesVidTop + (bounds.servicesCardsTop - bounds.servicesVidTop) * frac)
    await page.evaluate((pos) => window.scrollTo(0, pos), y)
    await page.waitForTimeout(450)
    const s = await page.evaluate(() => {
      const v = document.querySelector('#services .services-video-source')
      const c = document.querySelector('#services .services-video-canvas')
      return {
        readyState: v?.readyState,
        duration: v?.duration ? Math.round(v.duration * 1000) / 1000 : null,
        currentTime: v?.currentTime != null ? Math.round(v.currentTime * 1000) / 1000 : null,
        canvasReady: c?.classList.contains('services-video-canvas--ready'),
      }
    })
    servicesVideoSamples.push({ frac, ...s })
  }

  // Scrub Miami city video & check radial mask + bio gradient + cursor glow return
  const miamiSamples = []
  for (const frac of [0.2, 0.55, 0.85, 1.0]) {
    const y = Math.round(bounds.miamiRootTop + (bounds.miamiContentTop - bounds.miamiRootTop) * frac)
    await page.evaluate((pos) => window.scrollTo(0, pos), y)
    await page.waitForTimeout(500)
    const s = await page.evaluate(() => {
      const v = document.querySelector('#miami .services-video-source')
      const c = document.querySelector('#miami .services-video-canvas')
      const vw = document.querySelector('[data-measure="miami-video-wrap"]')
      const mc = document.querySelector('[data-measure="miami-content"]')
      const glow = document.querySelector('[data-measure="cursor-glow"]')
      return {
        src: (v?.currentSrc || v?.src || '').slice(-65),
        duration: v?.duration ? Math.round(v.duration * 1000) / 1000 : null,
        currentTime: v?.currentTime != null ? Math.round(v.currentTime * 1000) / 1000 : null,
        canvasReady: c?.classList.contains('services-video-canvas--ready'),
        canvasSize: c ? [c.width, c.height] : null,
        vidOpacity: Math.round(parseFloat(getComputedStyle(vw).opacity) * 1000) / 1000,
        hasMask: (getComputedStyle(vw).maskImage || getComputedStyle(vw).webkitMaskImage || 'none') !== 'none',
        bioGradient: getComputedStyle(mc).backgroundImage?.slice(0, 60),
        glowOpacity: Math.round(parseFloat(getComputedStyle(glow).opacity) * 1000) / 1000,
      }
    })
    miamiSamples.push({ frac, ...s })
  }

  // Test keyboard focus outlines across Highlights, Clients, Blog, Footer
  await page.evaluate((y) => window.scrollTo(0, y), bounds.footerTop)
  await page.waitForTimeout(200)
  const focusChecks = await page.evaluate(() => {
    const selectors = [
      '[data-measure="highlights-card"]',
      '[data-measure="clients-view-all"]',
      '.clients-card',
      '[data-measure="blog-card"]',
      '[data-measure="footer-pill"]',
      '[data-measure="footer-social-link"]',
      '[data-measure="footer-link-item"]',
    ]
    return selectors.map((sel) => {
      const el = document.querySelector(sel)
      if (!el) return { sel, missing: true }
      el.focus()
      const cs = getComputedStyle(el)
      return {
        sel,
        focused: document.activeElement === el,
        outlineWidth: cs.outlineWidth,
        outlineStyle: cs.outlineStyle,
      }
    })
  })

  await deskCtx.close()

  // --- 2. Mobile Portrait (375x812): 9:16 videos, carousel pagination, zero horizontal overflow ---
  const mobCtx = await browser.newContext({
    viewport: { width: 375, height: 812 },
    deviceScaleFactor: 2,
  })
  const mobPage = await mobCtx.newPage()
  const mobErrors = []
  mobPage.on('console', (m) => {
    if (m.type() === 'error') mobErrors.push(m.text())
  })
  mobPage.on('pageerror', (e) => mobErrors.push(e.message))

  await mobPage.goto(URL, { waitUntil: 'networkidle' })
  await mobPage.waitForTimeout(5500)

  // Click slide 2 dot on Clients carousel & slide 3 dot on Blog carousel
  const mobCheck = await mobPage.evaluate(async () => {
    const miamiVid = document.querySelector('#miami .services-video-source')
    const miamiPoster = document.querySelector('#miami .services-video-poster img')
    const clientsDots = document.querySelectorAll('[data-measure="clients-pagination"] [role="tab"]')
    const blogDots = document.querySelectorAll('[data-measure="blog-pagination"] [role="tab"]')
    const clientsCarousel = document.querySelector('[data-measure="clients-carousel"]')
    const blogCarousel = document.querySelector('[data-measure="blog-carousel"]')

    if (clientsDots[1]) clientsDots[1].click()
    if (blogDots[2]) blogDots[2].click()
    await new Promise((r) => setTimeout(r, 600))

    return {
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
      miamiVideoSrc: (miamiVid?.currentSrc || miamiVid?.src || '').slice(-80),
      miamiPosterSrc: (miamiPoster?.currentSrc || miamiPoster?.src || '').slice(-80),
      clientsDotsCount: clientsDots.length,
      clientsScrollLeft: Math.round(clientsCarousel?.scrollLeft || 0),
      clientsDot1Selected: clientsDots[1]?.getAttribute('aria-selected'),
      blogDotsCount: blogDots.length,
      blogScrollLeft: Math.round(blogCarousel?.scrollLeft || 0),
      blogDot2Selected: blogDots[2]?.getAttribute('aria-selected'),
    }
  })
  await mobCtx.close()

  // --- 3. prefers-reduced-motion: reduce static fallback across full page ---
  const rmCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  })
  const rmPage = await rmCtx.newPage()
  await rmPage.goto(URL, { waitUntil: 'networkidle' })
  await rmPage.waitForTimeout(500)
  const rmCheck = await rmPage.evaluate(() => {
    const op = (sel) => {
      const el = document.querySelector(sel)
      return el ? parseFloat(getComputedStyle(el).opacity) : null
    }
    return {
      heroOpacity: op('[data-measure="hero-root"]'),
      mtdBgOpacity: op('[data-measure="mtd-bg-wrap"]'),
      svcVidOpacity: op('[data-measure="services-video-wrap"]'),
      miamiVidOpacity: op('[data-measure="miami-video-wrap"]'),
      miamiContentOpacity: op('[data-measure="miami-content"]'),
      footerOpacity: op('[data-measure="footer-main"]'),
      videoElementCount: document.querySelectorAll('video').length,
      glowDisplay: getComputedStyle(document.querySelector('[data-measure="cursor-glow"]')).display,
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
    }
  })
  await rmCtx.close()

  console.log(
    JSON.stringify(
      { glowAtTop, servicesVideoSamples, miamiSamples, focusChecks, mobCheck, rmCheck, errors, mobErrors },
      null,
      2
    )
  )
} finally {
  await browser.close()
}

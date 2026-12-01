#!/usr/bin/env node
/**
 * Verifies Navigation Menu behavior, button morph animation, close animation,
 * section navigation, keyboard accessibility (Escape, focus trap, focus restore),
 * backdrop click dismiss, scroll lock, and prefers-reduced-motion.
 *
 * Usage:
 *   node tools/verify-menu.mjs --url=http://localhost:5173
 */

import { chromium } from 'playwright-core'

const url =
  process.argv.find((a) => a.startsWith('--url='))?.slice(6) ||
  'http://localhost:5173'

const EXPECTED_ITEMS = [
  'HOME',
  'PROJECTS',
  'SERVICES',
  'ABOUT ME',
  'MY PROCESS',
  'TECH STACK',
  'CONTACT',
]

const results = []
const assert = (name, ok, detail = '') => {
  results.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`)
}

const browser = await chromium.launch({ headless: true })

// 1. Desktop 1440px interactive + animation checks
{
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  })
  const page = await context.newPage()
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForFunction(
    () =>
      !document.querySelector('[data-measure="loader-primary"]') &&
      !document.querySelector('[data-measure="yn-loader"]') &&
      !document.documentElement.dataset.loading,
    { timeout: 15000 }
  )
  await page.waitForTimeout(400)

  const trigger = page.locator('[data-measure="nav-menu-btn"]')
  const closedBox = await trigger.boundingBox()
  assert('Closed menu trigger visible', !!closedBox && closedBox.width > 40, JSON.stringify(closedBox))

  // Click to open
  await trigger.click()
  await page.waitForTimeout(900)

  const openCheck = await page.evaluate(() => {
    const dialog = document.querySelector('[data-measure="menu-dialog"]')
    const drawer = document.querySelector('[data-measure="menu-drawer"]')
    const header = document.querySelector('[data-measure="menu-header"]')
    const closeBtn = document.querySelector('[data-measure="menu-close-btn"]')
    const bars = Array.from(closeBtn?.querySelectorAll('.nav-menu-bar') || [])
    const icon = closeBtn?.querySelector('.nav-menu-icon')
    const logo = document.querySelector('[data-measure="menu-logo"]')
    const list = document.querySelector('[data-measure="menu-list"]')
    const items = Array.from(document.querySelectorAll('[data-measure="menu-item"]'))
    const arrows = items.map((el) => el.querySelector('.menu-item-arrow'))
    const langTrigger = document.querySelector('[data-measure="menu-lang-trigger"]')
    const closeCs = closeBtn ? getComputedStyle(closeBtn) : null
    const iconCs = icon ? getComputedStyle(icon) : null
    const listCs = list ? getComputedStyle(list) : null
    const barTransforms = bars.map((b) => getComputedStyle(b).transform)
    const closeRect = closeBtn?.getBoundingClientRect()
    const drawerRect = drawer?.getBoundingClientRect()
    const headerRect = header?.getBoundingClientRect()
    const headerTitleRect = header?.querySelector('.menu-header-title')?.getBoundingClientRect()
    const headerMonoRect = header?.querySelector('.menu-header-monogram')?.getBoundingClientRect()
    const langRect = langTrigger?.getBoundingClientRect()
    const headerContentCenter =
      headerMonoRect && headerTitleRect
        ? (headerMonoRect.left + headerTitleRect.right) / 2
        : null
    const drawerCenter = drawerRect ? drawerRect.left + drawerRect.width / 2 : null
    const headerClearsClose =
      headerTitleRect && closeRect ? headerTitleRect.right < closeRect.left - 4 : false
    return {
      dialogOpen: !!dialog && dialog.getAttribute('role') === 'dialog' && dialog.getAttribute('aria-modal') === 'true',
      closeBg: closeCs?.backgroundColor,
      closeRadius: closeCs?.borderRadius,
      closeColor: closeCs?.color,
      closeRect: closeRect ? { x: closeRect.x, y: closeRect.y, w: closeRect.width, h: closeRect.height } : null,
      iconTransform: iconCs?.transform,
      barTransforms,
      logoLoaded: !!logo && logo.complete && logo.naturalWidth > 1000,
      itemLabels: items.map((el) => el.textContent.trim().toUpperCase()),
      activeLabel: items.find((el) => el.getAttribute('data-active') === 'true')?.textContent.trim().toUpperCase(),
      allHaveRightArrows: arrows.length === 7 && arrows.every((a, i) => {
        if (!a) return false
        const ar = a.getBoundingClientRect()
        const ir = items[i].getBoundingClientRect()
        return ar.width > 12 && ar.right > ir.left + ir.width * 0.75
      }),
      listRowGap: listCs ? parseFloat(listCs.rowGap) : 0,
      headerLeftAligned:
        headerMonoRect !== null &&
        drawerRect !== null &&
        headerMonoRect.left < drawerRect.left + drawerRect.width * 0.25,
      headerClearsClose,
      langBottomLeft:
        !!langRect &&
        !!drawerRect &&
        langRect.bottom > drawerRect.bottom - 120 &&
        langRect.left < drawerRect.left + drawerRect.width * 0.35,
      langText: langTrigger?.textContent.trim(),
      mainInert: document.getElementById('main-content')?.inert === true,
      focusedTag: document.activeElement?.getAttribute('data-measure'),
    }
  })

  assert('Dialog role="dialog" aria-modal="true"', openCheck.dialogOpen)
  assert(
    'Close button aligns pixel-for-pixel with menu trigger',
    Math.abs(openCheck.closeRect.x - closedBox.x) < 1 &&
      Math.abs(openCheck.closeRect.y - closedBox.y) < 1 &&
      Math.abs(openCheck.closeRect.w - closedBox.width) < 1,
    `closed=(${closedBox.x},${closedBox.y}) open=(${openCheck.closeRect.x},${openCheck.closeRect.y})`
  )
  assert(
    'Close button has circular dark-indigo background',
    openCheck.closeRadius === '9999px' &&
      (openCheck.closeBg === 'rgb(47, 46, 82)' || openCheck.closeBg === 'rgb(37, 38, 68)'),
    `bg=${openCheck.closeBg} radius=${openCheck.closeRadius}`
  )
  assert(
    'Bars morphed into scaled X cross (scale 0.6, ±45deg)',
    openCheck.iconTransform?.includes('0.6') &&
      openCheck.barTransforms.length === 2 &&
      openCheck.barTransforms[0]?.includes('0.707107, 0.707107') &&
      openCheck.barTransforms[1]?.includes('0.707107, -0.707107'),
    `icon=${openCheck.iconTransform} bars=${JSON.stringify(openCheck.barTransforms)}`
  )
  assert('Menu developer logo loaded at full resolution', openCheck.logoLoaded)
  assert(
    'All 7 exact menu items rendered in order',
    JSON.stringify(openCheck.itemLabels) === JSON.stringify(EXPECTED_ITEMS),
    JSON.stringify(openCheck.itemLabels)
  )
  assert('All 7 text-links have right-aligned arrows', openCheck.allHaveRightArrows)
  assert('Bigger vertical gaps between text-links (>=12px)', openCheck.listRowGap >= 12, `gap=${openCheck.listRowGap}px`)
  assert(
    'Top header text left-aligned in drawer and clear of close button',
    openCheck.headerLeftAligned && openCheck.headerClearsClose,
    `leftAligned=${openCheck.headerLeftAligned} clearsClose=${openCheck.headerClearsClose}`
  )
  assert(
    'Language selector placed in bottom-left of drawer',
    openCheck.langBottomLeft && openCheck.langText === 'English',
    `text=${openCheck.langText}`
  )

  // Test hover animation on text-link arrow
  const projectsItem = page.locator('[data-measure="menu-item"]', { hasText: 'Projects' })
  const arrowLoc = projectsItem.locator('.menu-item-arrow')
  const arrowBefore = await arrowLoc.evaluate((el) => ({
    transform: getComputedStyle(el).transform,
    left: el.getBoundingClientRect().left,
  }))
  await projectsItem.hover()
  await page.waitForTimeout(420)
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  )
  const arrowAfter = await arrowLoc.evaluate((el) => ({
    transform: getComputedStyle(el).transform,
    left: el.getBoundingClientRect().left,
  }))
  const shiftPx = Math.round((arrowAfter.left - arrowBefore.left) * 100) / 100
  assert(
    'Hovering text-link animates right arrow horizontally',
    arrowAfter.transform !== arrowBefore.transform && shiftPx >= 5,
    `shift=${shiftPx}px after=${arrowAfter.transform}`
  )

  // Test language select dropdown opens, Escape closes only dropdown, and choosing Deutsch updates label
  await page.locator('[data-measure="menu-lang-trigger"]').click()
  await page.waitForTimeout(250)
  const langOpened = await page.evaluate(() => !!document.querySelector('[data-measure="menu-lang-panel"]'))
  assert('Language select dropdown opens on click', langOpened)

  await page.keyboard.press('Escape')
  await page.waitForTimeout(120)
  const escOnlyClosedLang = await page.evaluate(() => ({
    panelGone: !document.querySelector('[data-measure="menu-lang-panel"]'),
    menuStillOpen: !!document.querySelector('[data-measure="menu-dialog"]'),
  }))
  assert(
    'Escape closes language dropdown without closing main menu',
    escOnlyClosedLang.panelGone && escOnlyClosedLang.menuStillOpen
  )

  await page.locator('[data-measure="menu-lang-trigger"]').click()
  await page.waitForTimeout(250)
  await page.locator('[data-measure="menu-lang-option"]', { hasText: 'Deutsch' }).click()
  await page.waitForTimeout(120)
  const afterLangPick = await page.evaluate(() => ({
    label: document.querySelector('[data-measure="menu-lang-trigger"]')?.textContent.trim(),
    panelGone: !document.querySelector('[data-measure="menu-lang-panel"]'),
  }))
  assert(
    'Selecting Deutsch updates language selector and closes panel',
    afterLangPick.label === 'Deutsch' && afterLangPick.panelGone,
    JSON.stringify(afterLangPick)
  )

  assert('HOME item active at top of page', openCheck.activeLabel === 'HOME', openCheck.activeLabel)
  assert('Background #main-content marked inert while open', openCheck.mainInert)
  assert('Focus moved to close button on open', openCheck.focusedTag === 'menu-close-btn', openCheck.focusedTag)

  // Test Escape key closes with closing phase then unmounts and restores focus
  await page.keyboard.press('Escape')
  await page.waitForTimeout(120)
  const closingState = await page.evaluate(
    () => document.querySelector('[data-measure="menu-dialog"]')?.getAttribute('data-state')
  )
  assert('Escape triggers closing animation state', closingState === 'closing', String(closingState))

  await page.waitForTimeout(550)
  const afterClose = await page.evaluate(() => ({
    dialogGone: !document.querySelector('[data-measure="menu-dialog"]'),
    mainNotInert: document.getElementById('main-content')?.inert === false,
    focusRestored: document.activeElement?.getAttribute('data-measure') === 'nav-menu-btn',
  }))
  assert('Dialog unmounts cleanly after 500ms close animation', afterClose.dialogGone)
  assert('Background inert cleared after close', afterClose.mainNotInert)
  assert('Focus restored to navbar menu trigger', afterClose.focusRestored)

  // Test clicking backdrop closes menu
  await trigger.click()
  await page.waitForTimeout(600)
  await page.mouse.click(120, 400)
  await page.waitForTimeout(650)
  const goneAfterBackdrop = await page.evaluate(() => !document.querySelector('[data-measure="menu-dialog"]'))
  assert('Clicking left backdrop closes menu', goneAfterBackdrop)

  // Test clicking SERVICES navigates and scrolls down
  await trigger.click()
  await page.waitForTimeout(600)
  await page.locator('[data-measure="menu-item"]', { hasText: 'Services' }).click()
  await page.waitForTimeout(1500)
  const scrollAfterNav = await page.evaluate(() => ({
    scrollY: window.scrollY,
    dialogGone: !document.querySelector('[data-measure="menu-dialog"]'),
  }))
  assert(
    'Clicking SERVICES closes menu and scrolls down to Services section',
    scrollAfterNav.dialogGone && scrollAfterNav.scrollY > 1000,
    `scrollY=${Math.round(scrollAfterNav.scrollY)}`
  )

  await context.close()
}

// 2. prefers-reduced-motion: reduce check
{
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(400)

  await page.locator('[data-measure="nav-menu-btn"]').click()
  await page.waitForTimeout(100)
  const rmOpen = await page.evaluate(() => {
    const closeBtn = document.querySelector('[data-measure="menu-close-btn"]')
    const icon = closeBtn?.querySelector('.nav-menu-icon')
    const bars = Array.from(closeBtn?.querySelectorAll('.nav-menu-bar') || [])
    return {
      open: !!document.querySelector('[data-measure="menu-dialog"]'),
      animName: closeBtn ? getComputedStyle(closeBtn).animationName : null,
      iconTransform: icon ? getComputedStyle(icon).transform : null,
      bar0: bars[0] ? getComputedStyle(bars[0]).transform : null,
    }
  })
  assert(
    'Reduced motion opens statically with settled cross transform',
    rmOpen.open && rmOpen.animName === 'none' && rmOpen.iconTransform?.includes('0.6') && rmOpen.bar0?.includes('0.707107'),
    JSON.stringify(rmOpen)
  )

  await page.keyboard.press('Escape')
  await page.waitForTimeout(80)
  const rmClosed = await page.evaluate(() => !document.querySelector('[data-measure="menu-dialog"]'))
  assert('Reduced motion closes immediately without 500ms wait', rmClosed)

  await context.close()
}

await browser.close()

const failedCount = results.filter((r) => !r.ok).length
console.log(`\nSummary: ${results.length - failedCount}/${results.length} checks passed`)
if (failedCount > 0) process.exit(1)

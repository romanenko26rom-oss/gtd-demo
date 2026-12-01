#!/usr/bin/env node
/**
 * Fetches live site JS/CSS bundles and dumps section DOM/styles for Hero scroll,
 * Navbar pill, Cursor glow, Launch Trailer (Meet the Developer), and Ultimate Edition (Services).
 *
 * Usage:
 *   node tools/extract-live.mjs [--url=https://www.rockstargames.com/VI] [--out=.measure/live-extract]
 */

import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright-core'

const url = process.argv.find((a) => a.startsWith('--url='))?.slice(6) || 'https://www.rockstargames.com/VI'
const outDir = process.argv.find((a) => a.startsWith('--out='))?.slice(6) || '.measure/live-extract'

fs.mkdirSync(path.join(outDir, 'assets'), { recursive: true })

const browser = await chromium.launch({ headless: true })
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
  userAgent:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
})
const page = await context.newPage()

const savedFiles = []
page.on('response', async (res) => {
  try {
    const reqUrl = res.url()
    const ct = res.headers()['content-type'] || ''
    if (!reqUrl.includes('rockstargames.com') && !reqUrl.includes('media-rockstargames.com')) return
    if (ct.includes('javascript') || ct.includes('css') || reqUrl.endsWith('.js') || reqUrl.endsWith('.css')) {
      const body = await res.text()
      const cleanName = reqUrl
        .split('?')[0]
        .split('/')
        .slice(-2)
        .join('__')
        .replace(/[^a-zA-Z0-9._-]/g, '_')
      const filePath = path.join(outDir, 'assets', cleanName)
      fs.writeFileSync(filePath, body, 'utf8')
      savedFiles.push({ url: reqUrl, file: cleanName, size: body.length, ct })
    }
  } catch {
    // ignore opaque or aborted responses
  }
})

await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 })
try {
  await page.waitForLoadState('networkidle', { timeout: 20000 })
} catch {
  // ignore long-lived connections
}
await page.waitForTimeout(4500)

// Dismiss cookie banner
await page.evaluate(() => {
  const rejectBtn = document.querySelector('#onetrust-reject-all-handler, #onetrust-accept-btn-handler')
  if (rejectBtn) rejectBtn.click()
  const otSdk = document.querySelector('#onetrust-consent-sdk')
  if (otSdk) otSdk.remove()
})
await page.waitForTimeout(500)

// Scroll down through the first 5000px to trigger lazy chunks/videos for Hero, Launch Trailer, Ultimate Edition
for (let y = 0; y <= 6500; y += 500) {
  await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y)
  await page.waitForTimeout(250)
}
await page.evaluate(() => window.scrollTo(0, 0))
await page.waitForTimeout(500)

// Dump top-level DOM tree summary (first 4 sections + fixed overlays)
const domSummary = await page.evaluate(() => {
  const walk = (el, depth = 0, maxDepth = 7) => {
    if (!el || depth > maxDepth) return null
    const tag = el.tagName?.toLowerCase()
    if (!tag || ['script', 'style', 'noscript', 'link', 'meta', 'path'].includes(tag)) return null
    const r = el.getBoundingClientRect()
    const cs = getComputedStyle(el)
    const textDirect = Array.from(el.childNodes)
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent.trim())
      .filter(Boolean)
      .join(' ')
      .slice(0, 140)
    const node = {
      tag,
      id: el.id || undefined,
      className: typeof el.className === 'string' && el.className ? el.className.slice(0, 140) : undefined,
      ariaLabel: el.getAttribute('aria-label') || undefined,
      role: el.getAttribute('role') || undefined,
      text: textDirect || undefined,
      src: tag === 'img' || tag === 'video' || tag === 'source' ? (el.currentSrc || el.getAttribute('src') || '').slice(-100) : undefined,
      rect: {
        x: Math.round(r.x),
        y: Math.round(r.y + window.scrollY),
        w: Math.round(r.width),
        h: Math.round(r.height),
      },
      pos: cs.position,
      z: cs.zIndex,
      bg: cs.backgroundColor !== 'rgba(0, 0, 0, 0)' ? cs.backgroundColor : undefined,
    }
    if (tag !== 'svg' && depth < maxDepth) {
      const children = Array.from(el.children)
        .map((c) => walk(c, depth + 1, maxDepth))
        .filter(Boolean)
      if (children.length) node.children = children
    }
    return node
  }
  return {
    scrollHeight: document.documentElement.scrollHeight,
    innerWidth: window.innerWidth,
    innerHeight: window.innerHeight,
    body: walk(document.body, 0, 8),
  }
})

fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(savedFiles, null, 2))
fs.writeFileSync(path.join(outDir, 'dom-summary.json'), JSON.stringify(domSummary, null, 2))
console.log(`Extracted ${savedFiles.length} JS/CSS assets and DOM summary to ${outDir}`)

await browser.close()

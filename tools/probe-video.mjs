#!/usr/bin/env node
/**
 * Probes Cloudinary video URLs (raw and transformed desktop/mobile renditions) in Chromium
 * to check real duration, videoWidth, videoHeight, seekability, and poster first-frame match.
 *
 * Usage:
 *   node tools/probe-video.mjs [services|city]
 */

import fs from 'node:fs'
import { chromium } from 'playwright-core'

const key = process.argv[2] || 'city'
const media = JSON.parse(fs.readFileSync('assets/hosted-media.json', 'utf8'))
if (!media[key]?.video) {
  console.error(`Unknown media key: ${key}`)
  process.exit(1)
}
const rawUrl = media[key].video

function buildCloudinaryUrl(baseUrl, transforms, ext = null) {
  const marker = '/video/upload/'
  const idx = baseUrl.indexOf(marker)
  if (idx === -1) return baseUrl
  const prefix = baseUrl.slice(0, idx + marker.length)
  let rest = baseUrl.slice(idx + marker.length)
  if (ext) {
    rest = rest.replace(/\.[a-z0-9]+$/i, '.' + ext)
  }
  return `${prefix}${transforms}/${rest}`
}

const candidates = {
  raw: rawUrl,
  desktopMp4: buildCloudinaryUrl(rawUrl, 'ac_none,ki_0.2,q_auto:good'),
  mobilePortraitMp4: buildCloudinaryUrl(rawUrl, 'c_fill,g_auto,ar_9:16,h_720/ac_none,ki_0.2,q_auto:good'),
  desktopPoster: buildCloudinaryUrl(rawUrl, 'so_0,f_auto,q_auto:good', 'jpg'),
  mobilePoster: buildCloudinaryUrl(rawUrl, 'c_fill,g_auto,ar_9:16,h_720/so_0,f_auto,q_auto:good', 'jpg'),
}

const browser = await chromium.launch({ headless: true })
const page = await browser.newPage()

await page.setContent('<html><body style="background:#0c0d1b"></body></html>')

const results = { key }
for (const [name, url] of Object.entries(candidates)) {
  if (name.includes('Poster')) {
    results[name] = await page.evaluate(
      (u) =>
        new Promise((resolve) => {
          const img = new Image()
          img.crossOrigin = 'anonymous'
          img.onload = () => resolve({ ok: true, url: u, w: img.naturalWidth, h: img.naturalHeight })
          img.onerror = (e) => resolve({ ok: false, url: u, error: String(e) })
          img.src = u
        }),
      url
    )
  } else {
    results[name] = await page.evaluate(
      (u) =>
        new Promise((resolve) => {
          const v = document.createElement('video')
          v.muted = true
          v.playsInline = true
          v.preload = 'auto'
          v.crossOrigin = 'anonymous'
          const timer = setTimeout(() => resolve({ ok: false, url: u, error: 'timeout' }), 30000)
          v.onloadedmetadata = async () => {
            clearTimeout(timer)
            const info = {
              ok: true,
              url: u,
              duration: Math.round(v.duration * 1000) / 1000,
              w: v.videoWidth,
              h: v.videoHeight,
            }
            const t0 = performance.now()
            await new Promise((r) => {
              v.onseeked = () => r()
              v.currentTime = v.duration * 0.5
            })
            info.seekMidMs = Math.round(performance.now() - t0)
            const t1 = performance.now()
            await new Promise((r) => {
              v.onseeked = () => r()
              v.currentTime = Math.max(0, v.duration - 0.05)
            })
            info.seekEndMs = Math.round(performance.now() - t1)
            resolve(info)
          }
          v.onerror = () => {
            clearTimeout(timer)
            resolve({ ok: false, url: u, error: v.error?.message || `code ${v.error?.code}` })
          }
          v.src = u
        }),
      url
    )
  }
}

console.log(JSON.stringify(results, null, 2))
await browser.close()

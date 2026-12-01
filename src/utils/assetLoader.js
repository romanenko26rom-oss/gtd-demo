import demoBannerImg from '@assets/site/banner/demo-banner.png'
import loaderLogoUrl from '@assets/brand/loader-logo.svg'
import ynNeonLogoUrl from '@assets/source/loading/yn-neon-logo.svg'

import desktopPoster from '@assets/site/hero/desktop/poster.avif'
import desktopPosterLogo from '@assets/site/hero/desktop/poster-logo.avif'
import desktopShard01 from '@assets/site/hero/desktop/shard-01.avif'
import desktopShard02 from '@assets/site/hero/desktop/shard-02.avif'
import desktopShard03 from '@assets/site/hero/desktop/shard-03.avif'
import desktopShard04 from '@assets/site/hero/desktop/shard-04.avif'
import desktopShard05 from '@assets/site/hero/desktop/shard-05.avif'
import desktopShard06 from '@assets/site/hero/desktop/shard-06.avif'
import desktopShard07 from '@assets/site/hero/desktop/shard-07.avif'
import desktopShard08 from '@assets/site/hero/desktop/shard-08.avif'
import desktopShard09 from '@assets/site/hero/desktop/shard-09.avif'
import desktopShard10 from '@assets/site/hero/desktop/shard-10.avif'
import desktopLogoVi from '@assets/site/hero/desktop/logo-vi.avif'
import desktopLogoGta from '@assets/site/hero/desktop/logo-gta.avif'

import mobilePoster from '@assets/site/hero/mobile/poster.avif'
import mobilePosterLogo from '@assets/site/hero/mobile/poster-logo.avif'
import mobileShard01 from '@assets/site/hero/mobile/shard-01.avif'
import mobileShard02 from '@assets/site/hero/mobile/shard-02.avif'
import mobileShard03 from '@assets/site/hero/mobile/shard-03.avif'
import mobileShard04 from '@assets/site/hero/mobile/shard-04.avif'
import mobileShard05 from '@assets/site/hero/mobile/shard-05.avif'
import mobileShard06 from '@assets/site/hero/mobile/shard-06.avif'
import mobileShard07 from '@assets/site/hero/mobile/shard-07.avif'
import mobileShard08 from '@assets/site/hero/mobile/shard-08.avif'
import mobileShard09 from '@assets/site/hero/mobile/shard-09.avif'
import mobileShard10 from '@assets/site/hero/mobile/shard-10.avif'
import mobileLogoVi from '@assets/site/hero/mobile/logo-vi.avif'
import mobileLogoGta from '@assets/site/hero/mobile/logo-gta.avif'

import {
  BANNER,
  BLOG,
  CLIENTS,
  FOOTER,
  HERO,
  HIGHLIGHTS,
  MEET_THE_DEVELOPER,
  MENU,
  MIAMI,
  NAVBAR,
  SERVICES,
} from '../content'
import { getScrubbedVideoSources } from './cloudinary'

const DESKTOP_HERO_IMAGES = [
  desktopShard01,
  desktopShard02,
  desktopShard03,
  desktopShard04,
  desktopShard05,
  desktopShard06,
  desktopShard07,
  desktopShard08,
  desktopShard09,
  desktopShard10,
  desktopLogoVi,
  desktopLogoGta,
  desktopPoster,
  desktopPosterLogo,
]

const MOBILE_HERO_IMAGES = [
  mobileShard01,
  mobileShard02,
  mobileShard03,
  mobileShard04,
  mobileShard05,
  mobileShard06,
  mobileShard07,
  mobileShard08,
  mobileShard09,
  mobileShard10,
  mobileLogoVi,
  mobileLogoGta,
  mobilePoster,
  mobilePosterLogo,
]

const CRITICAL_FONTS = [
  '400 16px "Outfit"',
  '500 16px "Outfit"',
  '700 16px "Outfit"',
  '700 16px "Barlow Condensed"',
  '900 16px "Barlow Condensed"',
]

const DEFAULT_FALLBACK_TIMEOUT_MS = 9500
const NONESSENTIAL_MEDIA_TIMEOUT_MS = 2600

function preloadImageFallback(url, onProgress) {
  return new Promise((resolve) => {
    const img = new Image()
    let settled = false
    const finish = (ok) => {
      if (settled) return
      settled = true
      onProgress(1)
      resolve(ok)
    }
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {}).finally(() => finish(true))
      } else {
        finish(true)
      }
    }
    img.onerror = () => finish(false)
    img.src = url
    if (img.complete && img.naturalWidth > 0) {
      finish(true)
    }
  })
}

/**
 * Fetches a same-origin or CORS-enabled asset with real byte-level progress via ReadableStream
 * when Content-Length is available, falling back to Image decode or response completion.
 */
async function fetchAssetWithProgress(url, { isImage = false, timeoutMs = 6000, onProgress }) {
  if (!url) {
    onProgress(1)
    return true
  }

  // Data URLs resolve immediately
  if (url.startsWith('data:')) {
    onProgress(1)
    return true
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null
  const timer = setTimeout(() => controller?.abort(), timeoutMs)

  try {
    const response = await fetch(url, {
      credentials: 'same-origin',
      signal: controller?.signal,
    })
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const totalBytes = Number(response.headers.get('content-length')) || 0
    if (response.body && typeof response.body.getReader === 'function' && totalBytes > 0) {
      const reader = response.body.getReader()
      let received = 0
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        if (value) {
          received += value.byteLength
          onProgress(Math.min(0.95, received / totalBytes))
        }
      }
    } else {
      await response.arrayBuffer()
      onProgress(0.95)
    }

    clearTimeout(timer)
    if (isImage) {
      await preloadImageFallback(url, () => {})
    }
    onProgress(1)
    return true
  } catch {
    clearTimeout(timer)
    if (isImage) {
      return preloadImageFallback(url, onProgress)
    }
    onProgress(1)
    return false
  }
}

/**
 * Probes an initial background video poster + lightweight metadata readiness without blocking
 * if the external CDN is slow or unreachable.
 */
function probeInitialVideo(posterUrl, videoUrl, onProgress) {
  return new Promise((resolve) => {
    let posterPct = 0
    let metaPct = 0
    let settled = false

    const emit = () => onProgress(posterPct * 0.65 + metaPct * 0.35)
    const finish = (ok) => {
      if (settled) return
      settled = true
      posterPct = 1
      metaPct = 1
      emit()
      resolve(ok)
    }

    const safety = setTimeout(() => finish(false), NONESSENTIAL_MEDIA_TIMEOUT_MS)

    const posterPromise = preloadImageFallback(posterUrl, (p) => {
      posterPct = Math.max(posterPct, p)
      emit()
    })

    const videoPromise = new Promise((resVideo) => {
      if (typeof document === 'undefined' || !videoUrl) {
        metaPct = 1
        emit()
        resVideo(true)
        return
      }
      const video = document.createElement('video')
      video.preload = 'metadata'
      video.muted = true
      video.playsInline = true
      const done = (ok) => {
        video.removeEventListener('loadedmetadata', onReady)
        video.removeEventListener('canplay', onReady)
        video.removeEventListener('error', onErr)
        video.src = ''
        metaPct = 1
        emit()
        resVideo(ok)
      }
      const onReady = () => done(true)
      const onErr = () => done(false)
      video.addEventListener('loadedmetadata', onReady, { once: true })
      video.addEventListener('canplay', onReady, { once: true })
      video.addEventListener('error', onErr, { once: true })
      video.src = videoUrl
      video.load()
    })

    Promise.allSettled([posterPromise, videoPromise]).then(([pRes, vRes]) => {
      clearTimeout(safety)
      const ok = pRes.status === 'fulfilled' && pRes.value !== false && vRes.status === 'fulfilled'
      finish(ok)
    })
  })
}

/**
 * Centralized critical-asset loading manager.
 * Tracks fonts, required SVGs, active above-the-fold hero images (with byte-level
 * progress where available), initial background video poster/metadata, and essential
 * application data. Guarantees monotonic progress and graceful fallback timeout.
 */
export function createAssetLoadingManager(options = {}) {
  const { fallbackTimeoutMs = DEFAULT_FALLBACK_TIMEOUT_MS } = options
  const listeners = new Set()
  const taskProgress = new Map()
  const taskWeights = new Map()
  const failedAssets = []

  let started = false
  let monotonicProgress = 0
  let ready = false
  let timedOut = false
  let loadedCount = 0
  let totalCount = 0
  let fallbackTimer = null

  const getSnapshot = () => ({
    progress: monotonicProgress,
    loadedCount,
    totalCount,
    ready,
    timedOut,
    failedAssets: [...failedAssets],
  })

  const notify = () => {
    const snap = getSnapshot()
    listeners.forEach((cb) => cb(snap))
  }

  const recomputeProgress = () => {
    let weightedSum = 0
    let totalWeight = 0
    for (const [id, weight] of taskWeights.entries()) {
      totalWeight += weight
      weightedSum += (taskProgress.get(id) || 0) * weight
    }
    const raw = totalWeight > 0 ? weightedSum / totalWeight : 1
    // Hold at 0.99 until all critical promises settle or fallback timeout fires
    const clamped = ready ? 1 : Math.min(0.99, raw)
    if (clamped > monotonicProgress) {
      monotonicProgress = clamped
    }
    notify()
  }

  const registerTask = (id, weight) => {
    taskWeights.set(id, weight)
    taskProgress.set(id, 0)
    totalCount += 1
  }

  const updateTask = (id, pct) => {
    const prev = taskProgress.get(id) || 0
    const next = Math.min(1, Math.max(prev, pct))
    if (next !== prev) {
      taskProgress.set(id, next)
      if (next >= 1 && prev < 1) {
        loadedCount += 1
      }
      recomputeProgress()
    }
  }

  const start = () => {
    if (started) return getSnapshot()
    started = true

    if (typeof window === 'undefined') {
      ready = true
      monotonicProgress = 1
      notify()
      return getSnapshot()
    }

    const isMobileHero = window.matchMedia('(max-aspect-ratio: 1 / 1)').matches
    const isPortraitPhone = window.matchMedia('(max-width: 767.98px) and (orientation: portrait)').matches
    const heroImages = [...(isMobileHero ? MOBILE_HERO_IMAGES : DESKTOP_HERO_IMAGES), demoBannerImg]
    const svgAssets = [loaderLogoUrl, ynNeonLogoUrl]
    const servicesVideo = getScrubbedVideoSources('services')
    const initialPoster = isPortraitPhone ? servicesVideo.mobilePoster : servicesVideo.desktopPoster
    const initialVideo = isPortraitPhone ? servicesVideo.mobileVideo : servicesVideo.desktopVideo

    // Register weighted critical tasks (total weight = 1.00)
    const fontWeightEach = 0.14 / CRITICAL_FONTS.length
    CRITICAL_FONTS.forEach((fontSpec, idx) => registerTask(`font:${idx}:${fontSpec}`, fontWeightEach))

    const svgWeightEach = 0.06 / svgAssets.length
    svgAssets.forEach((_, idx) => registerTask(`svg:${idx}`, svgWeightEach))

    const imgWeightEach = 0.62 / heroImages.length
    heroImages.forEach((_, idx) => registerTask(`hero-img:${idx}`, imgWeightEach))

    registerTask('video:initial-services', 0.12)
    registerTask('data:content-manifest', 0.06)

    const promises = []

    // 1. Critical Fonts
    CRITICAL_FONTS.forEach((fontSpec, idx) => {
      const id = `font:${idx}:${fontSpec}`
      const p = (document.fonts?.load ? document.fonts.load(fontSpec) : Promise.resolve())
        .then(() => {
          updateTask(id, 1)
        })
        .catch(() => {
          failedAssets.push(id)
          updateTask(id, 1)
        })
      promises.push(p)
    })

    // 2. Required SVG files
    svgAssets.forEach((url, idx) => {
      const id = `svg:${idx}`
      const p = fetchAssetWithProgress(url, {
        isImage: false,
        timeoutMs: 4000,
        onProgress: (pct) => updateTask(id, pct),
      }).then((ok) => {
        if (!ok) failedAssets.push(id)
        updateTask(id, 1)
      })
      promises.push(p)
    })

    // 3. Active Hero & Banner Images (byte-based ReadableStream when available)
    heroImages.forEach((url, idx) => {
      const id = `hero-img:${idx}`
      const p = fetchAssetWithProgress(url, {
        isImage: true,
        timeoutMs: 6500,
        onProgress: (pct) => updateTask(id, pct),
      }).then((ok) => {
        if (!ok) failedAssets.push(id)
        updateTask(id, 1)
      })
      promises.push(p)
    })

    // 4. Initial background video poster + lightweight metadata probe (non-blocking if offline)
    promises.push(
      probeInitialVideo(initialPoster, initialVideo, (pct) => {
        updateTask('video:initial-services', pct)
      }).then((ok) => {
        if (!ok) failedAssets.push('video:initial-services')
        updateTask('video:initial-services', 1)
      })
    )

    // 5. Essential application content data validation
    promises.push(
      Promise.resolve().then(() => {
        const valid = Boolean(
          BANNER && NAVBAR && MENU && HERO && MEET_THE_DEVELOPER && SERVICES && MIAMI && HIGHLIGHTS && CLIENTS && BLOG && FOOTER
        )
        if (!valid) failedAssets.push('data:content-manifest')
        updateTask('data:content-manifest', 1)
      })
    )

    const markAllReady = (wasTimedOut = false) => {
      if (ready) return
      ready = true
      timedOut = wasTimedOut
      monotonicProgress = 1
      if (fallbackTimer) {
        clearTimeout(fallbackTimer)
        fallbackTimer = null
      }
      notify()
    }

    fallbackTimer = setTimeout(() => {
      markAllReady(true)
    }, fallbackTimeoutMs)

    const fontsReadyPromise = document.fonts?.ready ? document.fonts.ready.catch(() => {}) : Promise.resolve()
    Promise.allSettled([...promises, fontsReadyPromise]).then(() => {
      markAllReady(false)
    })

    return getSnapshot()
  }

  const subscribe = (cb) => {
    listeners.add(cb)
    cb(getSnapshot())
    return () => {
      listeners.delete(cb)
    }
  }

  const destroy = () => {
    if (fallbackTimer) {
      clearTimeout(fallbackTimer)
      fallbackTimer = null
    }
    listeners.clear()
  }

  return { start, subscribe, getSnapshot, destroy }
}

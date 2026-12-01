import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { createAssetLoadingManager } from '../utils/assetLoader'
import { LoaderContext } from './useLoader'

const FIRST_LOADER_TIMEOUT_MS = 5000

async function waitForFonts() {
  if (typeof document === 'undefined' || !document.fonts) return
  try {
    await Promise.allSettled([
      document.fonts.load('400 16px "Outfit"'),
      document.fonts.load('500 16px "Outfit"'),
      document.fonts.load('700 16px "Outfit"'),
      document.fonts.load('700 16px "Barlow Condensed"'),
      document.fonts.load('900 16px "Barlow Condensed"'),
      document.fonts.ready,
    ])
  } catch {
    // Continue even if a font load call rejects
  }
}

export function LoaderProvider({ children }) {
  const listenersRef = useRef(new Map())
  const navRef = useRef(null)
  const bannerRef = useRef(null)
  const assetManagerRef = useRef(null)
  const assetProgressRef = useRef({
    progress: 0,
    ready: false,
    timedOut: false,
    loadedCount: 0,
    totalCount: 0,
    failedAssets: [],
  })

  const [reducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  )
  const [fontsReady, setFontsReady] = useState(false)
  const [heroReady, setHeroReady] = useState(false)
  const [timedOut, setTimedOut] = useState(false)
  const [firstLoaderDone, setFirstLoaderDone] = useState(() => reducedMotion)
  const [isLoading, setIsLoading] = useState(() => !reducedMotion)

  const addEventListener = useCallback((event, cb) => {
    const map = listenersRef.current
    if (!map.has(event)) map.set(event, new Set())
    map.get(event).add(cb)
  }, [])

  const removeEventListener = useCallback((event, cb) => {
    listenersRef.current.get(event)?.delete(cb)
  }, [])

  const emitEvent = useCallback((event, payload) => {
    listenersRef.current.get(event)?.forEach((cb) => cb(payload))
  }, [])

  const markHeroReady = useCallback(() => {
    setHeroReady(true)
  }, [])

  const markFirstLoaderDone = useCallback(() => {
    setFirstLoaderDone(true)
    emitEvent('first-loader-done')
  }, [emitEvent])

  // Start centralized critical-asset loading manager once on initial page load
  useEffect(() => {
    if (reducedMotion) {
      assetProgressRef.current = {
        progress: 1,
        ready: true,
        timedOut: false,
        loadedCount: 1,
        totalCount: 1,
        failedAssets: [],
      }
      return undefined
    }

    const manager = createAssetLoadingManager({ fallbackTimeoutMs: 9500 })
    assetManagerRef.current = manager

    const unsub = manager.subscribe((snapshot) => {
      assetProgressRef.current = snapshot
      emitEvent('asset-progress', snapshot)
    })

    manager.start()

    return () => {
      unsub()
      manager.destroy()
      assetManagerRef.current = null
    }
  }, [emitEvent, reducedMotion])

  // Track initial fonts readiness for the first loading screen handoff
  useEffect(() => {
    let active = true
    waitForFonts().then(() => {
      if (active) setFontsReady(true)
    })
    const timer = setTimeout(() => {
      if (active) setTimedOut(true)
    }, FIRST_LOADER_TIMEOUT_MS)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [])

  const firstLoaderReady = fontsReady || timedOut
  const assetsReady = (fontsReady && heroReady) || timedOut

  // Lock page scroll while loaders & Hero intro hold scroll lock; unlock on "enable-scroll"
  useEffect(() => {
    if (reducedMotion) return undefined
    const root = document.documentElement
    const body = document.body
    root.dataset.loading = 'true'
    body.style.overflow = 'hidden'

    const unlock = () => {
      delete root.dataset.loading
      body.style.overflow = ''
      setIsLoading(false)
    }
    addEventListener('enable-scroll', unlock)
    return () => {
      removeEventListener('enable-scroll', unlock)
      delete root.dataset.loading
      body.style.overflow = ''
    }
  }, [addEventListener, removeEventListener, reducedMotion])

  const value = useMemo(
    () => ({
      addEventListener,
      removeEventListener,
      emitEvent,
      markHeroReady,
      markFirstLoaderDone,
      firstLoaderReady,
      firstLoaderDone,
      assetsReady,
      heroReady,
      assetProgressRef,
      isLoading,
      reducedMotion,
      navRef,
      bannerRef,
    }),
    [
      addEventListener,
      removeEventListener,
      emitEvent,
      markHeroReady,
      markFirstLoaderDone,
      firstLoaderReady,
      firstLoaderDone,
      assetsReady,
      heroReady,
      isLoading,
      reducedMotion,
    ]
  )

  return <LoaderContext.Provider value={value}>{children}</LoaderContext.Provider>
}

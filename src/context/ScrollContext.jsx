import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

import { MENU } from '../content'
import { useLoader } from './useLoader'
import { ScrollContext } from './useScroll'

gsap.registerPlugin(ScrollTrigger)

const MENU_CLOSE_MS = 500

function detectActiveMenuId() {
  if (typeof window === 'undefined') return 'home'
  if (window.scrollY < 160) return 'home'

  const midpoint = window.innerHeight * 0.45
  let bestId = 'home'
  for (const item of MENU.items) {
    if (item.id === 'home') continue
    const el = document.querySelector(item.target)
    if (!el) continue
    if (el.getBoundingClientRect().top <= midpoint) {
      bestId = item.id
    }
  }
  return bestId
}

export function ScrollProvider({ children }) {
  const { isLoading, reducedMotion } = useLoader()
  const lenisRef = useRef(null)
  const cursorGlowRef = useRef(null)
  const bgRef = useRef(null)
  const bgOverlayRef = useRef(null)
  const navCtaWrapRef = useRef(null)
  const menuTriggerRef = useRef(null)
  const menuCloseTimerRef = useRef(null)
  const [navCtaVisible, setNavCtaVisible] = useState(false)
  const [menuPhase, setMenuPhase] = useState('closed') // 'closed' | 'open' | 'closing'
  const [activeMenuId, setActiveMenuId] = useState('home')

  const menuOpen = menuPhase === 'open'
  const menuMounted = menuPhase !== 'closed'

  // Initialize Lenis smooth scrolling matching live GTA VI ScrollProvider
  useEffect(() => {
    if (reducedMotion || ScrollTrigger.isTouch === 1) return undefined

    const lenis = new Lenis({
      lerp: 0.07,
      wheelMultiplier: 1.2,
      prevent: (node) =>
        node.hasAttribute('data-scroll-locked') || node.hasAttribute('data-scroll'),
    })
    lenisRef.current = lenis

    const onWheelDetect = (e) => {
      if (Math.abs(e.deltaY) >= 60) {
        lenis.options.lerp = 0.09
        lenis.options.wheelMultiplier = 2
      }
    }
    window.addEventListener('wheel', onWheelDetect, { passive: true, once: true })

    lenis.on('scroll', ScrollTrigger.update)

    const onTick = (time) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(onTick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      window.removeEventListener('wheel', onWheelDetect)
      gsap.ticker.remove(onTick)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [reducedMotion])

  // Sync Lenis pause/resume with Loader scroll lock and Navigation Menu open state
  useEffect(() => {
    const lenis = lenisRef.current
    if (!lenis) return
    if (isLoading || menuOpen) {
      lenis.stop()
    } else {
      lenis.start()
      ScrollTrigger.refresh()
    }
  }, [isLoading, menuOpen])

  const scrollToTop = useCallback((options = {}) => {
    const { immediate = false } = options
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate })
    } else {
      window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' })
    }
  }, [])

  const scrollToTarget = useCallback(
    (target, options = {}) => {
      const { immediate = reducedMotion, duration = 0.7 } = options
      if (!target || target === '#top') {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { immediate, duration })
        } else {
          window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' })
        }
        return
      }
      const el = typeof target === 'string' ? document.querySelector(target) : target
      if (!el) return
      if (lenisRef.current) {
        lenisRef.current.scrollTo(el, { immediate, duration })
      } else {
        el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth', block: 'start' })
      }
    },
    [reducedMotion]
  )

  useEffect(() => {
    return () => {
      if (menuCloseTimerRef.current) {
        clearTimeout(menuCloseTimerRef.current)
        menuCloseTimerRef.current = null
      }
    }
  }, [])

  const openMenu = useCallback(() => {
    if (menuCloseTimerRef.current) {
      clearTimeout(menuCloseTimerRef.current)
      menuCloseTimerRef.current = null
    }
    setActiveMenuId(detectActiveMenuId())
    setMenuPhase('open')
  }, [])

  const closeMenu = useCallback(
    (options = {}) => {
      const { target = null, nextActiveId = null } = options || {}
      if (nextActiveId) setActiveMenuId(nextActiveId)
      if (menuCloseTimerRef.current) {
        clearTimeout(menuCloseTimerRef.current)
        menuCloseTimerRef.current = null
      }

      const finish = () => {
        setMenuPhase('closed')
        if (target) {
          scrollToTarget(target, { immediate: reducedMotion, duration: 0.7 })
        } else {
          requestAnimationFrame(() => menuTriggerRef.current?.focus())
        }
      }

      if (reducedMotion) {
        finish()
        return
      }

      setMenuPhase('closing')
      menuCloseTimerRef.current = setTimeout(() => {
        menuCloseTimerRef.current = null
        finish()
      }, MENU_CLOSE_MS)
    },
    [reducedMotion, scrollToTarget]
  )

  const value = useMemo(
    () => ({
      lenisRef,
      cursorGlowRef,
      bgRef,
      bgOverlayRef,
      navCtaWrapRef,
      menuTriggerRef,
      navCtaVisible,
      setNavCtaVisible,
      menuPhase,
      menuOpen,
      menuMounted,
      activeMenuId,
      openMenu,
      closeMenu,
      scrollToTop,
      scrollToTarget,
    }),
    [
      navCtaVisible,
      menuPhase,
      menuOpen,
      menuMounted,
      activeMenuId,
      openMenu,
      closeMenu,
      scrollToTop,
      scrollToTarget,
    ]
  )

  return <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>
}

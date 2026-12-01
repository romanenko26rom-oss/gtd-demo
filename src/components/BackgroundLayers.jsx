import { useEffect } from 'react'
import gsap from 'gsap'

import { useLoader } from '../context/useLoader'
import { useScroll } from '../context/useScroll'

function BackgroundLayers() {
  const { reducedMotion } = useLoader()
  const { cursorGlowRef, bgRef, bgOverlayRef } = useScroll()

  useEffect(() => {
    const glow = cursorGlowRef.current
    if (!glow || reducedMotion) return undefined
    if (window.matchMedia('(pointer: coarse)').matches) return undefined

    gsap.set(glow, { xPercent: -50, yPercent: -50, x: 0, y: 0, opacity: 0 })

    const moveX = gsap.quickTo(glow, 'x', { duration: 0.4, ease: 'none' })
    const moveY = gsap.quickTo(glow, 'y', { duration: 0.4, ease: 'none' })

    const onPointerMove = (e) => {
      moveX(e.clientX)
      moveY(e.clientY)
    }

    const onPointerOver = (e) => {
      const target = e.target?.closest?.('button, a, [data-cursor="true"]')
      if (!target) return
      // Only boost spotlight when it is currently active (not faded out behind a full-bleed scene)
      const currentOp = parseFloat(getComputedStyle(glow).opacity) || 0
      if (currentOp < 0.05) return
      gsap.to(glow, { opacity: 1, duration: 0.5, ease: 'sine.inOut', overwrite: 'auto' })
    }

    const onPointerOut = (e) => {
      const target = e.target?.closest?.('button, a, [data-cursor="true"]')
      if (!target) return
      const related = e.relatedTarget?.closest?.('button, a, [data-cursor="true"]')
      if (related === target) return
      const currentOp = parseFloat(getComputedStyle(glow).opacity) || 0
      if (currentOp < 0.05) return
      gsap.to(glow, { opacity: 0.5, duration: 0.5, ease: 'sine.inOut', overwrite: 'auto' })
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('pointerover', onPointerOver, { passive: true })
    document.addEventListener('pointerout', onPointerOut, { passive: true })

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerover', onPointerOver)
      document.removeEventListener('pointerout', onPointerOut)
    }
  }, [cursorGlowRef, reducedMotion])

  return (
    <>
      <div
        ref={cursorGlowRef}
        className="cursor-glow"
        data-measure="cursor-glow"
        aria-hidden="true"
      />
      <div ref={bgRef} className="page-bg" aria-hidden="true" />
      <div ref={bgOverlayRef} className="page-bg-overlay" aria-hidden="true" />
    </>
  )
}

export default BackgroundLayers

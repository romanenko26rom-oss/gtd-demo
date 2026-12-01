import { useEffect, useRef, useState } from 'react'
import loaderLogoUrl from '@assets/brand/loader-logo.svg'
import { useLoader } from '../context/useLoader'

/**
 * First fullscreen loading screen (GTD wordmark silhouette shimmer).
 * Once fonts are ready and the active shimmer cycle lands cleanly, fades out its
 * logo and hands off seamlessly to the second YN Neon loading screen (z-index 99)
 * sharing the same dark navy/purple background so there is never a blank frame.
 */
function Loader() {
  const { firstLoaderReady, markFirstLoaderDone, reducedMotion } = useLoader()
  const overlayRef = useRef(null)
  const logoRef = useRef(null)
  const startedFadeRef = useRef(false)
  const [mounted, setMounted] = useState(() => !reducedMotion)

  useEffect(() => {
    if (reducedMotion || !firstLoaderReady || startedFadeRef.current) return
    startedFadeRef.current = true

    let cancelled = false

    const playHandoff = async () => {
      const logoEl = logoRef.current
      const overlayEl = overlayRef.current
      if (!logoEl || !overlayEl) {
        markFirstLoaderDone()
        setMounted(false)
        return
      }

      // Let the current shimmer pulse land cleanly before fading to the second loader
      const animations = logoEl.getAnimations ? logoEl.getAnimations({ subtree: true }) : []
      if (animations.length > 0) {
        await new Promise((resolve) => {
          let settled = false
          const done = () => {
            if (settled) return
            settled = true
            logoEl.removeEventListener('animationiteration', done)
            clearTimeout(safety)
            resolve()
          }
          const safety = setTimeout(done, 1900)
          logoEl.addEventListener('animationiteration', done)
        })
      }

      if (cancelled) return
      animations.forEach((anim) => anim.pause())

      // Fade out first logo smoothly
      const logoAnim = logoEl.animate([{ opacity: 0 }], {
        fill: 'forwards',
        easing: 'cubic-bezier(0.2, 0, 0.8, 1)',
        duration: 600,
        iterations: 1,
      })
      await logoAnim.finished
      if (cancelled) return

      // Trigger second YN Neon loading screen behind this overlay before cross-fading out
      markFirstLoaderDone()

      const overlayAnim = overlayEl.animate([{ opacity: 1 }, { opacity: 0 }], {
        fill: 'forwards',
        easing: 'cubic-bezier(0.4, 0, 0.8, 1)',
        duration: 450,
        iterations: 1,
      })
      await overlayAnim.finished
      if (cancelled) return

      setMounted(false)
    }

    playHandoff()

    return () => {
      cancelled = true
    }
  }, [firstLoaderReady, markFirstLoaderDone, reducedMotion])

  if (!mounted) return null

  const maskStyle = {
    '--loader-mask': `url("${loaderLogoUrl}")`,
  }

  return (
    <div
      ref={overlayRef}
      className="loader-overlay"
      role="status"
      aria-label="Loading Grand Theft Developer"
      data-loading="true"
      data-measure="loader-primary"
    >
      <div ref={logoRef} className="loader-logo" style={maskStyle} aria-hidden="true">
        <div className="loader-logo-glow" />
        <div className="loader-logo-fill" />
      </div>
    </div>
  )
}

export default Loader

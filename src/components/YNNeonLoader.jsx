import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

import { LOADER } from '../content'
import { useLoader } from '../context/useLoader'

// Exact original SVG geometry from assets/source/loading/yn-neon-logo.svg (viewBox 0 0 1448 1086)
const LETTER_Y_PATH = 'M102 195 H377 L467 347 L557 195 H802 L553 609 V863 H342 V605 Z'
const LETTER_N_PATH = 'M802 195 H945 L1105 426 V195 H1348 V863 H1098 L910 569 V863 H731 V313 Z'

const LOGO_TOP_Y = 195
const LOGO_BOTTOM_Y = 863
const LOGO_SPAN_Y = LOGO_BOTTOM_Y - LOGO_TOP_Y // 668 SVG units
const FALLBACK_COMPLETION_MS = 10500

/**
 * Second fullscreen loading screen using the exact YN neon SVG geometry.
 * Runs a 4-stage GSAP timeline driven by real critical-asset loading progress:
 *   Stage 01 (0–15%):   Thin neon laser outline reveal via real SVG path lengths
 *   Stage 02 (15–35%):  Soft magenta/violet + golden bottom neon activation & gentle pulse
 *   Stage 03 (35–100%): Bottom-to-top liquid sunset fill clipped strictly inside Y and N
 *   Stage 04 (100%):    Glow boost, light sweep, 250ms hold, indicator fade, logo scale + seamless Hero reveal
 */
function YNNeonLoader() {
  const {
    firstLoaderDone,
    heroReady,
    assetProgressRef,
    addEventListener,
    removeEventListener,
    emitEvent,
    reducedMotion,
  } = useLoader()

  const [mounted, setMounted] = useState(() => !reducedMotion)

  const overlayRef = useRef(null)
  const stageRef = useRef(null)
  const svgWrapRef = useRef(null)
  const yOutlineRef = useRef(null)
  const nOutlineRef = useRef(null)
  const glowGroupRef = useRef(null)
  const bottomGlowRef = useRef(null)
  const coreGroupRef = useRef(null)
  const fillRectRef = useRef(null)
  const fillEdgeRef = useRef(null)
  const sweepRectRef = useRef(null)
  const noteRef = useRef(null)
  const indicatorRef = useRef(null)
  const percentTextRef = useRef(null)

  const heroReadyRef = useRef(heroReady)
  useEffect(() => {
    heroReadyRef.current = heroReady
  }, [heroReady])

  useEffect(() => {
    if (reducedMotion || !firstLoaderDone) return undefined

    const overlayEl = overlayRef.current
    const svgWrapEl = svgWrapRef.current
    const yPath = yOutlineRef.current
    const nPath = nOutlineRef.current
    const glowGroup = glowGroupRef.current
    const bottomGlow = bottomGlowRef.current
    const coreGroup = coreGroupRef.current
    const fillRect = fillRectRef.current
    const fillEdge = fillEdgeRef.current
    const sweepRect = sweepRectRef.current
    const noteEl = noteRef.current
    const indicator = indicatorRef.current
    const percentText = percentTextRef.current

    if (
      !overlayEl ||
      !svgWrapEl ||
      !yPath ||
      !nPath ||
      !glowGroup ||
      !bottomGlow ||
      !coreGroup ||
      !fillRect ||
      !fillEdge ||
      !sweepRect ||
      !noteEl ||
      !indicator ||
      !percentText
    ) {
      emitEvent('fadeout')
      emitEvent('complete')
      return undefined
    }

    let disposed = false
    let stage2Done = false
    let stage4Started = false
    let fillTween = null
    let completionTl = null

    // Measure actual SVG path lengths for crisp stroke-dasharray / stroke-dashoffset reveal
    const yLen = Math.ceil(yPath.getTotalLength())
    const nLen = Math.ceil(nPath.getTotalLength())

    gsap.set(yPath, {
      strokeDasharray: yLen,
      strokeDashoffset: yLen,
      strokeWidth: 4.5,
      opacity: 0.15,
    })
    gsap.set(nPath, {
      strokeDasharray: nLen,
      strokeDashoffset: nLen,
      strokeWidth: 4.5,
      opacity: 0.15,
    })
    gsap.set(glowGroup, { opacity: 0 })
    gsap.set(bottomGlow, { opacity: 0 })
    gsap.set(coreGroup, { opacity: 0 })
    gsap.set(fillRect, { attr: { y: LOGO_BOTTOM_Y, height: 0 } })
    gsap.set(fillEdge, { attr: { y: LOGO_BOTTOM_Y - 6 }, opacity: 0 })
    gsap.set(sweepRect, { attr: { x: -460 }, opacity: 0 })
    gsap.set(noteEl, { opacity: 0, y: 6 })
    gsap.set(indicator, { opacity: 0 })

    // Proxy tracks strictly monotonic displayed percentage (0..100) with zero React re-renders
    const state = { pct: 0 }
    let highestPct = 0

    const applyDisplayState = () => {
      if (disposed) return
      if (state.pct < highestPct) state.pct = highestPct
      else highestPct = state.pct

      const clamped = Math.min(100, Math.max(0, highestPct))
      const rounded = Math.round(clamped)
      percentText.textContent = `${rounded}%`

      // Stage 03 liquid fill strictly mapped to 35%..100%
      const fillNorm = Math.min(1, Math.max(0, (clamped - 35) / 65))
      const fillH = fillNorm * LOGO_SPAN_Y
      const fillY = LOGO_BOTTOM_Y - fillH
      fillRect.setAttribute('y', fillY.toFixed(2))
      fillRect.setAttribute('height', fillH.toFixed(2))

      // Subtle illuminated horizontal edge riding cleanly at the top of the rising fill
      fillEdge.setAttribute('y', (fillY - 7).toFixed(2))
      const edgeFadeIn = Math.min(1, fillNorm / 0.06)
      const edgeFadeOut = fillNorm > 0.94 ? Math.max(0, (1 - fillNorm) / 0.06) : 1
      fillEdge.style.opacity = (fillNorm > 0.005 ? 0.88 * edgeFadeIn * edgeFadeOut : 0).toFixed(3)

      // Update accessible progress attribute cleanly
      overlayEl.setAttribute('aria-valuenow', String(rounded))
    }

    const startStage04Completion = () => {
      if (disposed || stage4Started) return
      stage4Started = true
      overlayEl.dataset.stage = 'complete'

      completionTl = gsap.timeline({
        onComplete: () => {
          if (disposed) return
          emitEvent('complete')
          setMounted(false)
        },
      })

      // 1. Brief neon glow boost + soft diagonal light sweep across filled YN logo
      completionTl.to(
        glowGroup,
        { opacity: 1, duration: 0.24, ease: 'power2.out' },
        0
      )
      completionTl.to(
        bottomGlow,
        { opacity: 0.9, duration: 0.24, ease: 'power2.out' },
        0
      )
      completionTl.fromTo(
        sweepRect,
        { attr: { x: -460 }, opacity: 0.95 },
        { attr: { x: 1620 }, opacity: 0.95, duration: 0.44, ease: 'power2.inOut' },
        0.04
      )
      completionTl.to(sweepRect, { opacity: 0, duration: 0.14, ease: 'power1.out' }, 0.4)

      // 2. Hold completed illuminated logo (~250ms), then fade out numeric indicator
      completionTl.to(
        indicator,
        { opacity: 0, y: 8, duration: 0.26, ease: 'power2.in' },
        0.68
      )

      // 3. Emit "fadeout" so Hero intro begins seamlessly behind the fading overlay (no blank frame)
      completionTl.call(
        () => {
          if (!disposed) emitEvent('fadeout')
        },
        null,
        0.92
      )

      // 4. Gently scale up YN logo while fading out the entire loading overlay
      completionTl.to(
        svgWrapEl,
        { scale: 1.07, duration: 0.78, ease: 'power2.inOut' },
        0.92
      )
      completionTl.to(
        overlayEl,
        { opacity: 0, duration: 0.78, ease: 'power2.inOut' },
        0.92
      )
    }

    const syncStage03Progress = (forceReady = false) => {
      if (disposed || !stage2Done || stage4Started) return

      const snap = assetProgressRef.current
      const allCriticalReady = forceReady || ((snap.ready || snap.timedOut) && heroReadyRef.current)
      // Map real asset progress [0..1] into display range [35..100]; cap at 97% until critical assets settle
      const targetPct = allCriticalReady
        ? 100
        : Math.min(97, Math.max(highestPct, 35 + snap.progress * 65))

      if (targetPct <= highestPct && !allCriticalReady) return

      overlayEl.dataset.stage = 'loading'
      const delta = Math.max(0, targetPct - state.pct)
      // Smoothly pace fast connections (~0.95s full rise) and track live updates smoothly on slow networks
      const duration = allCriticalReady
        ? Math.max(0.45, Math.min(1.0, (delta / 65) * 0.98))
        : Math.max(0.28, Math.min(0.65, (delta / 45) * 0.55))

      fillTween?.kill()
      fillTween = gsap.to(state, {
        pct: targetPct,
        duration,
        ease: allCriticalReady && delta > 35 ? 'power1.inOut' : 'power2.out',
        onUpdate: applyDisplayState,
        onComplete: () => {
          if (disposed) return
          applyDisplayState()
          const latest = assetProgressRef.current
          if (forceReady || ((latest.ready || latest.timedOut) && heroReadyRef.current)) {
            if (highestPct >= 99.5) {
              state.pct = 100
              highestPct = 100
              applyDisplayState()
              startStage04Completion()
            } else {
              syncStage03Progress(true)
            }
          }
        },
      })
    }

    // Stages 01 & 02 Master Intro Timeline (0% -> 15% -> 35%)
    overlayEl.dataset.stage = 'outline'
    const introTl = gsap.timeline({
      onComplete: () => {
        if (disposed) return
        stage2Done = true
        syncStage03Progress(false)
      },
    })

    // Stage 01 — Outline Reveal (0–15%, ~1.0s): laser-drawn Y then N with subtle stagger, transparent interiors
    introTl.to(indicator, { opacity: 1, duration: 0.4, ease: 'power1.out' }, 0.08)
    introTl.to(noteEl, { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' }, 0.16)
    introTl.to(
      yPath,
      {
        strokeDashoffset: 0,
        opacity: 1,
        duration: 0.88,
        ease: 'power2.inOut',
      },
      0
    )
    introTl.to(
      nPath,
      {
        strokeDashoffset: 0,
        opacity: 1,
        duration: 0.88,
        ease: 'power2.inOut',
      },
      0.16
    )
    introTl.to(
      state,
      {
        pct: 15,
        duration: 1.02,
        ease: 'power1.inOut',
        onUpdate: applyDisplayState,
      },
      0
    )

    // Stage 02 — Neon Activation (15–35%, ~0.62s): soft magenta/violet bloom + warm golden bottom + 1 gentle pulse
    introTl.call(
      () => {
        if (!disposed) overlayEl.dataset.stage = 'neon'
      },
      null,
      1.04
    )
    introTl.to(
      [yPath, nPath],
      { strokeWidth: 8, duration: 0.56, ease: 'power2.out' },
      1.04
    )
    introTl.to(
      coreGroup,
      { opacity: 0.86, duration: 0.48, ease: 'power2.out' },
      1.08
    )
    // Gentle single activation pulse on bloom & bottom golden light (no harsh flicker)
    introTl.to(
      glowGroup,
      { opacity: 0.92, duration: 0.34, ease: 'power2.out' },
      1.06
    )
    introTl.to(
      glowGroup,
      { opacity: 0.74, duration: 0.3, ease: 'sine.inOut' },
      1.4
    )
    introTl.to(
      bottomGlow,
      { opacity: 0.72, duration: 0.38, ease: 'power2.out' },
      1.12
    )
    introTl.to(
      bottomGlow,
      { opacity: 0.54, duration: 0.26, ease: 'sine.inOut' },
      1.5
    )
    introTl.to(
      state,
      {
        pct: 35,
        duration: 0.64,
        ease: 'power1.inOut',
        onUpdate: applyDisplayState,
      },
      1.04
    )

    // Subscribe to real asset progress updates
    const onAssetProgress = () => {
      if (stage2Done) syncStage03Progress(false)
    }
    addEventListener('asset-progress', onAssetProgress)

    // Explicit fallback timeout so the website always opens even if an external asset stalls
    const fallbackTimer = setTimeout(() => {
      if (!disposed) {
        stage2Done = true
        syncStage03Progress(true)
      }
    }, FALLBACK_COMPLETION_MS)

    return () => {
      disposed = true
      clearTimeout(fallbackTimer)
      removeEventListener('asset-progress', onAssetProgress)
      introTl.kill()
      fillTween?.kill()
      completionTl?.kill()
    }
  }, [
    firstLoaderDone,
    assetProgressRef,
    addEventListener,
    removeEventListener,
    emitEvent,
    reducedMotion,
  ])

  // Re-check completion when Hero DOM images report decoded
  useEffect(() => {
    if (reducedMotion || !firstLoaderDone || !heroReady) return
    emitEvent('asset-progress', assetProgressRef.current)
  }, [heroReady, firstLoaderDone, reducedMotion, emitEvent, assetProgressRef])

  if (!mounted) return null

  return (
    <div
      ref={overlayRef}
      className="yn-loader-overlay"
      role="progressbar"
      aria-label="Loading Grand Theft Developer experience"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      data-loading="true"
      data-measure="yn-loader"
      data-stage="waiting"
    >
      {/* Subtle animated ambient purple/magenta lighting & ultra-subtle film grain */}
      <div className="yn-loader-ambient" aria-hidden="true" />
      <div className="yn-loader-grain" aria-hidden="true" />

      <div ref={stageRef} className="yn-loader-stage">
        <div ref={svgWrapRef} className="yn-loader-logo-wrap" data-measure="yn-loader-logo">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 1448 1086"
            className="yn-loader-svg"
            role="img"
            aria-label="YN neon logo"
          >
            <defs>
              {/* Vertical GTA VI neon outline gradient: Pink -> Magenta -> Violet -> Sunset Orange -> Gold */}
              <linearGradient
                id="yn-neon-stroke"
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1="195"
                x2="0"
                y2="863"
              >
                <stop offset="0%" stopColor="#FF2DAA" />
                <stop offset="25%" stopColor="#C026FF" />
                <stop offset="50%" stopColor="#793BFF" />
                <stop offset="78%" stopColor="#FF7950" />
                <stop offset="100%" stopColor="#FFD45A" />
              </linearGradient>

              {/* Smooth luminous sunset liquid fill gradient */}
              <linearGradient
                id="yn-sunset-fill"
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1="195"
                x2="0"
                y2="863"
              >
                <stop offset="0%" stopColor="#FF2DAA" stopOpacity="0.94" />
                <stop offset="28%" stopColor="#C026FF" stopOpacity="0.92" />
                <stop offset="54%" stopColor="#793BFF" stopOpacity="0.92" />
                <stop offset="80%" stopColor="#FF7950" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#FFD45A" stopOpacity="0.98" />
              </linearGradient>

              {/* Soft warm golden lower glow accent */}
              <linearGradient
                id="yn-bottom-gold"
                gradientUnits="userSpaceOnUse"
                x1="0"
                y1="620"
                x2="0"
                y2="863"
              >
                <stop offset="0%" stopColor="#FF7950" stopOpacity="0" />
                <stop offset="55%" stopColor="#FF7950" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#FFD45A" stopOpacity="0.95" />
              </linearGradient>

              {/* Illuminated horizontal liquid edge riding at the top of the rising fill */}
              <linearGradient id="yn-fill-edge-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFF7E2" stopOpacity="0" />
                <stop offset="45%" stopColor="#FFF5F9" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#FFD45A" stopOpacity="0" />
              </linearGradient>

              {/* Stage 04 cinematic diagonal sheen */}
              <linearGradient id="yn-sweep-grad" x1="0%" y1="0%" x2="100%" y2="25%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                <stop offset="45%" stopColor="#FFF5FF" stopOpacity="0.32" />
                <stop offset="55%" stopColor="#FFD45A" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>

              {/* Lightweight GPU-friendly neon bloom filter */}
              <filter
                id="yn-neon-bloom"
                x="-18%"
                y="-18%"
                width="136%"
                height="136%"
                colorInterpolationFilters="sRGB"
              >
                <feGaussianBlur stdDeviation="9" />
              </filter>

              <filter
                id="yn-gold-bloom"
                x="-18%"
                y="-18%"
                width="136%"
                height="136%"
                colorInterpolationFilters="sRGB"
              >
                <feGaussianBlur stdDeviation="12" />
              </filter>

              {/* Exact original Y and N geometry clipPath for Stage 03 fill + Stage 04 light sweep */}
              <clipPath id="yn-letters-clip">
                <path d={LETTER_Y_PATH} />
                <path d={LETTER_N_PATH} />
              </clipPath>
            </defs>

            {/* Extremely subtle dark violet guide outline before Stage 01 draws */}
            <g
              fill="none"
              stroke="rgba(152, 139, 208, 0.1)"
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              <path d={LETTER_Y_PATH} />
              <path d={LETTER_N_PATH} />
            </g>

            {/* Stage 03: Liquid sunset fill & rising illuminated edge strictly inside Y and N */}
            <g clipPath="url(#yn-letters-clip)">
              <rect
                ref={fillRectRef}
                x="80"
                y={LOGO_BOTTOM_Y}
                width="1290"
                height="0"
                fill="url(#yn-sunset-fill)"
                data-measure="yn-fill-rect"
              />
              <rect
                ref={fillEdgeRef}
                x="80"
                y={LOGO_BOTTOM_Y - 7}
                width="1290"
                height="16"
                fill="url(#yn-fill-edge-grad)"
                opacity="0"
              />
              {/* Stage 04: Soft diagonal completion light sweep */}
              <rect
                ref={sweepRectRef}
                x="-460"
                y="140"
                width="360"
                height="800"
                fill="url(#yn-sweep-grad)"
                transform="skewX(-22)"
                opacity="0"
              />
            </g>

            {/* Stage 02: Soft magenta/violet neon bloom + subtle golden bottom accent */}
            <g
              ref={glowGroupRef}
              fill="none"
              stroke="url(#yn-neon-stroke)"
              strokeWidth="17"
              strokeLinejoin="round"
              strokeLinecap="round"
              filter="url(#yn-neon-bloom)"
              opacity="0"
            >
              <path d={LETTER_Y_PATH} />
              <path d={LETTER_N_PATH} />
            </g>

            <g
              ref={bottomGlowRef}
              fill="none"
              stroke="url(#yn-bottom-gold)"
              strokeWidth="22"
              strokeLinejoin="round"
              strokeLinecap="round"
              filter="url(#yn-gold-bloom)"
              opacity="0"
            >
              <path d={LETTER_Y_PATH} />
              <path d={LETTER_N_PATH} />
            </g>

            {/* Stage 01 & 02: Primary neon outlines drawn via real path lengths */}
            <g
              fill="none"
              stroke="url(#yn-neon-stroke)"
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              <path
                ref={yOutlineRef}
                d={LETTER_Y_PATH}
                strokeWidth="4.5"
                data-measure="yn-outline-y"
              />
              <path
                ref={nOutlineRef}
                d={LETTER_N_PATH}
                strokeWidth="4.5"
                data-measure="yn-outline-n"
              />
            </g>

            {/* Stage 02: Crisp luminous inner core stroke */}
            <g
              ref={coreGroupRef}
              fill="none"
              stroke="#FFF1FF"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
              opacity="0"
            >
              <path d={LETTER_Y_PATH} />
              <path d={LETTER_N_PATH} />
            </g>
          </svg>
          <p ref={noteRef} className="yn-loader-note" data-measure="yn-loader-note">
            {LOADER.ynNote}
          </p>
        </div>

        {/* Minimal numeric loading indicator (no spinner, no extra bar) */}
        <div
          ref={indicatorRef}
          className="yn-loader-indicator"
          data-measure="yn-loader-indicator"
        >
          <span
            ref={percentTextRef}
            className="yn-loader-percent"
            data-measure="yn-loader-percent"
          >
            0%
          </span>
          <span className="yn-loader-label" aria-hidden="true">
            LOADING
          </span>
        </div>
      </div>
    </div>
  )
}

export default YNNeonLoader

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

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

import { HERO } from '../content'
import { useLoader } from '../context/useLoader'
import { useScroll } from '../context/useScroll'

// 12 intro layers in exact live DOM order (shard-01..10, logo-vi, logo-gta)
const INTRO_LAYERS = [
  { desktop: desktopShard01, mobile: mobileShard01 },
  { desktop: desktopShard02, mobile: mobileShard02 },
  { desktop: desktopShard03, mobile: mobileShard03 },
  { desktop: desktopShard04, mobile: mobileShard04 },
  { desktop: desktopShard05, mobile: mobileShard05 },
  { desktop: desktopShard06, mobile: mobileShard06 },
  { desktop: desktopShard07, mobile: mobileShard07 },
  { desktop: desktopShard08, mobile: mobileShard08 },
  { desktop: desktopShard09, mobile: mobileShard09 },
  { desktop: desktopShard10, mobile: mobileShard10 },
  { desktop: desktopLogoVi, mobile: mobileLogoVi },
  { desktop: desktopLogoGta, mobile: mobileLogoGta },
]

// Exact shard z-depths, draw order, and reveal delays extracted from live GTA VI chunk 69892
const HERO_ENTER_DURATION = 2.6
const TOTAL_FRAMES = 140
const SHARD_FADE_IN_DELAY = 30 / TOTAL_FRAMES * HERO_ENTER_DURATION // 0.55714s
const DARK_TINT = '#0C0D1B'

const DESKTOP_SPEC = [
  { layer: 1, alpha: 0, z: -4314, revealDelay: 25 / 140 * HERO_ENTER_DURATION },
  { layer: 0, alpha: 0, z: -5337, revealDelay: 30 / 140 * HERO_ENTER_DURATION },
  { layer: 7, alpha: 0, z: -6533, revealDelay: 35 / 140 * HERO_ENTER_DURATION },
  { layer: 5, alpha: 0, z: -7760, revealDelay: 40 / 140 * HERO_ENTER_DURATION },
  { layer: 2, alpha: 0, z: -9177, revealDelay: 45 / 140 * HERO_ENTER_DURATION },
  { layer: 6, alpha: 0, z: -9440, revealDelay: 50 / 140 * HERO_ENTER_DURATION },
  { layer: 8, alpha: 0, z: -19197, revealDelay: 55 / 140 * HERO_ENTER_DURATION },
  { layer: 3, alpha: 0, z: -15243, revealDelay: 60 / 140 * HERO_ENTER_DURATION },
  { layer: 4, alpha: 0, z: -16634, revealDelay: 65 / 140 * HERO_ENTER_DURATION },
  { layer: 9, alpha: 0, z: -13435 },
  { layer: 10, alpha: 0, z: -13435 },
  { layer: 11, alpha: 1, z: -15853 },
]

// Mobile shard-06 (layer 5) is the center logoHole (rooftop-full-stack) and shard-10 (layer 9) is the bottom-right panel
const MOBILE_SPEC = [
  { layer: 1, alpha: 0, z: -4314, revealDelay: 25 / 140 * HERO_ENTER_DURATION },
  { layer: 6, alpha: 0, z: -5486, revealDelay: 30 / 140 * HERO_ENTER_DURATION },
  { layer: 4, alpha: 0, z: -6533, revealDelay: 35 / 140 * HERO_ENTER_DURATION },
  { layer: 3, alpha: 0, z: -7759, revealDelay: 40 / 140 * HERO_ENTER_DURATION },
  { layer: 2, alpha: 0, z: -8923, revealDelay: 45 / 140 * HERO_ENTER_DURATION },
  { layer: 0, alpha: 0, z: -10080, revealDelay: 50 / 140 * HERO_ENTER_DURATION },
  { layer: 7, alpha: 0, z: -11246, revealDelay: 55 / 140 * HERO_ENTER_DURATION },
  { layer: 9, alpha: 0, z: -12331, revealDelay: 60 / 140 * HERO_ENTER_DURATION },
  { layer: 8, alpha: 0, z: -13335, revealDelay: 65 / 140 * HERO_ENTER_DURATION },
  { layer: 5, alpha: 0, z: -13435 },
  { layer: 10, alpha: 0, z: -13435 },
  { layer: 11, alpha: 1, z: -15853 },
]

function createLayerState(imageIndex) {
  return {
    imageIndex,
    zIndex: imageIndex,
    x: 0,
    y: 0,
    z: 0,
    scale: 1,
    alpha: 1,
    reveal: 0,
    visible: true,
    shadowColor: 'rgba(0,0,0,0)',
    shadowOpacity: 0,
    shadowBlur: 0,
    shadowX: 0,
    shadowY: 0,
    mask: 1,
    maskSoftness: 200,
  }
}

function decodeImage(img) {
  if (!img) return Promise.resolve()
  if (img.complete && img.naturalWidth > 0) {
    return img.decode ? img.decode().catch(() => {}) : Promise.resolve()
  }
  return new Promise((resolve) => {
    const done = () => {
      img.removeEventListener('load', done)
      img.removeEventListener('error', done)
      if (img.decode) {
        img.decode().then(resolve, resolve)
      } else {
        resolve()
      }
    }
    img.addEventListener('load', done)
    img.addEventListener('error', done)
  })
}

function Tagline({ line1Ref, line2Ref }) {
  return (
    <div className="hero-tagline-group">
      <p ref={line1Ref} className="hero-tagline-line1">
        {HERO.taglineLines[0]}
      </p>
      <p ref={line2Ref} className="hero-tagline-line2">
        {HERO.taglineLines[1]}
      </p>
    </div>
  )
}

function TechTags({ listRef }) {
  return (
    <ul ref={listRef} className="hero-tech-list" aria-label="Core technologies">
      {HERO.techTags.map((tag) => (
        <li key={tag} className="hero-tech-item">
          {tag}
        </li>
      ))}
    </ul>
  )
}

function Hero() {
  const { addEventListener, removeEventListener, emitEvent, markHeroReady, reducedMotion, navRef, bannerRef } =
    useLoader()
  const { cursorGlowRef, navCtaWrapRef, setNavCtaVisible } = useScroll()
  const [introDone, setIntroDone] = useState(reducedMotion)

  const rootRef = useRef(null)
  const viewportRef = useRef(null)
  const contentRef = useRef(null)
  const posterBoxRef = useRef(null)
  const posterFrameRef = useRef(null)
  const posterBgRef = useRef(null)
  const posterLogoRef = useRef(null)
  const canvasRef = useRef(null)
  const mobileHeaderRef = useRef(null)
  const footerRef = useRef(null)
  const desktopLine1Ref = useRef(null)
  const desktopLine2Ref = useRef(null)
  const desktopCtaRef = useRef(null)
  const desktopTechRef = useRef(null)
  const mobileCtaRef = useRef(null)
  const mobileTechRef = useRef(null)
  const disclaimerRef = useRef(null)
  const chevronRef = useRef(null)

  // Preload and decode all active hero images before allowing the Loader to fade out
  useEffect(() => {
    let cancelled = false
    const root = rootRef.current
    if (!root) return undefined

    const imgs = reducedMotion
      ? Array.from(root.querySelectorAll('.hero-poster-frame img'))
      : Array.from(root.querySelectorAll('[data-hero-layer] img, .hero-poster-frame img'))

    Promise.all(imgs.map(decodeImage)).then(() => {
      if (!cancelled) markHeroReady()
    })

    return () => {
      cancelled = true
    }
  }, [markHeroReady, reducedMotion])

  // Run exact live layered shard intro when Loader emits "fadeout"
  useEffect(() => {
    if (reducedMotion) return undefined

    let timeline = null
    let swapTween = null
    let rafId = null
    let scratchCanvas = null
    let scratchCtx = null
    let disposed = false

    const playIntro = () => {
      const root = rootRef.current
      const canvas = canvasRef.current
      const posterBox = posterBoxRef.current
      const content = contentRef.current
      const viewport = viewportRef.current
      if (!root || !canvas || !posterBox || !content || !viewport) return

      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const layerImgs = Array.from(root.querySelectorAll('[data-hero-layer] img'))
      if (layerImgs.length < 12 || !layerImgs[0].naturalWidth) {
        // Fallback: reveal static hero immediately if any layer failed to load
        gsap.set(
          [
            content,
            posterFrameRef.current,
            mobileHeaderRef.current,
            footerRef.current,
            navRef.current,
            bannerRef.current,
            disclaimerRef.current,
            chevronRef.current,
          ].filter(Boolean),
          { autoAlpha: 1, scale: 1 }
        )
        gsap.set(canvas, { opacity: 0 })
        emitEvent('enable-scroll')
        setIntroDone(true)
        return
      }

      const isMobileRatio = window.matchMedia('(max-aspect-ratio: 1 / 1)').matches
      const isUltrawide = window.matchMedia('(min-aspect-ratio: 2.25 / 1)').matches
      const isNarrowPortrait = window.matchMedia('(max-aspect-ratio: 0.6 / 1)').matches
      const spec = isMobileRatio ? MOBILE_SPEC : DESKTOP_SPEC

      // Measure poster box cleanly at scale: 1 before GSAP scales contentRef to 1.4286
      const posterRect = posterBox.getBoundingClientRect()
      const natW = layerImgs[0].naturalWidth
      const natH = layerImgs[0].naturalHeight

      // Keep working sprite & canvas buffers fast (<=1280px sprite, <=1920px backing canvas)
      // matching the live site's 1224x688 optimized shard resolution for smooth 60fps even at 2560px
      const cssW = canvas.clientWidth
      const cssH = canvas.clientHeight
      const maxDpr = cssW > 1440 ? 1920 / cssW : 1.5
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr)
      canvas.width = Math.round(cssW * dpr)
      canvas.height = Math.round(cssH * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const workScale = Math.min(1, 1280 / natW)
      const workW = Math.round(natW * workScale)
      const workH = Math.round(natH * workScale)
      const endCamera = Math.max(posterRect.width / workW, posterRect.height / workH)
      const stage = { camera: endCamera }

      scratchCanvas = document.createElement('canvas')
      scratchCanvas.width = workW
      scratchCanvas.height = workH
      scratchCtx = scratchCanvas.getContext('2d')
      scratchCtx.imageSmoothingEnabled = true

      const layers = Array.from({ length: 12 }, (_, idx) => createLayerState(idx))
      const outerShards = spec.slice(0, 9).map((s) => layers[s.layer])
      const logoHole = layers[spec[9].layer]
      const viLogo = layers[spec[10].layer]
      const gtaLogo = layers[spec[11].layer]

      const renderFrame = () => {
        if (disposed) return
        const l = cssW
        const i = cssH
        ctx.clearRect(0, 0, l, i)
        ctx.save()

        // On narrow portrait (<0.6 aspect ratio), clip the final settled square layers to posterBox width
        // once all shards have landed so cross-fading into the 160/177 poster frame has zero edge pop
        if (isNarrowPortrait && timeline && timeline.time() >= HERO_ENTER_DURATION) {
          const clipW = posterRect.width
          const clipH = posterRect.height
          ctx.beginPath()
          ctx.rect((l - clipW) / 2, (i - clipH) / 2, clipW, clipH)
          ctx.clip()
        }

        const cx = l / 2
        const cy = i / 2
        ctx.translate(cx, cy)
        ctx.scale(stage.camera, stage.camera)
        ctx.translate(-cx, -cy)

        const sorted = [...layers].sort((a, b) => a.zIndex - b.zIndex)
        const f = workW
        const p = workH
        const g = (l - f) / 2
        const m = (i - p) / 2
        const halfW = f / 2
        const halfH = p / 2
        const drawX = Math.round(-halfW)
        const drawY = Math.round(-halfH)

        for (let idx = 0; idx < sorted.length; idx++) {
          const layer = sorted[idx]
          if (!layer.visible || layer.alpha <= 0) continue

          const img = layerImgs[layer.imageIndex]
          if (!img || !img.naturalWidth) continue

          const persp = 5000 / (5000 + Math.max(layer.z, -4999))
          const px = layer.x * persp
          const py = layer.y * persp
          const sc = layer.scale * persp

          ctx.save()
          ctx.globalAlpha = layer.alpha
          ctx.translate(g + px + halfW, m + py + halfH)
          if (sc !== 1) ctx.scale(sc, sc)

          // Neon glow aura for VI and wordmark (blur scaled proportionally to working buffer)
          if (layer.shadowOpacity > 0) {
            scratchCtx.clearRect(0, 0, f, p)
            scratchCtx.drawImage(img, 0, 0, f, p)
            scratchCtx.save()
            scratchCtx.globalCompositeOperation = 'source-in'
            scratchCtx.fillStyle = layer.shadowColor
            scratchCtx.fillRect(0, 0, f, p)
            scratchCtx.restore()

            const scaledBlur = layer.shadowBlur * workScale
            ctx.save()
            ctx.globalAlpha = layer.shadowOpacity
            ctx.filter = scaledBlur > 0 ? `blur(${scaledBlur.toFixed(1)}px)` : 'none'
            ctx.translate(layer.shadowX, layer.shadowY)
            ctx.drawImage(scratchCanvas, drawX, drawY)
            ctx.restore()
          }

          // Soft vertical top-to-bottom reveal mask for logo-gta
          const maskAmt = Math.max(0, Math.min(1, layer.mask))
          if (maskAmt <= 0) {
            ctx.restore()
            continue
          }

          if (maskAmt >= 1) {
            ctx.drawImage(img, drawX, drawY, f, p)
          } else {
            const cutY = Math.round(p * maskAmt)
            const softness = Math.min(Math.round(layer.maskSoftness * workScale), cutY, 0.5 * p)
            const solidEnd = Math.max(cutY - softness, 0)
            scratchCtx.clearRect(0, 0, f, p)
            scratchCtx.drawImage(img, 0, 0, f, p)
            scratchCtx.clearRect(0, cutY, f, p - cutY)
            if (softness > 0 && cutY > 0) {
              const grad = scratchCtx.createLinearGradient(0, 0, 0, cutY)
              grad.addColorStop(0, 'rgba(255,255,255,1)')
              grad.addColorStop(solidEnd / cutY, 'rgba(255,255,255,1)')
              grad.addColorStop(1, 'rgba(255,255,255,0)')
              scratchCtx.save()
              scratchCtx.globalCompositeOperation = 'destination-in'
              scratchCtx.fillStyle = grad
              scratchCtx.fillRect(0, 0, f, cutY)
              scratchCtx.restore()
            }
            ctx.drawImage(scratchCanvas, drawX, drawY)
          }

          // Dark silhouette tint (#0C0D1B) that fades out as shards fly into place
          if (layer.reveal > 0) {
            scratchCtx.clearRect(0, 0, f, p)
            scratchCtx.drawImage(img, 0, 0, f, p)
            scratchCtx.save()
            scratchCtx.globalCompositeOperation = 'source-in'
            scratchCtx.fillStyle = DARK_TINT
            scratchCtx.fillRect(0, 0, f, p)
            scratchCtx.restore()

            ctx.save()
            ctx.globalAlpha = layer.reveal
            ctx.drawImage(scratchCanvas, drawX, drawY)
            ctx.restore()
          }

          ctx.restore()
        }

        ctx.restore()
      }

      const scheduleRender = () => {
        if (rafId !== null) return
        rafId = requestAnimationFrame(() => {
          rafId = null
          renderFrame()
        })
      }

      // Build exact live GSAP timeline
      timeline = gsap.timeline({
        paused: true,
        defaults: { duration: HERO_ENTER_DURATION, ease: 'power3.inOut' },
        onStart: () => {
          gsap.set(viewport, { pointerEvents: 'none' })
        },
        onUpdate: scheduleRender,
      })

      spec.forEach((item, drawOrder) => {
        const layer = layers[item.layer]
        layer.zIndex = drawOrder
        layer.alpha = item.alpha
        timeline.from(layer, { z: item.z }, 0)

        if (outerShards.includes(layer)) {
          timeline.set(layer, { alpha: 0.5 }, SHARD_FADE_IN_DELAY)
          if (item.revealDelay != null) {
            timeline.from(
              layer,
              { reveal: 1, ease: 'power3.inOut', duration: HERO_ENTER_DURATION - item.revealDelay },
              item.revealDelay
            )
          }
        }
      })

      // VI logo fade-in + pink neon glow
      timeline.to(viLogo, { alpha: 1, duration: 30 / 140 * HERO_ENTER_DURATION, ease: 'none' }, 90 / 140 * HERO_ENTER_DURATION)
      timeline.fromTo(
        viLogo,
        { shadowColor: '#FFACFD', shadowOpacity: 0, shadowBlur: 18 },
        { shadowOpacity: 1, shadowBlur: 108, duration: 50 / 140 * HERO_ENTER_DURATION, ease: 'none' },
        110 / 140 * HERO_ENTER_DURATION
      )

      // Grand Theft Developer wordmark soft wipe + warm gold glow
      const gtaMaskDur = isUltrawide
        ? 80 / 140 * HERO_ENTER_DURATION
        : 115 / 140 * HERO_ENTER_DURATION
      timeline.from(gtaLogo, { mask: 0, duration: gtaMaskDur, ease: 'power1.out' }, 90 / 140 * HERO_ENTER_DURATION)
      timeline.fromTo(
        gtaLogo,
        { shadowColor: '#FFD398', shadowOpacity: 0, shadowBlur: 15 },
        { shadowOpacity: 1, duration: 30 / 140 * HERO_ENTER_DURATION, ease: 'none' },
        133 / 140 * HERO_ENTER_DURATION
      )

      // Center hole shard behind logo
      timeline.to(logoHole, { alpha: 1, duration: 25 / 140 * HERO_ENTER_DURATION, ease: 'sine.inOut' }, 130 / 140 * HERO_ENTER_DURATION)

      // Logo glow settle + shards brighten 0.5 -> 1.0
      timeline.to([viLogo, gtaLogo], { shadowOpacity: 0, duration: 60 / 140 * HERO_ENTER_DURATION, ease: 'power2.in' }, 163 / 140 * HERO_ENTER_DURATION)
      timeline.addLabel('afterShardsLand', HERO_ENTER_DURATION)
      timeline.to(outerShards, { alpha: 1, duration: 60 / 140 * HERO_ENTER_DURATION, ease: 'sine.inOut' }, 'afterShardsLand')

      // Whole Hero content zoom-out (1.4286 -> 1) and fade-in
      const zoomDur = 190 / TOTAL_FRAMES * HERO_ENTER_DURATION // 3.5286s
      const ctaDur = 42 / TOTAL_FRAMES * HERO_ENTER_DURATION // 0.78s
      const uiDur = 81 / TOTAL_FRAMES * HERO_ENTER_DURATION // 1.504s

      timeline.to(footerRef.current, { autoAlpha: 1, duration: 0 }, 0)
      timeline.from(content, { scale: 1.4286, duration: zoomDur, ease: 'power2.inOut' }, 0)
      timeline.from(content, { autoAlpha: 0, duration: HERO_ENTER_DURATION / 2, ease: 'power1.in' }, 0)

      // Primary CTA + tagline headline at "button" (t = 2.6s)
      timeline.addLabel('button', HERO_ENTER_DURATION)
      timeline.fromTo(
        [desktopCtaRef.current, mobileCtaRef.current, desktopLine1Ref.current].filter(Boolean),
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: ctaDur, ease: 'power1.in' },
        'button'
      )

      // Remaining Hero UI + Navbar at "heroUI" (t = 2.6s)
      timeline.addLabel('heroUI', HERO_ENTER_DURATION)
      timeline.fromTo(
        [
          mobileHeaderRef.current,
          desktopLine2Ref.current,
          desktopTechRef.current,
          mobileTechRef.current,
          disclaimerRef.current,
          navRef.current,
          bannerRef.current,
        ].filter(Boolean),
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: uiDur, ease: 'power1.inOut' },
        'heroUI'
      )

      const isTouch = window.matchMedia('(pointer: coarse)').matches
      if (!isTouch && cursorGlowRef.current) {
        timeline.fromTo(
          cursorGlowRef.current,
          { opacity: 0 },
          { opacity: 0.5, duration: uiDur, ease: 'power1.inOut' },
          'heroUI'
        )
      }

      // Seamless final swap: fade in the composited static poster+logo frame + scroll chevron as one unit, then hide canvas
      timeline.call(() => {
        renderFrame()
        swapTween = gsap.to([posterFrameRef.current, chevronRef.current].filter(Boolean), {
          autoAlpha: 1,
          duration: 0.5,
          ease: 'sine.inOut',
          onComplete: () => {
            emitEvent('enable-scroll')
            gsap.set(viewport, { pointerEvents: 'auto' })
            gsap.set(canvas, { opacity: 0 })
            setIntroDone(true)
          },
        })
      })

      renderFrame()
      timeline.play(0)
    }

    const handleResize = () => {
      if (timeline && timeline.isActive()) {
        timeline.progress(1)
      }
    }

    addEventListener('fadeout', playIntro)
    window.addEventListener('resize', handleResize)

    return () => {
      disposed = true
      removeEventListener('fadeout', playIntro)
      window.removeEventListener('resize', handleResize)
      if (rafId !== null) cancelAnimationFrame(rafId)
      timeline?.kill()
      swapTween?.kill()
    }
  }, [addEventListener, removeEventListener, emitEvent, reducedMotion, navRef, bannerRef, cursorGlowRef])

  // Exact live Hero scroll exit: pin hero, shrink 1 -> 0.9 (0.85 mobile), fade collage/UI then logo
  useEffect(() => {
    if (reducedMotion || !introDone) return undefined
    const root = rootRef.current
    const viewport = viewportRef.current
    if (!root || !viewport) return undefined

    const isMobile = window.matchMedia('(max-width: 767.98px)').matches
    const exitTl = gsap.timeline({
      paused: true,
      defaults: { duration: 100, ease: 'none' },
      scrollTrigger: {
        trigger: root,
        pin: true,
        pinSpacing: false,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        invalidateOnRefresh: true,
      },
    })

    if (chevronRef.current) {
      exitTl.fromTo(
        chevronRef.current,
        { autoAlpha: 1 },
        { autoAlpha: 0, duration: 40, ease: 'circ.out' },
        0
      )
    }

    exitTl.fromTo(root, { scale: 1 }, { scale: isMobile ? 0.85 : 0.9 }, 0)

    exitTl.fromTo(
      [footerRef.current, mobileHeaderRef.current, disclaimerRef.current, posterBgRef.current].filter(
        Boolean
      ),
      { autoAlpha: 1 },
      { autoAlpha: 0, duration: 70, ease: 'power3.out' },
      50
    )

    exitTl.fromTo(
      [root, viewport],
      { pointerEvents: 'auto' },
      { pointerEvents: 'none', duration: 0 },
      50
    )

    if (posterLogoRef.current) {
      exitTl.fromTo(
        posterLogoRef.current,
        { autoAlpha: 1 },
        { autoAlpha: 0, duration: 130, ease: 'power3.out' },
        50
      )
    }

    ScrollTrigger.refresh()

    return () => {
      exitTl.scrollTrigger?.kill()
      exitTl.kill()
    }
  }, [introDone, reducedMotion])

  // Exact live Navbar CTA ("Hire Me") pill reveal as Hero scrolls past 40%
  useEffect(() => {
    if (!introDone && !reducedMotion) return undefined
    const viewport = viewportRef.current
    const navCtaWrap = navCtaWrapRef.current
    if (!viewport || !navCtaWrap) return undefined

    const navTween = gsap.fromTo(
      navCtaWrap,
      { autoAlpha: 0 },
      {
        autoAlpha: 1,
        duration: reducedMotion ? 0 : 0.3,
        ease: 'power2.inOut',
        scrollTrigger: {
          trigger: viewport,
          start: reducedMotion ? 'bottom+=10% top' : 'top top-=40%',
          toggleActions: 'play none none reverse',
          onEnter: () => setNavCtaVisible(true),
          onLeaveBack: () => setNavCtaVisible(false),
        },
      }
    )

    return () => {
      navTween.scrollTrigger?.kill()
      navTween.kill()
    }
  }, [introDone, reducedMotion, navCtaWrapRef, setNavCtaVisible])

  // Subtle ambient pink pulse on Hero CTA pill (exact live 1.75s sine.inOut yoyo, paused on hover/focus)
  useEffect(() => {
    if (reducedMotion) return undefined
    const ctas = [desktopCtaRef.current, mobileCtaRef.current].filter(Boolean)
    if (!ctas.length) return undefined

    const pulse = gsap.timeline({
      repeat: -1,
      yoyo: true,
      defaults: { duration: 1.75, ease: 'sine.inOut' },
    })
    pulse.fromTo(
      ctas,
      {
        boxShadow: '0 2px 50px 0 rgba(255, 178, 198, 0.15)',
        color: '#2D2B4F',
        backgroundColor: '#ffb0c4',
      },
      {
        boxShadow: '0 2px 75px 0 hsla(344, 100%, 85%, 0.45)',
        color: '#693C56',
        backgroundColor: '#FED6E3',
      },
      0
    )

    const pause = () => pulse.pause().progress(0)
    const resume = () => pulse.play()
    ctas.forEach((el) => {
      el.addEventListener('mouseenter', pause)
      el.addEventListener('focusin', pause)
      el.addEventListener('mouseleave', resume)
      el.addEventListener('focusout', resume)
    })

    return () => {
      ctas.forEach((el) => {
        el.removeEventListener('mouseenter', pause)
        el.removeEventListener('focusin', pause)
        el.removeEventListener('mouseleave', resume)
        el.removeEventListener('focusout', resume)
      })
      pulse.kill()
    }
  }, [reducedMotion])

  const introClass = reducedMotion ? '' : ' hero--intro'

  return (
    <section
      ref={rootRef}
      id="top"
      className={`hero-section${introClass}`}
      data-measure="hero-root"
      aria-label="Hero"
    >
      <h1 className="sr-only">Grand Theft Developer</h1>

      <div ref={viewportRef} className="hero-inner" data-measure="hero-viewport">
        <div ref={contentRef} className="hero-stack">
          <div ref={mobileHeaderRef} className="hero-tagline-mobile">
            <Tagline />
          </div>

          <div
            ref={posterBoxRef}
            className="hero-poster"
            role="img"
            aria-label="Grand Theft Developer poster"
          >
            {!reducedMotion && (
              <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />
            )}

            <div ref={posterFrameRef} className="hero-poster-frame">
              <picture ref={posterBgRef} className="hero-poster-layer">
                <source media="(max-aspect-ratio: 1/1)" srcSet={mobilePoster} />
                <img
                  src={desktopPoster}
                  alt=""
                  width={2560}
                  height={1440}
                  decoding="async"
                  fetchPriority="high"
                />
              </picture>
              <picture ref={posterLogoRef} className="hero-poster-layer">
                <source media="(max-aspect-ratio: 1/1)" srcSet={mobilePosterLogo} />
                <img
                  src={desktopPosterLogo}
                  alt=""
                  width={2560}
                  height={1440}
                  decoding="async"
                  fetchPriority="high"
                />
              </picture>
            </div>
          </div>

          <div ref={footerRef} className="hero-bottom">
            <div className="hero-bottom-desktop">
              <Tagline line1Ref={desktopLine1Ref} line2Ref={desktopLine2Ref} />
              <a ref={desktopCtaRef} href={HERO.ctaHref} className="hero-cta">
                {HERO.ctaLabel}
              </a>
              <TechTags listRef={desktopTechRef} />
            </div>

            <div className="hero-bottom-mobile">
              <TechTags listRef={mobileTechRef} />
              <a ref={mobileCtaRef} href={HERO.ctaHref} className="hero-cta">
                {HERO.ctaLabel}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Hidden source <picture> elements for the 12 intro canvas layers (desktop 16:9 / mobile 1:1) */}
      {!reducedMotion &&
        INTRO_LAYERS.map((layer, index) => (
          <picture key={index} data-hero-layer="" className="hero-layer-source" aria-hidden="true">
            <source media="(max-aspect-ratio: 1/1)" srcSet={layer.mobile} />
            <img src={layer.desktop} alt="" decoding="async" fetchPriority="high" />
          </picture>
        ))}

      <p ref={disclaimerRef} className="hero-disclaimer">
        {HERO.disclaimer}
      </p>

      <svg
        ref={chevronRef}
        className={`hero-chevron${reducedMotion ? '' : ' hero-chevron--animated'}`}
        data-measure="hero-chevron"
        width="34"
        height="14"
        viewBox="0 0 34 14"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M33.5609 1.54346C34.0381 2.5875 33.6881 3.87821 32.7791 4.42633L17.0387 13.9181L1.48663 4.42115C0.580153 3.86761 0.235986 2.57483 0.717909 1.53365C1.19983 0.492464 2.32535 0.097152 3.23182 0.650692L17.0497 9.08858L31.051 0.64551C31.96 0.0973872 33.0837 0.499411 33.5609 1.54346Z"
          fill="currentColor"
        />
      </svg>
    </section>
  )
}

export default Hero

import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import cardTallDesktopImg from '@assets/site/services/card-tall-desktop.avif'
import cardTallMobileImg from '@assets/site/services/card-tall-mobile.avif'
import cardShortImg from '@assets/site/services/card-short.avif'

import { SERVICES } from '../content'
import { useLoader } from '../context/useLoader'
import { useScroll } from '../context/useScroll'
import { getScrubbedVideoSources } from '../utils/cloudinary'
import PromoCard from './PromoCard'

gsap.registerPlugin(ScrollTrigger)

// 1sec.mp4 is 1.417s (34 frames @ 24fps).
// Map playback across the active bright middle window [0.25 .. 0.80] of the Services scroll range
// (~44px/frame at 1440px), holding frame 0 while fading in and the final frame while cards rise.
const VIDEO_ACTIVE_START = 0.25
const VIDEO_ACTIVE_END = 0.8

function Services() {
  const { reducedMotion } = useLoader()
  const { cursorGlowRef } = useScroll()

  const rootRef = useRef(null)
  const videoWrapRef = useRef(null)
  const mediaScaleRef = useRef(null)
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const glowRef = useRef(null)
  const cardsWrapRef = useRef(null)

  const progressRef = useRef(0)
  const [videoReady, setVideoReady] = useState(false)
  const [isMobilePortrait, setIsMobilePortrait] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 767.98px) and (orientation: portrait)').matches
      : false
  )

  const sources = useMemo(() => getScrubbedVideoSources('services'), [])

  // Track portrait phone vs landscape/desktop for 9:16 subject-tracking Cloudinary crop
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767.98px) and (orientation: portrait)')
    const onChange = (e) => {
      setVideoReady(false)
      setIsMobilePortrait(e.matches)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Video-to-canvas frame scrubber: seeks cleanly without overlapping pending seeks
  useEffect(() => {
    if (reducedMotion) return undefined
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return undefined

    let rafId = null
    let disposed = false
    let ctx = canvas.getContext('2d')
    let seeking = false
    let lastDrawnTime = -1

    const drawVideoFrame = () => {
      if (disposed || !ctx || video.readyState < 2 || !video.videoWidth) return
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
      }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      lastDrawnTime = video.currentTime
      setVideoReady(true)
    }

    const computeTargetTime = () => {
      const dur = video.duration
      if (!Number.isFinite(dur) || dur <= 0) return 0
      const p = progressRef.current
      const norm = gsap.utils.clamp(
        0,
        1,
        (p - VIDEO_ACTIVE_START) / (VIDEO_ACTIVE_END - VIDEO_ACTIVE_START)
      )
      // Stay safely inside [0, dur - 0.02] so the final frame never blanks on EOF
      return norm * Math.max(0, dur - 0.02)
    }

    const tick = () => {
      if (disposed) return
      if (video.readyState >= 2 && Number.isFinite(video.duration) && video.duration > 0) {
        const target = computeTargetTime()
        if (!seeking && Math.abs(target - video.currentTime) > 0.015) {
          seeking = true
          try {
            video.currentTime = target
          } catch {
            seeking = false
          }
        } else if (Math.abs(video.currentTime - lastDrawnTime) > 0.005) {
          drawVideoFrame()
        }
      }
      rafId = requestAnimationFrame(tick)
    }

    const onLoadedData = () => {
      video.pause()
      const target = computeTargetTime()
      if (Math.abs(target - video.currentTime) > 0.01) {
        seeking = true
        video.currentTime = target
      } else {
        drawVideoFrame()
      }
    }

    const onSeeked = () => {
      seeking = false
      drawVideoFrame()
    }

    video.addEventListener('loadeddata', onLoadedData)
    video.addEventListener('seeked', onSeeked)
    if (video.readyState >= 2) {
      onLoadedData()
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      disposed = true
      if (rafId !== null) cancelAnimationFrame(rafId)
      video.removeEventListener('loadeddata', onLoadedData)
      video.removeEventListener('seeked', onSeeked)
    }
  }, [reducedMotion, isMobilePortrait])

  // Exact live Ultimate Edition (gihvh7) GSAP ScrollTriggers & cursor glow handoffs
  useEffect(() => {
    if (reducedMotion) return undefined
    const root = rootRef.current
    const videoWrap = videoWrapRef.current
    const mediaScale = mediaScaleRef.current
    const glow = glowRef.current
    const cardsWrap = cardsWrapRef.current
    const cursorGlow = cursorGlowRef.current

    if (!root || !videoWrap || !mediaScale || !glow || !cardsWrap) return undefined

    const isMobile = window.matchMedia('(max-width: 767.98px)').matches
    const enterStart = 'top top+=25%'

    const pinScaleTween = gsap.fromTo(
      mediaScale,
      { scale: 1 },
      {
        scale: 1.1,
        ease: 'none',
        scrollTrigger: {
          scrub: true,
          pinSpacing: false,
          pin: videoWrap,
          trigger: videoWrap,
          start: 'top top',
          endTrigger: cardsWrap,
          end: 'top top',
          invalidateOnRefresh: true,
        },
      }
    )

    const scrubTrigger = ScrollTrigger.create({
      scrub: true,
      trigger: videoWrap,
      start: enterStart,
      endTrigger: cardsWrap,
      end: 'top top',
      invalidateOnRefresh: true,
      onUpdate: ({ progress }) => {
        progressRef.current = progress
      },
    })

    const enterTl = gsap.timeline({
      paused: true,
      defaults: { duration: 100, ease: 'none' },
      scrollTrigger: {
        scrub: true,
        trigger: videoWrap,
        start: enterStart,
        end: '+=100%',
        invalidateOnRefresh: true,
      },
    })
    enterTl.fromTo(videoWrap, { autoAlpha: 0 }, { autoAlpha: 1, ease: 'power3.in', duration: 100 }, 0)
    enterTl.fromTo(
      videoWrap,
      { filter: 'brightness(0.2)' },
      { filter: 'brightness(1)', ease: 'power1.in', duration: 61 },
      0
    )

    const exitTl = gsap.timeline({
      paused: true,
      defaults: { duration: 100, ease: 'none' },
      scrollTrigger: {
        scrub: true,
        trigger: cardsWrap,
        start: isMobile ? 'top bottom-=40%' : 'top bottom-=20%',
        end: 'top top',
        invalidateOnRefresh: true,
      },
    })
    exitTl.to(videoWrap, { opacity: 0, duration: 100 }, 0)
    exitTl.fromTo(
      videoWrap,
      { filter: 'brightness(1)' },
      { filter: 'brightness(0.2)', duration: 20 },
      80
    )
    exitTl.to(glow, { opacity: 0, duration: 20 }, 80)

    let glowInTween = null
    let glowOutTween = null
    if (cursorGlow) {
      glowInTween = gsap.fromTo(
        cursorGlow,
        { opacity: 0 },
        {
          opacity: 0.5,
          immediateRender: false,
          scrollTrigger: {
            scrub: true,
            trigger: cardsWrap,
            start: 'top bottom+=25%',
            end: 'top bottom',
          },
        }
      )
      glowOutTween = gsap.to(cursorGlow, {
        opacity: 0,
        immediateRender: false,
        scrollTrigger: {
          scrub: true,
          trigger: cardsWrap,
          start: 'bottom center-=40%',
          end: '+=20%',
        },
      })
    }

    return () => {
      pinScaleTween.scrollTrigger?.kill()
      pinScaleTween.kill()
      scrubTrigger.kill()
      enterTl.scrollTrigger?.kill()
      enterTl.kill()
      exitTl.scrollTrigger?.kill()
      exitTl.kill()
      glowInTween?.scrollTrigger?.kill()
      glowInTween?.kill()
      glowOutTween?.scrollTrigger?.kill()
      glowOutTween?.kill()
    }
  }, [reducedMotion, cursorGlowRef])

  const [codeRescue, fullStackBuilds] = SERVICES.cards
  const activeVideoSrc = isMobilePortrait ? sources.mobileVideo : sources.desktopVideo
  const activePosterSrc = isMobilePortrait ? sources.mobilePoster : sources.desktopPoster

  return (
    <section
      ref={rootRef}
      id="services"
      className={`services-section${reducedMotion ? ' services-section--static' : ''}`}
      data-measure="services-root"
      aria-label="Services"
    >
      {/* Pinned scroll-scrubbed Cloudinary video backdrop */}
      <div ref={videoWrapRef} className="services-video-wrap" data-measure="services-video-wrap">
        <div className="services-scrollmation" aria-hidden="true">
          <div ref={mediaScaleRef} className="services-media-scale">
            {!reducedMotion && (
              <>
                <video
                  ref={videoRef}
                  key={activeVideoSrc}
                  src={activeVideoSrc}
                  muted
                  playsInline
                  preload="auto"
                  crossOrigin="anonymous"
                  className="services-video-source"
                  aria-hidden="true"
                />
                <canvas
                  ref={canvasRef}
                  className={`services-video-canvas${videoReady ? ' services-video-canvas--ready' : ''}`}
                  aria-hidden="true"
                />
              </>
            )}

            <picture className="services-video-poster" aria-hidden="true">
              <source
                media="(max-width: 767.98px) and (orientation: portrait)"
                srcSet={sources.mobilePoster}
              />
              <img
                src={activePosterSrc}
                alt=""
                className="services-video-poster-img"
                decoding="async"
              />
            </picture>
          </div>
        </div>
      </div>

      {/* Subtle radial glow behind cards */}
      <div className="services-glow-wrap" aria-hidden="true">
        <div ref={glowRef} className="services-glow" data-measure="services-glow" />
      </div>

      {/* Two Services cards */}
      <div
        ref={cardsWrapRef}
        className="services-cards-wrap page-grid"
        data-measure="services-cards-wrap"
      >
        <PromoCard
          href={codeRescue.href}
          width="full"
          height="tall"
          horizontalAlign="right"
          verticalAlign="center"
          desktopSrc={cardTallDesktopImg}
          mobileSrc={cardTallMobileImg}
          title={codeRescue.title}
          body={codeRescue.text}
          ctaLabel={codeRescue.ctaLabel}
          ctaIcon="arrow"
          ctaTheme="peach"
          headlineSizeOverride={2}
          cardClassName="services-card-tall"
          measureKey="services-card"
        />

        <PromoCard
          href={fullStackBuilds.href}
          width="full"
          height="short"
          horizontalAlign="right"
          verticalAlign="bottom"
          desktopSrc={cardShortImg}
          eyebrow={fullStackBuilds.eyebrow}
          titleLines={fullStackBuilds.titleLines}
          body={fullStackBuilds.text}
          ctaLabel={fullStackBuilds.ctaLabel}
          ctaIcon="arrow"
          ctaTheme="lime"
          headlineSizeOverride={2}
          cardClassName="services-card-short"
          measureKey="services-card"
        />
      </div>
    </section>
  )
}

export default Services

import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import { MIAMI } from '../content'
import { useLoader } from '../context/useLoader'
import { useScroll } from '../context/useScroll'
import { getScrubbedVideoSources } from '../utils/cloudinary'

gsap.registerPlugin(ScrollTrigger)

// video2.mp4 is 6.208s (149 frames @ 24fps).
// Map playback across [0.05 .. 0.92] of the Miami scroll range (~18px/frame at 1440px),
// holding frame 0 while fading in and the final frame as the radial mask finishes dissolving.
const VIDEO_ACTIVE_START = 0.05
const VIDEO_ACTIVE_END = 0.92

function MiamiSection() {
  const { reducedMotion } = useLoader()
  const { cursorGlowRef } = useScroll()

  const rootRef = useRef(null)
  const videoWrapRef = useRef(null)
  const mediaScaleRef = useRef(null)
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const contentRef = useRef(null)

  const progressRef = useRef(0)
  const [videoReady, setVideoReady] = useState(false)
  const [isMobilePortrait, setIsMobilePortrait] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 767.98px) and (orientation: portrait)').matches
      : false
  )

  const sources = useMemo(() => getScrubbedVideoSources('city'), [])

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
    const ctx = canvas.getContext('2d')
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

  // Exact live Vice City, USA. (n5j5p6) ScrollTriggers: pin + scale, fade-in, radial-mask dissolve,
  // cursor glow handoff, and scrolling bio text gradient shift
  useEffect(() => {
    if (reducedMotion) return undefined
    const root = rootRef.current
    const videoWrap = videoWrapRef.current
    const mediaScale = mediaScaleRef.current
    const content = contentRef.current
    const cursorGlow = cursorGlowRef.current

    if (!root || !videoWrap || !mediaScale || !content) return undefined

    const isMobile = window.matchMedia('(max-width: 767.98px)').matches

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
          endTrigger: content,
          end: 'top top',
          invalidateOnRefresh: true,
        },
      }
    )

    const scrubTrigger = ScrollTrigger.create({
      scrub: true,
      trigger: root,
      start: 'top top',
      endTrigger: content,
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
        trigger: root,
        start: 'top top',
        end: isMobile ? '+=100%' : '+=150%',
        invalidateOnRefresh: true,
      },
    })
    enterTl.fromTo(
      videoWrap,
      { autoAlpha: 0 },
      { autoAlpha: 1, ease: 'power3.in', duration: 100 },
      0
    )

    const maskFrom = `radial-gradient(${isMobile ? '250%' : '150%'} 150% at 50% 50%, rgba(0, 0, 0, 1) 100%, rgba(0, 0, 0, 0.5) 150%)`
    const maskTo = `radial-gradient(${isMobile ? '200%' : '100%'} 100% at 50% ${isMobile ? '-40%' : '-50%'}, rgba(0, 0, 0, 1) 50%, rgba(0, 0, 0, 0.25) 90%)`

    const exitTl = gsap.timeline({
      paused: true,
      defaults: { duration: 100, ease: 'none', immediateRender: false },
      scrollTrigger: {
        scrub: true,
        trigger: content,
        start: isMobile ? 'top-=150% bottom' : 'top-=90% bottom',
        end: 'top top',
        invalidateOnRefresh: true,
      },
    })
    exitTl.fromTo(
      videoWrap,
      { maskImage: maskFrom, webkitMaskImage: maskFrom },
      { maskImage: maskTo, webkitMaskImage: maskTo, ease: 'power1.out' },
      0
    )
    exitTl.to(videoWrap, { autoAlpha: 0, duration: 50 }, 50)

    let glowReturnTween = null
    if (cursorGlow) {
      glowReturnTween = gsap.to(cursorGlow, {
        opacity: 0.5,
        immediateRender: false,
        scrollTrigger: {
          scrub: true,
          trigger: content,
          start: 'top bottom',
          end: '+=30%',
        },
      })
    }

    const textGradientTl = gsap.timeline({
      paused: true,
      defaults: { duration: 100, ease: 'none' },
      scrollTrigger: {
        scrub: true,
        trigger: content,
        start: 'top bottom',
        end: 'bottom top',
        invalidateOnRefresh: true,
      },
    })
    textGradientTl.fromTo(
      content,
      { backgroundImage: 'linear-gradient(0deg, #99743d -10%, #ad4556 90%)', filter: 'brightness(0.8)' },
      { backgroundImage: 'linear-gradient(0deg, #FEC497 10%, #E9639B 100%)', filter: 'brightness(1)', duration: 50 },
      0
    )
    textGradientTl.fromTo(
      content,
      { backgroundImage: 'linear-gradient(0deg, #FEC497 10%, #E9639B 100%)' },
      { backgroundImage: 'linear-gradient(0deg, #99C7FE 30%, #D263E9 110%)', duration: 50 },
      50
    )

    return () => {
      pinScaleTween.scrollTrigger?.kill()
      pinScaleTween.kill()
      scrubTrigger.kill()
      enterTl.scrollTrigger?.kill()
      enterTl.kill()
      exitTl.scrollTrigger?.kill()
      exitTl.kill()
      glowReturnTween?.scrollTrigger?.kill()
      glowReturnTween?.kill()
      textGradientTl.scrollTrigger?.kill()
      textGradientTl.kill()
    }
  }, [reducedMotion, cursorGlowRef])

  const activeVideoSrc = isMobilePortrait ? sources.mobileVideo : sources.desktopVideo
  const activePosterSrc = isMobilePortrait ? sources.mobilePoster : sources.desktopPoster

  return (
    <section
      ref={rootRef}
      id="miami"
      className={`miami-section${reducedMotion ? ' miami-section--static' : ''}`}
      data-measure="miami-root"
      aria-labelledby="miami-heading"
    >
      {/* Pinned scroll-scrubbed Cloudinary city video backdrop */}
      <div ref={videoWrapRef} className="miami-video-wrap" data-measure="miami-video-wrap">
        <div className="miami-scrollmation" aria-hidden="true">
          <div ref={mediaScaleRef} className="miami-media-scale">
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

      {/* Gradient bio text block */}
      <div
        ref={contentRef}
        className="miami-content page-grid"
        data-measure="miami-content"
      >
        <h2 id="miami-heading" className="miami-title" data-measure="miami-title">
          {MIAMI.title}
        </h2>
        <p className="miami-bio" data-measure="miami-bio">
          {MIAMI.bio}
        </p>
      </div>
    </section>
  )
}

export default MiamiSection

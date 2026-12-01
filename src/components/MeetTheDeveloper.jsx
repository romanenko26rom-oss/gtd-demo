import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import sceneImg from '@assets/site/meet-the-developer/scene.avif'
import featuredDesktopImg from '@assets/site/meet-the-developer/featured-desktop.avif'
import featuredMobileImg from '@assets/site/meet-the-developer/featured-mobile.avif'
import card1Img from '@assets/site/meet-the-developer/card-1.avif'
import card2Img from '@assets/site/meet-the-developer/card-2.avif'
import card3Img from '@assets/site/meet-the-developer/card-3.avif'

import { MEET_THE_DEVELOPER } from '../content'
import { useLoader } from '../context/useLoader'
import { useScroll } from '../context/useScroll'
import CardCarousel from './CardCarousel'
import PromoCard from './PromoCard'

gsap.registerPlugin(ScrollTrigger)

const PROJECT_IMAGES = [card1Img, card2Img, card3Img]

function MeetTheDeveloper() {
  const { reducedMotion } = useLoader()
  const { cursorGlowRef } = useScroll()

  const rootRef = useRef(null)
  const sceneRef = useRef(null)
  const bgWrapRef = useRef(null)
  const bgImgRef = useRef(null)
  const contentRef = useRef(null)
  const textBlockRef = useRef(null)
  const playBtnRef = useRef(null)
  const cardsWrapRef = useRef(null)

  // Exact live Launch Trailer (_6sjiom) pinned scene timelines & cursor glow handoffs
  useEffect(() => {
    if (reducedMotion) return undefined
    const root = rootRef.current
    const scene = sceneRef.current
    const bgWrap = bgWrapRef.current
    const bgImg = bgImgRef.current
    const content = contentRef.current
    const textBlock = textBlockRef.current
    const playBtn = playBtnRef.current
    const cardsWrap = cardsWrapRef.current
    const glow = cursorGlowRef.current

    if (!root || !scene || !bgWrap || !bgImg || !content || !textBlock || !playBtn || !cardsWrap) {
      return undefined
    }

    const pinTl = gsap.timeline({
      paused: true,
      defaults: { duration: 100, ease: 'none' },
      scrollTrigger: {
        scrub: true,
        pinSpacing: false,
        pin: true,
        trigger: scene,
        start: 'top top',
        endTrigger: cardsWrap,
        end: 'top top',
        invalidateOnRefresh: true,
      },
    })
    pinTl.fromTo(bgImg, { scale: 1.2 }, { scale: 1 }, 0)
    pinTl.fromTo(content, { scale: 1.05 }, { scale: 0.9 }, 0)

    const enterTl = gsap.timeline({
      paused: true,
      defaults: { duration: 100, ease: 'none' },
      scrollTrigger: {
        scrub: true,
        trigger: scene,
        start: 'top top',
        end: '+=100%',
        invalidateOnRefresh: true,
      },
    })
    enterTl.fromTo(bgWrap, { autoAlpha: 0 }, { autoAlpha: 1, ease: 'power3.in' }, 0)
    enterTl.fromTo(
      bgWrap,
      { filter: 'brightness(0.2)' },
      { filter: 'brightness(1)', ease: 'power1.in', duration: 61 },
      0
    )
    enterTl.fromTo(
      playBtn,
      { opacity: 0, pointerEvents: 'none' },
      { opacity: 1, pointerEvents: 'all', duration: 40, ease: 'sine.in' },
      70
    )
    enterTl.fromTo(
      textBlock,
      { autoAlpha: 0 },
      { autoAlpha: 1, ease: 'power3.in', duration: 70 },
      30
    )
    if (glow) {
      enterTl.fromTo(glow, { opacity: 0.5 }, { opacity: 0, duration: 61, immediateRender: false }, 0)
    }

    const exitTl = gsap.timeline({
      paused: true,
      defaults: { duration: 100, ease: 'none' },
      scrollTrigger: {
        scrub: true,
        trigger: cardsWrap,
        start: 'top bottom',
        end: 'top top',
        invalidateOnRefresh: true,
      },
    })
    exitTl.to(playBtn, { opacity: 0, pointerEvents: 'none', duration: 60, ease: 'sine.out' }, 10)
    exitTl.to(bgWrap, { autoAlpha: 0, duration: 80 }, 0)
    exitTl.to(textBlock, { opacity: 0 }, 0)

    let glowInTween = null
    let glowOutTween = null
    if (glow) {
      glowInTween = gsap.fromTo(
        glow,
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
      glowOutTween = gsap.to(glow, {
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
      pinTl.scrollTrigger?.kill()
      pinTl.kill()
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

  return (
    <section
      ref={rootRef}
      id="meet-the-developer"
      className={`mtd-section${reducedMotion ? ' mtd-section--static' : ''}`}
      data-measure="mtd-root"
      aria-label={MEET_THE_DEVELOPER.scene.title}
    >
      {/* Part 1: Pinned full-bleed developer scene */}
      <div ref={sceneRef} className="mtd-scene" data-measure="mtd-scene">
        <div ref={bgWrapRef} className="mtd-bg-wrap" data-measure="mtd-bg-wrap">
          <picture ref={bgImgRef} className="mtd-bg-picture">
            <img
              src={sceneImg}
              alt=""
              className="mtd-bg-img"
              width={1672}
              height={858}
              decoding="async"
            />
          </picture>
        </div>

        <div ref={contentRef} className="mtd-content" data-measure="mtd-content">
          <div ref={textBlockRef} className="mtd-text-block" data-measure="mtd-text-block">
            <p className="mtd-eyebrow" data-measure="mtd-eyebrow">
              {MEET_THE_DEVELOPER.scene.eyebrow}
            </p>
            <h2 className="mtd-title" data-measure="mtd-title">
              {MEET_THE_DEVELOPER.scene.title}
            </h2>
          </div>

          <a
            ref={playBtnRef}
            href={MEET_THE_DEVELOPER.scene.href}
            className="mtd-play-btn"
            data-measure="mtd-play-btn"
            aria-label={`${MEET_THE_DEVELOPER.scene.ctaLabel} ${MEET_THE_DEVELOPER.scene.title}`}
          >
            <svg
              className="mtd-play-svg"
              viewBox="0 0 100 100"
              fill="none"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M40 31.5v37a2 2 0 0 0 3.07 1.69l28.9-18.5a2 2 0 0 0 0-3.38l-28.9-18.5A2 2 0 0 0 40 31.5Z"
                fill="currentColor"
              />
            </svg>
          </a>
        </div>
      </div>

      {/* Part 2: Featured "Ride Along" card + 3 Project cards */}
      <div ref={cardsWrapRef} className="mtd-cards-wrap page-grid" data-measure="mtd-cards-wrap">
        <PromoCard
          href={MEET_THE_DEVELOPER.featured.href}
          width="full"
          height="short"
          horizontalAlign="left"
          verticalAlign="bottom"
          desktopSrc={featuredDesktopImg}
          mobileSrc={featuredMobileImg}
          eyebrow={MEET_THE_DEVELOPER.featured.eyebrow}
          title={MEET_THE_DEVELOPER.featured.title}
          ctaLabel={MEET_THE_DEVELOPER.featured.ctaLabel}
          ctaIcon="play"
          ctaTheme="white"
          cardClassName="mtd-featured-card"
          measureKey="mtd-featured-card"
        />

        <CardCarousel
          desktopCols="3-at-1280"
          label="Project slides"
          measureIds={{
            carousel: 'mtd-carousel',
            track: 'mtd-carousel-track',
            item: 'mtd-carousel-item',
            pagination: 'mtd-pagination',
          }}
          carouselClassName="mtd-carousel"
          trackClassName="mtd-carousel-track"
          itemClassName="mtd-carousel-item"
          paginationClassName="mtd-pagination"
        >
          {MEET_THE_DEVELOPER.projects.map((project, index) => (
            <PromoCard
              key={project.id}
              href={project.href}
              width="half"
              height="tall"
              horizontalAlign="center"
              verticalAlign="bottom"
              desktopSrc={PROJECT_IMAGES[index]}
              eyebrow={project.eyebrow}
              title={project.title}
              showCenterPlay
              headlineSizeOverride={project.compactTitle ? 3 : 2}
              cardClassName="mtd-project-card"
              textBlockClassName="mtd-project-text"
              headlineClassName={`mtd-project-headline mtd-project-headline--size-${project.compactTitle ? 3 : 2}`}
              playClassName="mtd-project-play"
            />
          ))}
        </CardCarousel>
      </div>
    </section>
  )
}

export default MeetTheDeveloper

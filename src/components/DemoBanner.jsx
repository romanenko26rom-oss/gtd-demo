import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import demoBannerImg from '@assets/site/banner/demo-banner.png'

import { BANNER } from '../content'
import { useLoader } from '../context/useLoader'

gsap.registerPlugin(ScrollTrigger)

function DemoBanner() {
  const { bannerRef, navRef, reducedMotion } = useLoader()

  useEffect(() => {
    const banner = bannerRef.current
    const nav = navRef.current
    if (!banner || !nav) return undefined

    const root = document.documentElement

    if (reducedMotion) {
      const syncOffset = () => {
        const h = banner.clientHeight || 0
        const offset = Math.max(0, h - window.scrollY)
        root.style.setProperty('--banner-offset', `${offset}px`)
        banner.style.opacity = offset > 0 ? '1' : '0'
        banner.style.visibility = offset > 0 ? 'visible' : 'hidden'
      }
      syncOffset()
      window.addEventListener('scroll', syncOffset, { passive: true })
      window.addEventListener('resize', syncOffset)
      return () => {
        window.removeEventListener('scroll', syncOffset)
        window.removeEventListener('resize', syncOffset)
      }
    }

    // Exact live top-banner scroll handoff: slides banner up and fades it out while gliding Navbar to top: 0
    const tl = gsap.timeline({
      paused: true,
      defaults: { duration: 0.4, ease: 'none', immediateRender: false },
      scrollTrigger: {
        scrub: true,
        trigger: banner,
        start: 'top top',
        end: () => `${banner.clientHeight || 60}px top`,
        invalidateOnRefresh: true,
        onRefresh: ({ progress }) => {
          if (progress === 0) {
            gsap.set([root, banner, nav], {
              '--banner-offset': `${banner.clientHeight || 60}px`,
            })
          }
        },
      },
    })

    tl.fromTo(
      [root, banner, nav],
      { '--banner-offset': () => `${banner.clientHeight || 60}px` },
      { '--banner-offset': '0px' },
      0
    )
    tl.fromTo(banner, { autoAlpha: 1 }, { autoAlpha: 0 }, 0)

    return () => {
      tl.scrollTrigger?.kill()
      tl.kill()
    }
  }, [bannerRef, navRef, reducedMotion])

  return (
    <div
      ref={bannerRef}
      className={`demo-banner${reducedMotion ? '' : ' demo-banner--intro'}`}
      data-measure="demo-banner"
      role="region"
      aria-label="Demo version notice"
    >
      <div className="demo-banner-bg-wrap" aria-hidden="true">
        <img
          src={demoBannerImg}
          alt=""
          width={2160}
          height={120}
          className="demo-banner-bg"
          decoding="async"
        />
      </div>
      <div className="demo-banner-content">
        <span className="demo-banner-text" data-measure="demo-banner-text">
          {BANNER.text}
        </span>
      </div>
    </div>
  )
}

export default DemoBanner

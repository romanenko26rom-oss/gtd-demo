import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import { useLoader } from '../context/useLoader'

gsap.registerPlugin(ScrollTrigger)

function getHeadlineSize(text) {
  const len = text?.length ?? 0
  if (len > 40) return 5
  if (len > 30) return 4
  if (len > 23) return 3
  if (len > 13) return 2
  return 1
}

function PlayTriangleIcon({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M8 5.14v13.72a1 1 0 0 0 1.53.85l11.02-6.86a1 1 0 0 0 0-1.7L9.53 4.29A1 1 0 0 0 8 5.14Z" />
    </svg>
  )
}

export function ArrowRightIcon({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  )
}

export function PlayCircleIcon({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="32" cy="32" r="31" fill="currentColor" fillOpacity="0.16" />
      <path
        d="M26 21.5v21a1.5 1.5 0 0 0 2.3 1.27l16.8-10.5a1.5 1.5 0 0 0 0-2.54l-16.8-10.5A1.5 1.5 0 0 0 26 21.5Z"
        fill="currentColor"
      />
    </svg>
  )
}

function PromoCard({
  href = '#',
  width = 'full', // 'full' | 'half'
  height = 'short', // 'tall' | 'short'
  horizontalAlign = 'left', // 'left' | 'center' | 'right'
  verticalAlign = 'bottom', // 'center' | 'bottom'
  mask = true,
  desktopSrc,
  mobileSrc,
  imageAlt = '',
  eyebrow,
  title,
  titleLines,
  body,
  ctaLabel,
  ctaIcon, // 'play' | 'arrow' | null
  ctaTheme = 'white', // 'white' | 'peach' | 'lime' | 'gold' | 'coral' | 'pink'
  showCenterPlay = false,
  headlineSizeOverride,
  cardClassName = '',
  textBlockClassName = '',
  headlineClassName = '',
  playClassName = '',
  measureKey,
  style,
}) {
  const { reducedMotion } = useLoader()
  const cardRef = useRef(null)

  const headlineText = titleLines ? titleLines.join(' ') : title || ''
  const headlineSize = headlineSizeOverride ?? getHeadlineSize(headlineText)
  const textSize = height === 'tall' ? 'lg' : 'md'

  // Exact live card scroll-in scale (0.985 -> 1) and pointer-tracking radial mask (--mask-x / --mask-y)
  useEffect(() => {
    const el = cardRef.current
    if (!el || reducedMotion) return undefined

    const tl = gsap.timeline({
      paused: true,
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    })
    tl.fromTo(el, { scale: 0.985 }, { scale: 1, duration: 50 }, 0)
    tl.to(el, { scale: 1, duration: 50 }, 50)

    const setX = gsap.quickSetter(el, '--mask-x', '%')
    const setY = gsap.quickSetter(el, '--mask-y', '%')
    const state = { x: -5, y: 140 }
    setX(-5)
    setY(140)

    const toX = gsap.quickTo(state, 'x', {
      duration: 0.3,
      ease: 'none',
      onUpdate: () => setX(state.x),
    })
    const toY = gsap.quickTo(state, 'y', {
      duration: 0.3,
      ease: 'none',
      onUpdate: () => setY(state.y),
    })

    const onMove = (e) => {
      const rect = el.getBoundingClientRect()
      const nx = gsap.utils.clamp(0, 1, (e.clientX - rect.left) / rect.width)
      const ny = gsap.utils.clamp(0, 1, (e.clientY - rect.top) / rect.height)
      toX(gsap.utils.clamp(-15, 5, -5 + -(10 * ((nx - 0.5) * 2))))
      toY(gsap.utils.clamp(133, 147, 140 + -(7 * ((ny - 0.5) * 2))))
    }

    const onLeave = () => {
      toX(-5)
      toY(140)
    }

    el.addEventListener('pointermove', onMove, { passive: true })
    el.addEventListener('pointerleave', onLeave, { passive: true })

    return () => {
      tl.scrollTrigger?.kill()
      tl.kill()
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [reducedMotion])

  const classes = [
    'promo-card',
    `promo-card--w-${width}`,
    `promo-card--h-${height}`,
    `promo-card--ha-${horizontalAlign}`,
    `promo-card--va-${verticalAlign}`,
    cardClassName,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <a
      ref={cardRef}
      href={href}
      className={classes}
      data-measure={measureKey}
      data-cursor="true"
      style={style}
    >
      <picture
        className={`promo-card-media${mask ? ' promo-card-media--masked' : ''}`}
        aria-hidden="true"
      >
        {mobileSrc && (
          <source media="(max-width: 767.98px) and (orientation: portrait)" srcSet={mobileSrc} />
        )}
        <img
          src={desktopSrc}
          alt={imageAlt}
          className="promo-card-img"
          loading="lazy"
          decoding="async"
        />
      </picture>

      {showCenterPlay && (
        <span
          className={`promo-card-play ${playClassName}`.trim()}
          data-measure="card-play"
          aria-hidden="true"
        >
          <span className="promo-card-play-disc">
            <PlayTriangleIcon className="promo-card-play-tri" />
          </span>
        </span>
      )}

      <div
        className={`promo-card-text promo-card-text--${textSize} promo-card-text--w-${width} promo-card-text--ha-${horizontalAlign} ${textBlockClassName}`.trim()}
        data-measure="card-text"
      >
        {eyebrow && (
          <span className="promo-card-eyebrow" data-measure="card-eyebrow">
            {eyebrow}
          </span>
        )}

        <h3
          className={`promo-card-headline promo-card-headline--h-${height} promo-card-headline--size-${headlineSize} ${headlineClassName}`.trim()}
          data-measure="card-headline"
        >
          {titleLines
            ? titleLines.map((line, i) => (
                <span key={line} className="block">
                  {line}
                  {i < titleLines.length - 1 ? ' ' : ''}
                </span>
              ))
            : title}
        </h3>

        {body && (
          <p className="promo-card-body" data-measure="card-body">
            {body}
          </p>
        )}

        {ctaLabel && (
          <span
            className={`promo-card-cta promo-card-cta--${ctaTheme}${ctaIcon === 'play' ? ' promo-card-cta--icon-left' : ''}${ctaIcon === 'arrow' ? ' promo-card-cta--icon-right' : ''}`}
            data-measure="card-cta"
          >
            {ctaIcon === 'play' && <PlayTriangleIcon className="promo-card-cta-icon" />}
            <span>{ctaLabel}</span>
            {ctaIcon === 'arrow' && <ArrowRightIcon className="promo-card-cta-icon" />}
          </span>
        )}
      </div>
    </a>
  )
}

export default PromoCard

import { Children, useCallback, useEffect, useRef, useState } from 'react'

import { useLoader } from '../context/useLoader'

/**
 * Shared responsive card carousel with CSS scroll-snap, peeking next card on mobile portrait,
 * keyboard-accessible pagination dots, and automatic static multi-column layout on desktop.
 *
 * desktopCols:
 *  - '3-at-1280': 3 cols >=1280px (no pagination), 2 cols 768..1279px & landscape, 1 col <768px portrait
 *  - '2-at-768':  2 cols >=768px & landscape (no pagination), 1 col <768px portrait
 *  - '3-at-768':  3 cols >=768px (no pagination), 2 cols <768px landscape, 1 col <768px portrait
 */
function CardCarousel({
  children,
  desktopCols = '3-at-1280',
  label = 'Slides',
  measurePrefix = 'carousel',
  measureIds,
  carouselClassName = '',
  trackClassName = '',
  itemClassName = '',
  paginationClassName = '',
}) {
  const { reducedMotion } = useLoader()
  const scrollRef = useRef(null)
  const items = Children.toArray(children)
  const slideCount = items.length

  const [activeSlide, setActiveSlide] = useState(0)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    const computePages = () => {
      const isMobilePortrait = window.matchMedia(
        '(max-width: 767.98px) and (orientation: portrait)'
      ).matches
      const isMobileLandscape = window.matchMedia(
        '(max-width: 767.98px) and (orientation: landscape)'
      ).matches

      if (desktopCols === '3-at-1280') {
        if (window.matchMedia('(min-width: 1280px)').matches) {
          setTotalPages(1)
        } else if (isMobilePortrait) {
          setTotalPages(slideCount)
        } else {
          setTotalPages(Math.max(1, slideCount - 1))
        }
      } else if (desktopCols === '2-at-768') {
        if (isMobilePortrait) {
          setTotalPages(slideCount)
        } else {
          setTotalPages(1)
        }
      } else if (desktopCols === '3-at-768') {
        if (isMobilePortrait) {
          setTotalPages(slideCount)
        } else if (isMobileLandscape) {
          setTotalPages(Math.max(1, slideCount - 1))
        } else {
          setTotalPages(1)
        }
      }
    }

    computePages()
    window.addEventListener('resize', computePages)
    return () => window.removeEventListener('resize', computePages)
  }, [desktopCols, slideCount])

  const handleScroll = useCallback(() => {
    const el = scrollRef.current
    if (!el || totalPages <= 1) return
    const maxScroll = el.scrollWidth - el.clientWidth
    if (maxScroll <= 0) return
    const ratio = el.scrollLeft / maxScroll
    const idx = Math.round(ratio * (totalPages - 1))
    setActiveSlide(Math.max(0, Math.min(totalPages - 1, idx)))
  }, [totalPages])

  const scrollToSlide = useCallback(
    (index) => {
      const el = scrollRef.current
      if (!el || totalPages <= 1) return
      const clamped = Math.max(0, Math.min(totalPages - 1, index))
      const maxScroll = el.scrollWidth - el.clientWidth
      const targetLeft = (clamped / (totalPages - 1)) * maxScroll
      el.scrollTo({ left: targetLeft, behavior: reducedMotion ? 'auto' : 'smooth' })
      setActiveSlide(clamped)
    },
    [totalPages, reducedMotion]
  )

  const handleTabKeyDown = useCallback(
    (e, idx) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        scrollToSlide((idx + 1) % totalPages)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        scrollToSlide((idx - 1 + totalPages) % totalPages)
      } else if (e.key === 'Home') {
        e.preventDefault()
        scrollToSlide(0)
      } else if (e.key === 'End') {
        e.preventDefault()
        scrollToSlide(totalPages - 1)
      }
    },
    [scrollToSlide, totalPages]
  )

  const mCarousel = measureIds?.carousel ?? `${measurePrefix}-carousel`
  const mTrack = measureIds?.track ?? `${measurePrefix}-track`
  const mItem = measureIds?.item ?? `${measurePrefix}-item`
  const mPagination = measureIds?.pagination ?? `${measurePrefix}-pagination`

  return (
    <>
      <div
        ref={scrollRef}
        className={`card-carousel card-carousel--${desktopCols} ${carouselClassName}`.trim()}
        data-measure={mCarousel}
        onScroll={handleScroll}
      >
        <div
          className={`card-carousel-track ${trackClassName}`.trim()}
          data-measure={mTrack}
        >
          {items.map((child, index) => (
            <div
              key={child.key ?? index}
              className={`card-carousel-item ${itemClassName}`.trim()}
              data-measure={mItem}
            >
              {child}
            </div>
          ))}
        </div>
      </div>

      <div
        className={`card-carousel-pagination card-carousel-pagination--${desktopCols} ${paginationClassName}`.trim()}
        data-measure={mPagination}
        role="tablist"
        aria-label={label}
      >
        <div className="card-carousel-pill">
          {Array.from({ length: totalPages }, (_, idx) => (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={activeSlide === idx}
              aria-label={`Slide ${idx + 1} of ${totalPages}`}
              className={`card-carousel-dot${activeSlide === idx ? ' card-carousel-dot--active' : ''}`}
              onClick={() => scrollToSlide(idx)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
            />
          ))}
        </div>
      </div>
    </>
  )
}

export default CardCarousel

import { useEffect } from 'react'

import { NAVBAR } from '../content'
import { useLoader } from '../context/useLoader'
import { useScroll } from '../context/useScroll'

function Navbar() {
  const { navRef, reducedMotion } = useLoader()
  const {
    navCtaWrapRef,
    navCtaVisible,
    menuTriggerRef,
    menuOpen,
    menuMounted,
    openMenu,
    scrollToTop,
  } = useScroll()

  // Sync scrolled tuck state to :root so Navbar and Menu close button stay pixel-aligned
  useEffect(() => {
    const root = document.documentElement
    if (navCtaVisible) {
      root.dataset.navScrolled = 'true'
    } else {
      delete root.dataset.navScrolled
    }
    return () => {
      delete root.dataset.navScrolled
    }
  }, [navCtaVisible])

  const handleMonogramClick = (e) => {
    if (window.scrollY > 0) {
      e.preventDefault()
      scrollToTop({ immediate: true })
    }
  }

  return (
    <nav
      ref={navRef}
      className={`site-nav${reducedMotion ? '' : ' site-nav--intro'}${navCtaVisible ? ' site-nav--scrolled' : ''}`}
      aria-label="Primary"
    >
      <a href="#main-content" className="nav-skip">
        Skip to Main Content
      </a>

      <a
        href={NAVBAR.monogramHref}
        className="nav-monogram"
        aria-label="Grand Theft Developer — Back to top"
        onClick={handleMonogramClick}
      >
        {/* Bold geometric GTD monogram matching the live navbar mark's weight and proportions */}
        <svg
          viewBox="0 0 60 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          focusable="false"
        >
          <path
            fill="currentColor"
            d="M9.6 2H17v5.2h-6.3c-2.6 0-3.9 1.4-3.9 4.2v5.2c0 2.8 1.3 4.2 3.9 4.2h1.6v-5H9.4v-4.7h8.7V26H9.6C3.6 26 .5 22.5.5 16.4v-4.8C.5 5.5 3.6 2 9.6 2Zm10.7 0h16.4v5.2h-5.1V26h-6.2V7.2h-5.1V2Zm18.8 0h8.4c6 0 9 3.5 9 9.6v4.8c0 6.1-3 9.6-9 9.6h-8.4V2Zm6.2 5.2v13.6h1.9c2.1 0 3.1-1.3 3.1-4v-5.6c0-2.7-1-4-3.1-4h-1.9Z"
          />
        </svg>
        <span className="sr-only">{NAVBAR.monogram}</span>
      </a>

      <div className="nav-actions">
        <div
          ref={navCtaWrapRef}
          className={`nav-pill-wrap${navCtaVisible ? ' nav-pill-wrap--visible' : ''}`}
          data-measure="nav-cta-wrap"
          aria-hidden={!navCtaVisible}
        >
          <a
            href={NAVBAR.ctaHref}
            className="nav-pill"
            data-measure="nav-cta-btn"
            tabIndex={navCtaVisible ? 0 : -1}
          >
            {NAVBAR.ctaLabel}
          </a>
        </div>

        <button
          ref={menuTriggerRef}
          type="button"
          className={`nav-menu-btn${menuMounted ? ' nav-menu-btn--hidden' : ''}`}
          data-measure="nav-menu-btn"
          data-state={menuOpen ? 'open' : 'closed'}
          aria-label="Expand Navigation Menu"
          aria-expanded={menuOpen}
          aria-haspopup="dialog"
          aria-controls="site-menu-dialog"
          onClick={openMenu}
        >
          <span className="nav-menu-icon" aria-hidden="true">
            <span className="nav-menu-bar" />
            <span className="nav-menu-bar" />
          </span>
        </button>
      </div>
    </nav>
  )
}

export default Navbar

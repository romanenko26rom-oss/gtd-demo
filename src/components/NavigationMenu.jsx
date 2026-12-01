import { useCallback, useEffect, useRef, useState } from 'react'

import menuLogoImg from '@assets/site/menu/menu-logo.png'

import { HERO, MENU, NAVBAR } from '../content'
import { useScroll } from '../context/useScroll'

function ChevronRightIcon({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.529 3.529a.667.667 0 0 1 .942 0l4 4a.667.667 0 0 1 0 .943l-4 4a.667.667 0 0 1-.942-.943L9.057 8 5.53 4.472a.667.667 0 0 1 0-.943Z"
      />
    </svg>
  )
}

function GlobeIcon({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="9.5" />
      <path d="M2.5 12h19" />
      <path d="M12 2.5a14.5 14.5 0 0 1 0 19 14.5 14.5 0 0 1 0-19Z" />
    </svg>
  )
}

function ChevronUpIcon({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3.529 10.471a.667.667 0 0 1 0-.942l4-4a.667.667 0 0 1 .942 0l4 4a.667.667 0 0 1-.942.942L8 6.943l-3.529 3.528a.667.667 0 0 1-.942 0Z"
      />
    </svg>
  )
}

function NavigationMenu() {
  const { menuPhase, activeMenuId, closeMenu } = useScroll()

  const [scrollMask, setScrollMask] = useState({ top: false, bottom: false })
  const [language, setLanguage] = useState(MENU.defaultLanguage)
  const [langOpen, setLangOpen] = useState(false)

  const dialogRef = useRef(null)
  const closeBtnRef = useRef(null)
  const viewportRef = useRef(null)
  const langWrapRef = useRef(null)
  const langTriggerRef = useRef(null)
  const langPanelRef = useRef(null)

  const currentLanguage =
    MENU.languages.find((l) => l.code === language) || MENU.languages[0]

  const handleCloseMenu = useCallback(
    (options) => {
      setLangOpen(false)
      closeMenu(options)
    },
    [closeMenu]
  )

  // Make background landmarks inert while menu is open and move focus into the dialog
  useEffect(() => {
    if (menuPhase !== 'open') return undefined

    const bgNodes = [
      document.getElementById('main-content'),
      document.querySelector('.site-nav'),
      document.getElementById('footer'),
    ].filter(Boolean)

    bgNodes.forEach((node) => {
      node.inert = true
    })

    const focusRaf = requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true })
    })

    return () => {
      cancelAnimationFrame(focusRaf)
      bgNodes.forEach((node) => {
        node.inert = false
      })
    }
  }, [menuPhase])

  // Keyboard handling: Escape closes language dropdown first, otherwise closes menu; Tab traps focus
  useEffect(() => {
    if (menuPhase !== 'open') return undefined

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        if (langOpen) {
          setLangOpen(false)
          requestAnimationFrame(() => langTriggerRef.current?.focus())
        } else {
          handleCloseMenu()
        }
        return
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll(
            'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => {
          const style = getComputedStyle(el)
          return style.display !== 'none' && style.visibility !== 'hidden'
        })
        if (!focusables.length) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuPhase, langOpen, handleCloseMenu])

  // Dismiss language popover when clicking outside of it
  useEffect(() => {
    if (!langOpen) return undefined

    const onPointerDown = (e) => {
      if (langWrapRef.current && !langWrapRef.current.contains(e.target)) {
        setLangOpen(false)
      }
    }

    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [langOpen])

  // Move focus to selected language option when popover opens
  useEffect(() => {
    if (!langOpen) return undefined
    const rafId = requestAnimationFrame(() => {
      const selected = langPanelRef.current?.querySelector(
        '[aria-selected="true"]'
      )
      selected?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(rafId)
  }, [langOpen])

  // Prevent background wheel/touch scrolling while allowing internal menu list & language list scroll
  useEffect(() => {
    if (menuPhase === 'closed') return undefined

    const canScrollInside = (target) => {
      const containers = [viewportRef.current, langPanelRef.current].filter(Boolean)
      return containers.some(
        (el) => el.contains(target) && el.scrollHeight > el.clientHeight
      )
    }

    const onWheel = (e) => {
      if (canScrollInside(e.target)) return
      e.preventDefault()
    }

    const onTouchMove = (e) => {
      if (canScrollInside(e.target)) return
      e.preventDefault()
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchmove', onTouchMove)
    }
  }, [menuPhase])

  // Compute top/bottom scroll shadow state for short viewports (e.g. phone landscape)
  const updateScrollMask = useCallback(() => {
    const vp = viewportRef.current
    if (!vp) return
    const hasOverflow = vp.scrollHeight - vp.clientHeight > 2
    const top = hasOverflow && vp.scrollTop > 4
    const bottom =
      hasOverflow && vp.scrollTop + vp.clientHeight < vp.scrollHeight - 4
    setScrollMask((prev) =>
      prev.top === top && prev.bottom === bottom ? prev : { top, bottom }
    )
  }, [])

  useEffect(() => {
    if (menuPhase === 'closed') return undefined
    const rafId = requestAnimationFrame(updateScrollMask)
    window.addEventListener('resize', updateScrollMask)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', updateScrollMask)
    }
  }, [menuPhase, updateScrollMask])

  const handleNavigate = (e, item) => {
    e.preventDefault()
    handleCloseMenu({ target: item.target, nextActiveId: item.id })
  }

  const handleHireClick = (e) => {
    e.preventDefault()
    handleCloseMenu({ target: '#footer', nextActiveId: 'contact' })
  }

  const handleBrandClick = (e) => {
    e.preventDefault()
    handleCloseMenu({ target: '#top', nextActiveId: 'home' })
  }

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      handleCloseMenu()
    }
  }

  const handleLanguageSelect = (code) => {
    setLanguage(code)
    setLangOpen(false)
    requestAnimationFrame(() => langTriggerRef.current?.focus())
  }

  const handleLangKeyDown = (e, index) => {
    const count = MENU.languages.length
    let nextIndex = null
    if (e.key === 'ArrowDown') nextIndex = (index + 1) % count
    else if (e.key === 'ArrowUp') nextIndex = (index - 1 + count) % count
    else if (e.key === 'Home') nextIndex = 0
    else if (e.key === 'End') nextIndex = count - 1
    if (nextIndex !== null) {
      e.preventDefault()
      const options = langPanelRef.current?.querySelectorAll('[role="option"]')
      options?.[nextIndex]?.focus()
    }
  }

  if (menuPhase === 'closed') return null

  const maskClass =
    scrollMask.top && scrollMask.bottom
      ? ' menu-list-viewport--mask-both'
      : scrollMask.top
        ? ' menu-list-viewport--mask-top'
        : scrollMask.bottom
          ? ' menu-list-viewport--mask-bottom'
          : ''

  return (
    <div
      ref={dialogRef}
      id="site-menu-dialog"
      className="menu-dialog"
      role="dialog"
      aria-modal="true"
      aria-label="Navigation Menu"
      data-measure="menu-dialog"
      data-state={menuPhase}
    >
      {/* Close button aligned pixel-for-pixel with the Navbar menu trigger */}
      <button
        ref={closeBtnRef}
        type="button"
        className="nav-menu-btn menu-close-btn"
        data-measure="menu-close-btn"
        data-state={menuPhase}
        aria-label="Collapse Navigation Menu"
        onClick={() => handleCloseMenu()}
      >
        <span className="nav-menu-icon" aria-hidden="true">
          <span className="nav-menu-bar" />
          <span className="nav-menu-bar" />
        </span>
      </button>

      <div className="menu-root" data-measure="menu-root" data-state={menuPhase}>
        {/* Left blurred backdrop + developer logo & hero bottom strip */}
        <div
          className="menu-backdrop"
          data-measure="menu-backdrop"
          onClick={handleBackdropClick}
        >
          <div
            className="menu-left"
            data-measure="menu-left"
            onClick={handleBackdropClick}
          >
            <div className="menu-logo-anchor" data-measure="menu-logo-anchor">
              <img
                src={menuLogoImg}
                alt="Developer emblem"
                width={1325}
                height={757}
                className="menu-logo"
                data-measure="menu-logo"
                decoding="async"
              />
              <p className="menu-logo-note" data-measure="menu-logo-note">
                {MENU.logoNote}
              </p>
            </div>

            <div className="menu-left-bottom" data-measure="menu-left-bottom">
              <div className="menu-left-tagline">
                <p className="menu-left-line-primary">{HERO.taglineLines[0]}</p>
                <p className="menu-left-line-secondary">{HERO.taglineLines[1]}</p>
              </div>

              <a
                href="#footer"
                className="menu-left-cta"
                onClick={handleHireClick}
              >
                {HERO.ctaLabel}
              </a>

              <div className="menu-left-tech" aria-label="Core stack">
                <span className="menu-left-tech-primary">{HERO.techTags[0]}</span>
                <span className="menu-left-tech-secondary">
                  {HERO.techTags.slice(1).join(' · ')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right navigation drawer */}
        <div className="menu-drawer" data-measure="menu-drawer">
          <div className="menu-list-wrap" data-measure="menu-list-wrap">
            <div className="menu-slide">
              <div className="menu-header" data-measure="menu-header">
                <a
                  href={NAVBAR.monogramHref}
                  className="menu-header-monogram"
                  aria-label="Grand Theft Developer — Home"
                  onClick={handleBrandClick}
                >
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
                </a>
                <span className="menu-header-title">{MENU.brandTitle}</span>
              </div>

              <div
                ref={viewportRef}
                className={`menu-list-viewport${maskClass}`}
                data-measure="menu-list-viewport"
                data-scroll="true"
                onScroll={updateScrollMask}
              >
                <nav aria-label="Main navigation">
                  <ul className="menu-list" data-measure="menu-list">
                    {MENU.items.map((item) => {
                      const isActive = activeMenuId === item.id
                      return (
                        <li key={item.id} className="menu-list-li">
                          <a
                            href={item.href}
                            className="menu-item"
                            data-measure="menu-item"
                            data-active={isActive ? 'true' : undefined}
                            aria-current={isActive ? 'page' : undefined}
                            onClick={(e) => handleNavigate(e, item)}
                          >
                            <span className="menu-item-label">{item.label}</span>
                            <ChevronRightIcon className="menu-item-arrow" />
                          </a>
                        </li>
                      )
                    })}
                  </ul>
                </nav>
              </div>
            </div>
          </div>

          <div className="menu-footer" data-measure="menu-footer">
            <div ref={langWrapRef} className="menu-lang">
              <button
                ref={langTriggerRef}
                type="button"
                className="menu-lang-trigger"
                data-measure="menu-lang-trigger"
                data-state={langOpen ? 'open' : 'closed'}
                aria-label={`${MENU.languageLabel}: ${currentLanguage.label}`}
                aria-haspopup="listbox"
                aria-expanded={langOpen}
                aria-controls="menu-lang-listbox"
                onClick={() => setLangOpen((prev) => !prev)}
              >
                <GlobeIcon className="menu-lang-globe" />
                <span className="menu-lang-label">{currentLanguage.label}</span>
                <ChevronUpIcon className="menu-lang-chevron" />
              </button>

              {langOpen && (
                <div
                  ref={langPanelRef}
                  id="menu-lang-listbox"
                  role="listbox"
                  aria-label={MENU.languageLabel}
                  className="menu-lang-panel"
                  data-measure="menu-lang-panel"
                  data-scroll="true"
                >
                  {MENU.languages.map((lang, idx) => {
                    const isSelected = lang.code === language
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        data-state={isSelected ? 'checked' : 'unchecked'}
                        data-measure="menu-lang-option"
                        className="menu-lang-option"
                        onClick={() => handleLanguageSelect(lang.code)}
                        onKeyDown={(e) => handleLangKeyDown(e, idx)}
                      >
                        <span className="menu-lang-option-text">
                          {lang.label}
                        </span>
                        <span
                          className="menu-lang-radio"
                          aria-hidden="true"
                        />
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="menu-mobile-cta" data-measure="menu-mobile-cta">
            <a
              href="#footer"
              className="menu-mobile-cta-btn"
              onClick={handleHireClick}
            >
              {HERO.ctaLabel}
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default NavigationMenu

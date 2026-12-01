import footerLogoImg from '@assets/site/footer/logo.avif'

import { FOOTER } from '../content'

function GtdCodeIcon({ className = '' }) {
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
      <path d="m8 7-5 5 5 5" />
      <path d="m16 7 5 5-5 5" />
      <path d="m14 4-4 16" />
    </svg>
  )
}

function SocialIcon({ label, className = '' }) {
  switch (label) {
    case 'GitHub':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.6 9.6 0 0 1 12 6.84c.85 0 1.71.11 2.51.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.95.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
        </svg>
      )
    case 'LinkedIn':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
        </svg>
      )
    case 'X':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
        </svg>
      )
    case 'YouTube':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.55A3.02 3.02 0 0 0 .5 6.19 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.12 2.14c1.88.55 9.38.55 9.38.55s7.5 0 9.38-.55a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.81ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z" />
        </svg>
      )
    default:
      return null
  }
}

function DevRatingEmblem({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 72"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="1" y="1" width="46" height="70" rx="2" fill="#070810" stroke="#ffffff" strokeWidth="2" />
      <rect x="4" y="4" width="40" height="12" fill="#ffffff" />
      <text
        x="24"
        y="12.5"
        textAnchor="middle"
        fill="#070810"
        fontFamily="Barlow Condensed, Arial, sans-serif"
        fontWeight="900"
        fontSize="8.5"
        letterSpacing="0.5"
      >
        RATED
      </text>
      <text
        x="24"
        y="50"
        textAnchor="middle"
        fill="#ffffff"
        fontFamily="Barlow Condensed, Arial, sans-serif"
        fontWeight="900"
        fontSize="37"
      >
        D
      </text>
      <rect x="4" y="57" width="40" height="11" fill="#ffffff" />
      <text
        x="24"
        y="65"
        textAnchor="middle"
        fill="#070810"
        fontFamily="Barlow Condensed, Arial, sans-serif"
        fontWeight="900"
        fontSize="7.5"
        letterSpacing="0.8"
      >
        DEV
      </text>
    </svg>
  )
}

function Footer() {
  return (
    <div id="footer" className="footer-root" data-measure="footer-root">
      <div className="footer-inner" data-measure="footer-inner">
        <div className="footer-logo-wrap" data-measure="footer-logo-wrap">
          <img
            src={footerLogoImg}
            alt="Grand Theft Developer"
            width={807}
            height={540}
            className="footer-logo"
            data-measure="footer-logo"
            loading="lazy"
            decoding="async"
          />
        </div>

        <footer className="footer-main" data-measure="footer-main">
          <a
            href={FOOTER.pill.href}
            className="footer-pill"
            data-measure="footer-pill"
            data-cursor="true"
          >
            <strong className="footer-pill-title" data-measure="footer-pill-title">
              <GtdCodeIcon className="footer-pill-icon" />
              <span>{FOOTER.pill.title}</span>
            </strong>
            <span className="footer-pill-text" data-measure="footer-pill-text">
              {FOOTER.pill.text}
            </span>
          </a>

          <nav className="footer-nav" data-measure="footer-nav" aria-label="Footer navigation">
            <div className="footer-socials" data-measure="footer-socials">
              {FOOTER.socials.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="footer-social-link"
                  data-measure="footer-social-link"
                  aria-label={item.label}
                >
                  <SocialIcon label={item.label} className="footer-social-svg" />
                </a>
              ))}
            </div>

            <ul className="footer-links" data-measure="footer-links">
              {FOOTER.links.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="footer-link-item"
                    data-measure="footer-link-item"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer-badge" data-measure="footer-badge">
            <div className="footer-badge-row" data-measure="footer-badge-row">
              <DevRatingEmblem className="footer-badge-emblem" />
              <div className="footer-badge-copy">
                <p className="footer-badge-text" data-measure="footer-badge-text">
                  {FOOTER.badge.title}
                </p>
                <hr className="footer-badge-divider" />
                <p className="footer-badge-text">{FOOTER.badge.text}</p>
              </div>
            </div>
          </div>

          <div className="footer-legal" data-measure="footer-legal">
            <p className="footer-legal-text">
              {FOOTER.copyright} {FOOTER.disclaimer}
            </p>
            <p className="footer-legal-text footer-legal-demo" data-measure="footer-demo-notice">
              {FOOTER.demoNotice}
            </p>
          </div>
        </footer>
      </div>
    </div>
  )
}

export default Footer

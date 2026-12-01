import openToWorkImg from '@assets/site/highlights/open-to-work.avif'
import afterHoursImg from '@assets/site/highlights/after-hours.avif'
import theHeistImg from '@assets/site/highlights/the-heist.avif'
import offTheClockImg from '@assets/site/highlights/off-the-clock.avif'

import { HIGHLIGHTS } from '../content'
import PromoCard from './PromoCard'

const HIGHLIGHT_META = {
  'open-to-work': {
    src: openToWorkImg,
    ctaTheme: 'peach',
    cardClassName: 'highlight-card--open-to-work',
  },
  'after-hours': {
    src: afterHoursImg,
    ctaTheme: 'lime',
    cardClassName: 'highlight-card--after-hours',
  },
  'the-heist': {
    src: theHeistImg,
    ctaTheme: 'gold',
    cardClassName: 'highlight-card--the-heist',
  },
  'off-the-clock': {
    src: offTheClockImg,
    ctaTheme: 'coral',
    cardClassName: 'highlight-card--off-the-clock',
  },
}

function Highlights() {
  return (
    <section
      id="highlights"
      className="highlights-section"
      data-measure="highlights-root"
      aria-label="Highlights"
    >
      <div className="highlights-grid page-grid" data-measure="highlights-grid">
        {HIGHLIGHTS.map((item) => {
          const meta = HIGHLIGHT_META[item.id] || {}
          return (
            <PromoCard
              key={item.id}
              href={item.href}
              width="full"
              height="short"
              horizontalAlign={item.textSide}
              verticalAlign="bottom"
              desktopSrc={meta.src}
              eyebrow={item.eyebrow}
              title={item.title}
              body={item.text}
              ctaLabel={item.ctaLabel}
              ctaIcon="arrow"
              ctaTheme={meta.ctaTheme}
              cardClassName={`highlight-card ${meta.cardClassName || ''}`.trim()}
              measureKey="highlights-card"
            />
          )
        })}
      </div>
    </section>
  )
}

export default Highlights

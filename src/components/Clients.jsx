import clientsImg from '@assets/site/clients/clients.avif'
import testimonialImg from '@assets/site/clients/testimonial.avif'

import { CLIENTS } from '../content'
import CardCarousel from './CardCarousel'
import PromoCard, { ArrowRightIcon } from './PromoCard'

const CLIENT_META = {
  clients: {
    src: clientsImg,
    ctaTheme: 'peach',
    cardClassName: 'clients-card--rack',
  },
  testimonial: {
    src: testimonialImg,
    ctaTheme: 'pink',
    cardClassName: 'clients-card--review',
  },
}

function Clients() {
  return (
    <section
      id="clients"
      className="clients-section page-grid"
      data-measure="clients-root"
      aria-labelledby="clients-heading"
    >
      <div className="clients-header" data-measure="clients-header">
        <h2 id="clients-heading" className="clients-title" data-measure="clients-title">
          {CLIENTS.header}
        </h2>

        <a
          href={CLIENTS.viewAllHref}
          className="section-view-all section-view-all--clients"
          data-measure="clients-view-all"
          aria-label={`${CLIENTS.viewAllLabel} ${CLIENTS.header}`}
        >
          <span className="section-view-all-label">{CLIENTS.viewAllLabel}</span>
          <ArrowRightIcon className="section-view-all-icon" />
        </a>
      </div>

      <CardCarousel
        desktopCols="2-at-768"
        label="Client slides"
        measurePrefix="clients"
        carouselClassName="clients-carousel"
        trackClassName="clients-track"
        itemClassName="clients-item"
        paginationClassName="clients-pagination"
      >
        {CLIENTS.cards.map((card) => {
          const meta = CLIENT_META[card.id] || {}
          return (
            <PromoCard
              key={card.id}
              href={card.href}
              width="half"
              height="tall"
              horizontalAlign="left"
              verticalAlign="bottom"
              desktopSrc={meta.src}
              eyebrow={card.eyebrow}
              title={card.title}
              ctaLabel={card.ctaLabel}
              ctaIcon="arrow"
              ctaTheme={meta.ctaTheme}
              headlineSizeOverride={card.id === 'testimonial' ? 5 : 4}
              cardClassName={`clients-card ${meta.cardClassName || ''}`.trim()}
            />
          )
        })}
      </CardCarousel>
    </section>
  )
}

export default Clients

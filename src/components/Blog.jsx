import post1Img from '@assets/site/blog/post-1.avif'
import post2Img from '@assets/site/blog/post-2.avif'
import post3Img from '@assets/site/blog/post-3.avif'

import { BLOG } from '../content'
import CardCarousel from './CardCarousel'
import { ArrowRightIcon } from './PromoCard'

const POST_IMAGES = {
  'post-1': post1Img,
  'post-2': post2Img,
  'post-3': post3Img,
}

function Blog() {
  return (
    <section
      id="blog"
      className="blog-section page-grid"
      data-measure="blog-root"
      aria-labelledby="blog-heading"
    >
      <div className="blog-header" data-measure="blog-header">
        <h2 id="blog-heading" className="blog-title" data-measure="blog-title">
          {BLOG.header}
        </h2>

        <a
          href={BLOG.viewAllHref}
          className="section-view-all section-view-all--blog"
          data-measure="blog-view-all"
          aria-label={`${BLOG.viewAllLabel} ${BLOG.header} posts`}
        >
          <span className="section-view-all-label">{BLOG.viewAllLabel}</span>
          <ArrowRightIcon className="section-view-all-icon" />
        </a>
      </div>

      <CardCarousel
        desktopCols="3-at-768"
        label="Blog slides"
        measurePrefix="blog"
        carouselClassName="blog-carousel"
        trackClassName="blog-track"
        itemClassName="blog-item"
        paginationClassName="blog-pagination"
      >
        {BLOG.posts.map((post) => (
          <a
            key={post.id}
            href={post.href}
            className="blog-card"
            data-measure="blog-card"
            data-cursor="true"
          >
            <div className="blog-card-media" data-measure="blog-card-media">
              <img
                src={POST_IMAGES[post.id]}
                alt=""
                className="blog-card-img"
                data-measure="blog-card-img"
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="blog-card-body" data-measure="blog-card-body">
              <h3 className="blog-card-title" data-measure="blog-card-title">
                {post.title}
              </h3>
              <p className="blog-card-date" data-measure="blog-card-date">
                {post.date}
              </p>
            </div>
          </a>
        ))}
      </CardCarousel>
    </section>
  )
}

export default Blog

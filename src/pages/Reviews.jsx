import { useEffect, useRef } from 'react'
import { reviews as serviceDefaults } from '../data'
import { sampleReviews } from './sampleReviews'
import { useSiteContent } from '../content'
import { useTitle } from '../components/Shared'
import './Reviews.css'

const heartSymbols = ['\u{1f497}', '\u{1f496}', '\u2764\ufe0f', '\u{1fa77}']

function ReviewHearts() {
  const layer = useRef(null)

  useEffect(() => {
    const root = layer.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const compact = window.matchMedia('(max-width: 699px)')
    let visible = false
    const animations = []

    function sync() {
      const active = visible && !document.hidden && !reduced.matches
      if (!active) {
        animations.forEach(animation => animation.pause())
        return
      }
      if (animations.length) {
        animations.forEach(animation => animation.play())
        return
      }

      // Composite small emoji layers instead of repainting two full-screen canvases.
      const mobile = compact.matches
      for (const group of root.children) {
        const front = group === root.lastElementChild
        const count = front ? (mobile ? 8 : 12) : 6
        for (let i = 0; i < count; i++) {
          const large = i % 3 === 0
          const size = front ? (large ? 64 : 44) : (large ? 45 : 30)
          const speed = front ? 88 : 40
          const alpha = front ? (large ? 1 : .85) : (large ? .7 : .5)
          const heart = document.createElement('span')
          heart.textContent = heartSymbols[i % heartSymbols.length]
          heart.style.fontSize = size + 'px'
          heart.style.left = ((i + .5) / count * 100) + '%'
          group.appendChild(heart)
          const duration = window.innerHeight * .74 / speed * 1000
          const animation = heart.animate([
            { transform: 'translate3d(-50%, 0, 0)', opacity: alpha, offset: 0 },
            { opacity: alpha, offset: .25 },
            { opacity: alpha * .65, offset: .45 },
            { opacity: alpha * .14, offset: .7 },
            { transform: 'translate3d(-50%, calc(-74svh - 100%), 0)', opacity: 0, offset: 1 },
          ], { duration, delay: -((i * 5 + 1.5) % count) / count * duration, iterations: Infinity })
          animations.push(animation)
        }
      }
    }

    function clearHearts() {
      animations.forEach(animation => animation.cancel())
      animations.length = 0
      for (const group of root.children) group.replaceChildren()
    }
    function rebuild() {
      clearHearts()
      sync()
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    observer.observe(root.parentElement)
    compact.addEventListener('change', rebuild)
    document.addEventListener('visibilitychange', sync)
    reduced.addEventListener('change', rebuild)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      reduced.removeEventListener('change', rebuild)
      compact.removeEventListener('change', rebuild)
      clearHearts()
    }
  }, [])

  return <div className="review-hearts" ref={layer} aria-hidden="true"><div /><div /></div>
}

const gallery = [
  '/studio/web-design.jpg', '/work/banner.webp', '/studio/seo.jpg',
  '/studio/fullstack.jpg', '/studio/marketing.jpg', '/studio/graphic-design.jpg',
  '/portfolio-reel.jpg', '/studio/web-development.jpg',
]

function ReviewBanner({ cards, samples }) {
  const ratings = samples ? [] : cards.map(card => Number(card.rating)).filter(n => n >= 1 && n <= 5)
  const average = ratings.length ? ratings.reduce((sum, n) => sum + n, 0) / ratings.length : null
  return (
    <div className="reviews-backdrop">
      <div className="review-mosaic" aria-hidden="true">
        {[0, 1, 2].map(row => (
          <div key={row}>
            {Array.from({ length: 6 }, (_, i) => (
              <img key={i} src={gallery[(row * 6 + i) % gallery.length]} alt="" />
            ))}
          </div>
        ))}
      </div>
      <div className="review-lead">
        <h1 id="quotes-title">What clients say<br />about working<br />with Craftoweb</h1>
        <a href="#client-reviews">
          {average && <strong>{average.toFixed(1)} / 5 </strong>}
          <span aria-hidden="true" style={{ '--fill': average ? average * 20 + '%' : '100%' }}>&#9733;&#9733;&#9733;&#9733;&#9733;</span>
          <small>{cards.length} {samples ? 'sample' : 'client'} {cards.length === 1 ? 'review' : 'reviews'} &darr;</small>
        </a>
      </div>
      <div className="review-note">
        <p>What happens after a website goes live? The people who use it every day notice the difference first.</p>
        <p>Explore feedback on design, development and the details that make daily work easier.</p>
      </div>
    </div>
  )
}

function ReviewCard({ review, sample }) {
  const { quote, name, role, kind, image, points, logo } = review
  // Editors can surround a phrase with ** to choose the highlighted words.
  const parts = quote.split('**')
  const ending = parts.length === 1 && quote.match(/[^.!?]+[.!?]?$/)?.[0]?.trim()
  return (
    <li className="client-review">
      <figure>
        {image ? <img src={image} alt="" loading="lazy" /> : logo && (
          <div className="review-emblem" aria-hidden="true"><span>{logo}</span></div>
        )}
        <blockquote>
          <p>{ending ? (
            <>{quote.slice(0, quote.lastIndexOf(ending))}<mark>{ending}</mark></>
          ) : parts.map((part, i) => i % 2 ? <mark key={i}>{part}</mark> : part)}</p>
          {points?.length > 0 && <ul>{points.map(point => <li key={point}>{point}</li>)}</ul>}
        </blockquote>
        <figcaption>
          <span>{sample && <small>Sample &middot; </small>}{[name, role].filter(Boolean).join(' - ')}</span>
          {kind && <strong>{kind}</strong>}
        </figcaption>
      </figure>
    </li>
  )
}

export default function Reviews() {
  useTitle('Client Reviews')
  const { reviews } = useSiteContent()
  const samples = reviews.every(review => serviceDefaults.some(item => item.quote === review.quote))
  const cards = samples ? sampleReviews : reviews

  return (
    <section className="section reviews-page" aria-labelledby="quotes-title">
      <ReviewBanner cards={cards} samples={samples} />
      <section id="client-reviews" className="review-wall" aria-label={samples ? 'Sample reviews' : 'Client reviews'}>
        <ReviewHearts />
        <ul className="container reviews-grid">
          {cards.map((review, index) => <ReviewCard key={review.id ?? index} review={review} sample={samples} />)}
        </ul>
      </section>
    </section>
  )
}

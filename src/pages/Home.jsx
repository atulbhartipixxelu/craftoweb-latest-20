import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { stats } from '../data'
import { useSiteContent } from '../content'
import { servicePath } from '../data'
import HeroWave from '../components/HeroWave'
import { Arrow, openCallback } from '../components/Logo'
import { FaqList, useTitle } from '../components/Shared'

const tools = [
  { name: 'Figma', src: '/brand/figma.svg' },
  { name: 'React', src: '/brand/react.svg' },
  { name: 'Next.js', src: '/brand/nextjs.svg' },
  { name: 'Node.js', src: '/brand/nodejs.svg' },
  { name: 'WordPress', src: '/brand/wordpress.svg' },
  { name: 'Laravel', src: '/brand/laravel.svg' },
  { name: 'Shopify', src: '/brand/shopify.svg' },
  { name: 'Google', src: '/brand/google.svg' },
  { name: 'Meta', src: '/brand/meta.svg' },
  { name: 'ChatGPT', src: '/brand/openai.svg' },
  { name: 'Claude', src: '/brand/claude.svg' },
  { name: 'Gemini', src: '/brand/gemini.svg' },
  { name: 'Copilot', src: '/brand/copilot.svg' },
  { name: 'Perplexity', src: '/brand/perplexity.svg' },
]

const orbit = [
  { name: 'Shopify', src: '/brand/shopify.svg', style: { left: '3%', top: '22px' } },
  { name: 'Next.js', src: '/brand/nextjs.svg', style: { left: '8%', top: '112px' } },
  { name: 'Laravel', src: '/brand/laravel.svg', style: { left: '2%', top: '206px' } },
  { name: 'Node.js', src: '/brand/nodejs.svg', style: { left: '10%', top: '292px' } },
  { name: 'Figma', src: '/brand/figma.svg', style: { left: '4.5%', top: '378px' } },
  { name: 'WordPress', src: '/brand/wordpress.svg', style: { right: '3.5%', top: '28px' } },
  { name: 'React', src: '/brand/react.svg', style: { right: '9%', top: '124px' } },
  { name: 'SEO', src: '/brand/google.svg', style: { right: '2.2%', top: '218px' } },
  { name: 'Ads', src: '/brand/meta.svg', style: { right: '7.5%', top: '314px' } },
]

const prompts = [
  { label: 'A business website', tag: '2–4 wks', reply: 'Pages, forms and a CMS your team can edit. You approve the design first. A typical business site is ready in 2–4 weeks, with a free estimate before we start.' },
  { label: 'A redesign', tag: 'Look', reply: 'We keep what already works and replace the look, the layout and the slow pages. The new site is designed to match the way you actually sell.' },
  { label: 'An online store', tag: 'Sell', reply: 'Product pages, a short path to checkout and a store your team can run. Design and build stay with the same Craftoweb team.' },
  { label: 'A custom web app', tag: 'Build', reply: 'Logins, dashboards and an admin, scoped on a call before we build. You see the screens before a line of production code is written.' },
]

const serviceShots = {
  'fullstack-development': '/studio/fullstack.jpg?v=2',
  'web-development': '/studio/web-development.jpg?v=2',
  'web-design': '/studio/web-design.jpg?v=2',
  'graphic-design': '/studio/graphic-design.jpg?v=2',
  seo: '/studio/seo.jpg?v=2',
  'digital-marketing': '/studio/marketing.jpg?v=2',
}

const folioShots = [
  { slug: 'company-website', title: 'Company website', src: '/studio/web-design.jpg?v=2' },
  { slug: 'product-dashboard', title: 'Product dashboard', src: '/studio/fullstack.jpg?v=2' },
  { slug: 'brand-refresh', title: 'Brand refresh', src: '/studio/graphic-design.jpg?v=2' },
  { slug: 'search-launch', title: 'Search-ready launch', src: '/studio/seo.jpg?v=2' },
  { slug: 'campaign-site', title: 'Campaign site', src: '/studio/marketing.jpg?v=2' },
  { slug: 'storefront', title: 'Online storefront', src: '/studio/web-development.jpg?v=2' },
]

const portfolioPieces = [
  {
    slug: 'company-website',
    kind: 'Web development',
    title: 'Company website',
    text: 'A business site with a home page, service pages and a clear way to enquire. The design is signed off first. After launch, the team edits the pages themselves.',
    points: [
      'Home, services and a contact path',
      'A CMS, so updates do not wait on us',
      'Search structure set before the site goes live',
    ],
    image: '/studio/web-design.jpg?v=2',
    video: '/work/company-website.mp4',
    tags: ['Web design', 'Development', 'CMS'],
  },
  {
    slug: 'storefront',
    kind: 'Web design',
    title: 'Online storefront',
    text: 'A store laid out around the products: large photos, the price, and a short path to checkout. The graphics match the pages, so the shop does not look dropped onto a template.',
    points: [
      'Product photos with a clear price',
      'A short path from the page to checkout',
      'Brand graphics that match the store',
    ],
    image: '/studio/marketing.jpg?v=2',
    video: '/work/storefront.mp4',
    tags: ['Web design', 'Store', 'Graphics'],
  },
]

const aboutFlow = [
  'Craftoweb', 'is', 'a', 'design,',
  { icon: '/brand/figma.svg', name: 'Figma' },
  'build', 'and', 'marketing', 'studio.',
  { icon: '/brand/gemini.svg', name: 'Gemini' },
  'We', 'shape', 'websites,',
  { icon: '/brand/nextjs.svg', name: 'Next.js' },
  'products', 'and', 'brand', 'graphics', 'for', 'businesses', 'that', 'want', 'one', 'team', 'on', 'the', 'work,', 'from', 'the', 'first', 'layout', 'to', 'launch.',
  { emoji: '✦' },
  'Design', 'sets', 'the', 'look,', 'development', 'and', 'full', 'stack', 'make', 'it', 'real,',
  { icon: '/brand/google.svg', name: 'Google' },
  'and', 'SEO', 'and', 'marketing', 'stay', 'with', 'the', 'same', 'studio', 'so', 'the', 'site', 'and', 'the', 'campaigns', 'still', 'feel', 'like', 'one', 'piece', 'of', 'work.',
  { icon: '/brand/perplexity.svg', name: 'Perplexity' },
]

const aboutStats = [
  ['6', 'Services in one studio, from web design to digital marketing.'],
  ['1', 'Team from the first layout to the campaigns after launch.'],
  ['3', 'Stages on the work: design, build and grow.'],
  ['2–4', 'Weeks for a typical business site, once the scope is clear.'],
]

function AboutScroll() {
  const ref = useRef(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setProgress(1)
      return undefined
    }
    let frame = 0
    const update = () => {
      const copy = ref.current?.querySelector('.about-copy')
      if (!copy) return
      const rect = copy.getBoundingClientRect()
      const view = window.innerHeight
      const start = view * 0.86
      const distance = (start - view * 0.3) + rect.height * 0.72
      const raw = (start - rect.top) / distance
      setProgress(Math.min(1, Math.max(0, raw)))
    }
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <section className="about-scroll" ref={ref} aria-label="About Craftoweb">
      <div className="about-sticky">
        <div className="container">
          <div className="about-card">
            <Link className="about-pill" to="/about-us">
              <i />
              About Us
            </Link>
            <p className="about-copy">
              {aboutFlow.map((bit, index) => {
                const place = index / (aboutFlow.length - 1)
                const reveal = Math.min(1, Math.max(0, (progress * 1.12 - place) / 0.1))
                const isMark = typeof bit !== 'string'
                const opacity = isMark ? reveal : 0.28 + reveal * 0.72
                const style = { '--o': opacity.toFixed(3) }
                if (typeof bit === 'string') {
                  return (
                    <span key={index} style={style}>
                      {bit}{' '}
                    </span>
                  )
                }
                if (bit.emoji) {
                  return (
                    <span key={index} className="about-ico about-emoji" style={style} aria-hidden="true">
                      {bit.emoji}
                    </span>
                  )
                }
                return (
                  <span key={index} className="about-ico" style={style}>
                    <img src={bit.icon} alt="" />
                    <span className="sr">{bit.name}</span>
                  </span>
                )
              })}
            </p>
            <div className="about-stats" style={{ '--o': Math.min(1, Math.max(0, (progress - 0.78) / 0.22)).toFixed(3) }}>
              {aboutStats.map(([value, label]) => (
                <article key={value}>
                  <strong>{value}</strong>
                  <span>{label}</span>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function StudioBoard() {
  const { services } = useSiteContent()
  const pinRef = useRef(null)
  const trackRef = useRef(null)
  const [shift, setShift] = useState(0)

  useEffect(() => {
    const pin = pinRef.current
    const track = trackRef.current
    if (!pin || !track) return undefined
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const narrow = () => window.matchMedia('(max-width: 800px)').matches
    let frame = 0
    const measure = () => {
      const sticky = pin.querySelector('.studio-sticky')
      if (reduce || narrow() || !sticky) {
        pin.style.height = 'auto'
        setShift(0)
        return 0
      }
      const distance = Math.max(0, track.scrollWidth - window.innerWidth)
      pin.style.height = `${sticky.offsetHeight + distance}px`
      return distance
    }
    const update = () => {
      if (reduce || narrow()) return
      const distance = Math.max(0, track.scrollWidth - window.innerWidth)
      const header = window.matchMedia('(max-width: 1240px)').matches ? 69 : 85
      const scrolled = Math.min(distance, Math.max(0, header - pin.getBoundingClientRect().top))
      setShift(-scrolled)
    }
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    const onResize = () => {
      measure()
      update()
    }
    measure()
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <div className="studio-pin" ref={pinRef}>
      <div className="studio-sticky">
        <div className="container studio-head">
          <div>
            <p className="kicker">What we do</p>
            <h2>
              Six services,
              <br />
              one <em>Craftoweb</em> team.
            </h2>
          </div>
          <div>
            <p>Web design and graphic design set the look. Development builds it. SEO and digital marketing stay with the same team after launch.</p>
            <Link className="studio-more" to="/our-services">
              See every service <Arrow />
            </Link>
          </div>
        </div>
        <div className="studio-rail">
          <div
            className="studio-row"
            ref={trackRef}
            style={{ transform: `translate3d(${shift}px, 0, 0)` }}
          >
            {services.map((service, index) => (
              <ServiceCard key={service.slug} service={service} index={index + 1} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function ServiceCard({ service, index }) {
  return (
    <Link to={servicePath(service)} className="studio-card">
      <span className="studio-photo">
        <img src={serviceShots[service.slug]} alt="" />
      </span>
      <span className="studio-copy">
        <span className="studio-meta">
          <i>{String(index).padStart(2, '0')}</i>
          {service.hot && <span className="studio-hot">Most requested</span>}
        </span>
        <h3>{service.title}</h3>
        <p>{service.blurb}</p>
        <span className="studio-go" aria-hidden="true"><Arrow /></span>
      </span>
    </Link>
  )
}

function FolioCase({ piece, flip }) {
  const videoRef = useRef(null)
  const [playing, setPlaying] = useState(false)

  const play = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const video = videoRef.current
    if (!video) return
    setPlaying(true)
    video.play().catch(() => setPlaying(false))
  }

  const stop = () => {
    setPlaying(false)
    const video = videoRef.current
    if (!video) return
    video.pause()
  }

  return (
    <article
      className={`folio-case${flip ? ' is-flip' : ''}${playing ? ' is-on' : ''}`}
      onMouseEnter={play}
      onMouseLeave={stop}
    >
      <div className="folio-media">
        <img src={piece.image} alt="" />
        <video ref={videoRef} src={piece.video} poster={piece.image} muted loop playsInline preload="metadata" />
      </div>
      <div className="folio-copy">
        <p className="folio-kind">{piece.kind}</p>
        <h3>{piece.title}</h3>
        <p className="folio-lead">{piece.text}</p>
        <ul className="folio-points">
          {piece.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <div className="folio-foot">
          <div className="folio-tags">
            {piece.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          <Link to={`/case-studies/${piece.slug}`}>View case study <Arrow /></Link>
        </div>
      </div>
    </article>
  )
}

function QuoteCards({ items, copy }) {
  return items.map((review, index) => (
    <li key={`${copy}-${review.name}`} className={`quotes-card tone-${index % 5}`}>
      <span className="quotes-mark" aria-hidden="true">“</span>
      <p>{review.quote}</p>
      {review.points?.length > 0 && (
        <ul className="quotes-points">
          {review.points.map((point) => <li key={point}>{point}</li>)}
        </ul>
      )}
      <footer>
        {review.image ? <b className="has-photo"><img src={review.image} alt="" /></b> : <b>{review.initials}</b>}
        <div>
          <strong>{review.name}</strong>
          <span>{review.role}</span>
        </div>
        <i>{review.kind}</i>
      </footer>
    </li>
  ))
}

function QuoteRow({ items, reverse }) {
  return (
    <div className="quotes-marquee">
      <div className={`quotes-track${reverse ? ' is-back' : ''}`}>
        <ul>
          <QuoteCards items={items} copy="a" />
        </ul>
        <ul aria-hidden="true">
          <QuoteCards items={items} copy="b" />
        </ul>
      </div>
    </div>
  )
}

function QuoteBoard() {
  const { reviews } = useSiteContent()
  const forward = reviews
  const backward = [...reviews].reverse()

  return (
    <section className="section quotes" id="reviews" aria-labelledby="quotes-title">
      <div className="container quotes-head">
        <div>
          <p className="quotes-kicker">Testimonials</p>
          <h2 id="quotes-title">
            What we stand by,
            <br />
            <em>before the work starts.</em>
          </h2>
        </div>
        <p className="quotes-note">
          <b>CW</b>
          <span>
            <strong>One team</strong>
            Design, build, SEO and marketing
          </span>
        </p>
      </div>
      <QuoteRow items={forward} />
      <QuoteRow items={backward} reverse />
    </section>
  )
}

export default function Home() {
  const { guides } = useSiteContent()
  useTitle('')
  const [prompt, setPrompt] = useState(null)
  const [draft, setDraft] = useState('')

  const ask = (value) => {
    if (!value.trim()) return
    setDraft('')
    setPrompt(null)
  }

  return (
    <>
      <section className="hero">
        <HeroWave />
        <div className="hero-core" aria-hidden="true" />
        <div className="orbit" aria-hidden="true">
          {orbit.map((chip, index) => (
            <span
              key={chip.name}
              title={chip.name}
              style={{ ...chip.style, animationDelay: `${index * 0.28}s` }}
            >
              <img src={chip.src} alt="" />
              <em>{chip.name}</em>
            </span>
          ))}
        </div>
        <div className="container hero-center">
          <p className="hero-pill">
            <i aria-hidden="true" />
            <span>Design, development and marketing</span>
            <em className="shine">one studio</em>
          </p>
          <h1>
            <span>Websites, products</span>
            <span>and the work <b>after</b> launch</span>
            <span className="grow">From one Craftoweb team.</span>
          </h1>
          <p className="hero-lead">
            We design the pages, build the site or product, and set up SEO and marketing once it is live. You approve the design before development, and you receive a written estimate before any work begins.
          </p>
          <div className="hero-dock">
            <aside className="assistant">
              <p className="kicker">Craftoweb</p>
              <h2>What are you planning?</h2>
              <div className="prompt-list">
                {prompts.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    className={prompt === item.label ? 'on' : ''}
                    onClick={() => {
                      setPrompt(item.label)
                      setDraft(item.label)
                    }}
                  >
                    <span>{item.label}</span>
                    <em>{item.tag}</em>
                  </button>
                ))}
              </div>
              <form
                className="ask"
                onSubmit={(event) => {
                  event.preventDefault()
                  ask(draft)
                }}
              >
                <input
                  value={draft}
                  placeholder="Describe the website or product..."
                  onChange={(event) => setDraft(event.target.value)}
                  aria-label="Tell us what you want to build"
                />
                <button type="submit" aria-label="Send">→</button>
              </form>
              <p className="assistant-note">A written estimate before work begins</p>
            </aside>
            <div className="hero-dock-main">
              <div className="cta-row hero-cta">
                <button className="btn-light" type="button" onClick={openCallback}>
                  Request an estimate <Arrow />
                </button>
                <Link className="btn btn-ghost" to="/our-services">
                  Explore our services <Arrow />
                </Link>
              </div>
              <ol className="hero-path">
                <li>
                  <strong>01</strong>
                  <span>A written estimate before any work starts</span>
                </li>
                <li>
                  <strong>02</strong>
                  <span>You approve the design before we build</span>
                </li>
                <li>
                  <strong>03</strong>
                  <span>SEO and marketing stay with the same team</span>
                </li>
              </ol>
              <div className="hero-stats">
                {stats.map((stat) => (
                  <article key={stat.label}>
                    <strong>{stat.value}</strong>
                    <span>{stat.label}</span>
                  </article>
                ))}
              </div>
              <div className="pill-row">
                {[
                  ['#services', 'Services'],
                  ['/technologies', 'Technologies'],
                  ['#reviews', 'Reviews'],
                  ['#faq', 'FAQ'],
                ].map(([href, label]) => (
                  <a key={href} href={href}>{label}</a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="folio" aria-label="Selected work">
        <div className="folio-mask">
          <ul>
            {[0, 1].map((copy) =>
              folioShots.map((shot) => (
                <li key={`${copy}-${shot.slug}`}>
                  <Link to={`/case-studies/${shot.slug}`}>
                    <img src={shot.src} alt={shot.title} />
                  </Link>
                </li>
              )),
            )}
          </ul>
        </div>
      </section>

      <AboutScroll />

      <section className="section studio" id="services">
        <StudioBoard />
      </section>

      <section className="trust" aria-label="Tools we use">
        <div className="container">
          <p className="kicker">Tools we build with</p>
          <ul>
            {tools.map((tool) => (
              <li key={tool.name}>
                <img src={tool.src} alt="" />
                <span>{tool.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section home-work" aria-labelledby="home-work-title">
        <div className="container">
          <div className="blog-intro">
            <p className="blog-pill"><span>+</span> Case Studies</p>
            <h2 id="home-work-title">
              Selected work.
              <br />
              <em>The kind we build.</em>
            </h2>
            <p>
              A company site and a store, shown as the kind of project the studio takes on. These are examples of the work, not client names.
            </p>
          </div>
          <div className="folio-list">
            {portfolioPieces.map((piece, index) => (
              <FolioCase key={piece.slug} piece={piece} flip={index % 2 === 1} />
            ))}
          </div>
        </div>
      </section>

      <section className="section home-blog" aria-labelledby="home-blog-title">
        <div className="container">
          <div className="blog-intro">
            <p className="blog-pill"><span>+</span> Our Blog</p>
            <h2 id="home-blog-title">
              Notes on design, the build,
              <br />
              <em>and what happens after launch.</em>
            </h2>
            <p>
              Short guides on <strong>web design</strong>, <strong>development</strong> and <strong>SEO</strong>, written the way a project actually runs, so you can see what the studio does from the <strong>first screen to launch</strong>.
            </p>
          </div>
          <div className="blog-grid">
            {guides.slice(0, 3).map((guide, index) => (
              <Link key={guide.slug} className="blog-card" to={`/guides/${guide.slug}`}>
                <div className="blog-shot">
                  <img src={guide.image} alt="" />
                  <b>{String(index + 1).padStart(2, '0')}</b>
                </div>
                <div className="blog-body">
                  <div className="blog-tags">
                    {guide.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                  <h3>{guide.title}</h3>
                  <p className="blog-quote">{guide.quote}</p>
                  <p>{guide.text}</p>
                  <span className="blog-read">Read the note</span>
                </div>
              </Link>
            ))}
          </div>
          <p className="blog-foot">
            <Link className="blog-more" to="/guides">All guides <Arrow /></Link>
          </p>
        </div>
      </section>

      <QuoteBoard />

      <FaqList />
    </>
  )
}

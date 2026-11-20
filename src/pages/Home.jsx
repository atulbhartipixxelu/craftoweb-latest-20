import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  aiPillars,
  industries,
  needs,
  partners,
  reviews,
  services,
  stats,
  techGroups,
} from '../data'
import { servicePath } from '../data'
import HeroWave from '../components/HeroWave'
import { Arrow, openCallback } from '../components/Logo'
import { CtaBand, FaqList, Process, useTitle } from '../components/Shared'

const tools = [
  { name: 'React', src: '/brand/react.svg' },
  { name: 'Next.js', src: '/brand/nextjs.svg' },
  { name: 'Node.js', src: '/brand/nodejs.svg' },
  { name: 'Figma', src: '/brand/figma.svg' },
  { name: 'Google', src: '/brand/google.svg' },
  { name: 'WordPress', src: '/brand/wordpress.svg' },
  { name: 'Laravel', src: '/brand/laravel.svg' },
  { name: 'Shopify', src: '/brand/shopify.svg' },
  { name: 'Meta', src: '/brand/meta.svg' },
  { name: 'ChatGPT', src: '/brand/openai.svg' },
  { name: 'Claude', src: '/brand/claude.svg' },
  { name: 'Gemini', src: '/brand/gemini.svg' },
  { name: 'Copilot', src: '/brand/copilot.svg' },
  { name: 'Perplexity', src: '/brand/perplexity.svg' },
]

const orbit = [
  { name: 'React', src: '/brand/react.svg', style: { left: '4.2%', top: '13%' } },
  { name: 'Next.js', src: '/brand/nextjs.svg', style: { left: '10%', top: '25%' } },
  { name: 'Node.js', src: '/brand/nodejs.svg', style: { left: '3.6%', top: '37%' } },
  { name: 'Figma', src: '/brand/figma.svg', style: { right: '4%', top: '14%' } },
  { name: 'SEO', src: '/brand/google.svg', style: { right: '11%', top: '28%' } },
  { name: 'WordPress', src: '/brand/wordpress.svg', style: { right: '3.4%', top: '42%' } },
  { name: 'Laravel', src: '/brand/laravel.svg', style: { right: '18px', top: '58%' } },
  { name: 'Ads', src: '/brand/meta.svg', style: { right: '18px', top: '72%' } },
  { name: 'Shopify', src: '/brand/shopify.svg', style: { right: '18px', top: '86%' } },
]

const prompts = [
  { label: 'Business website', tag: 'web', reply: 'A designed, fast website with the pages, forms and CMS your team needs. A standard business site is often ready in 2–4 weeks.' },
  { label: 'Full stack app', tag: 'stack', reply: 'Screens, API and database together: logins, dashboards and an admin. We scope it on a call before we build.' },
  { label: 'SEO & marketing', tag: 'growth', reply: 'Search setup on the site, then ongoing SEO or campaigns if you want enquiries after launch.' },
  { label: 'Graphic design', tag: 'brand', reply: 'Logo, colours and social graphics, aligned with the website so the brand looks like one studio made it.' },
]

function ServiceCard({ service }) {
  return (
    <Link to={servicePath(service)} className="shot-card">
      <div className={`scene scene-${service.slug}`}>
        {service.hot && <em>Most requested</em>}
      </div>
      <h3>{service.title}</h3>
      <p>{service.blurb}</p>
      <span className="go" aria-hidden="true">→</span>
    </Link>
  )
}

export default function Home() {
  useTitle('')
  const [prompt, setPrompt] = useState(null)
  const [draft, setDraft] = useState('')
  const [sent, setSent] = useState('')
  const [industry, setIndustry] = useState(industries[0])
  const [screen, setScreen] = useState('Design')
  const needsRef = useRef(null)
  const reviewsRef = useRef(null)

  const ask = (value) => {
    const text = value.trim()
    if (!text) return
    const hit = prompts.find((item) => text.toLowerCase().includes(item.label.toLowerCase().split(' ')[0].toLowerCase()))
    setSent(hit ? hit.reply : 'Tell us the product, the audience and the deadline. We reply within one business day with next steps and a free estimate.')
    setDraft('')
    setPrompt(null)
  }

  const scrollRow = (ref, dir) => {
    ref.current?.scrollBy({ left: dir * 340, behavior: 'smooth' })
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
            Design, build and market with <em className="shine">one studio.</em>
          </p>
          <h1>
            <span>Websites, design & <b>growth</b></span>
            <span>Full stack studio <i>for</i></span>
            <span className="grow">Ambitious Brands</span>
          </h1>
          <p className="hero-lead">
            Craftoweb does web design, web development, full stack development, graphic design, SEO and digital marketing. One team from the first layout to the campaigns after launch.
          </p>
          <div className="hero-dock">
            <aside className="assistant">
              <p className="kicker">✦ CRAFTOWEB</p>
              <h2>What can we build for you?</h2>
              <div className="prompt-list">
                {prompts.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    className={prompt === item.label ? 'on' : ''}
                    onClick={() => {
                      setPrompt(item.label)
                      setDraft(item.label)
                      setSent(item.reply)
                    }}
                  >
                    <span>{item.label}</span>
                    <em>{item.tag}</em>
                  </button>
                ))}
              </div>
              <p className="assistant-note">Design · build · grow</p>
            </aside>
            <div className="hero-dock-main">
              <form
                className="ask"
                onSubmit={(event) => {
                  event.preventDefault()
                  ask(draft)
                }}
              >
                <span className="ask-bot" aria-hidden="true">✦</span>
                <input
                  value={draft}
                  placeholder="Tell us what you want to build..."
                  onChange={(event) => setDraft(event.target.value)}
                  aria-label="Tell us what you want to build"
                />
                <button type="submit" aria-label="Send">→</button>
              </form>
              {sent && <p className="assistant-reply ask-reply">{sent}</p>}
              <div className="cta-row hero-cta">
                <button className="btn-light" type="button" onClick={openCallback}>
                  Get a free quote <Arrow />
                </button>
                <Link className="btn btn-ghost" to="/our-services">
                  Explore our services <Arrow />
                </Link>
              </div>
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
                  ['#industries', 'Industries'],
                  ['#technologies', 'Technologies'],
                  ['#process', 'How we work'],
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

      <section className="trust" aria-label="Tools we use">
        <div className="trust-row">
          <div className="marquee">
            <ul>
              {[...tools, ...tools].map((tool, index) => (
                <li key={`${tool.name}-${index}`}>
                  <img src={tool.src} alt="" />
                  <span>{tool.name}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="ai-shell">
            <div className="ai-top">
              <div>
                <p className="kicker">What we do</p>
                <h2>
                  Design, build and
                  <br />
                  <em>grow in one place.</em>
                </h2>
              </div>
              <div>
                <p>Web design and graphic design set the look. Web development and full stack build it. SEO and digital marketing keep it working after launch.</p>
                <div className="logo-pills">
                  {['Web design', 'Full stack', 'SEO', 'Graphics', 'Marketing'].map((name) => (
                    <span key={name}>{name}</span>
                  ))}
                </div>
              </div>
            </div>
            <div className="pillar-grid">
              {aiPillars.map((item) => (
                <article key={item.n}>
                  <span>{item.spark ? '✦' : item.n}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="services">
        <div className="container">
          <div className="svc-top">
            <div className="svc-intro">
              <p className="dash">What we do</p>
<h2>
              Six services,
              <br />
              one <em>Craftoweb team.</em>
            </h2>
            <p>Full stack development, web development, web design, graphic design, SEO and digital marketing.</p>
            </div>
            {services.slice(0, 2).map((service) => (
              <ServiceCard key={service.slug} service={service} />
            ))}
          </div>
          <div className="svc-rest">
            {services.slice(2).map((service) => (
              <ServiceCard key={service.slug} service={service} />
            ))}
          </div>
        </div>
      </section>

      <section className="section product-section">
        <div className="container product-grid">
          <div>
            <p className="kicker">How a project runs</p>
            <h2>
              From the first screen <em>to launch.</em>
            </h2>
            <p className="lead">Design is approved before code. Development follows those screens. SEO and marketing can continue after the site is live.</p>
            <ul className="check-list">
              {['Web design on desktop and mobile', 'Full stack when you need a back end', 'Graphic design that matches the site', 'SEO built into the pages', 'Digital marketing after launch', 'One point of contact'].map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="cta-row">
              <Link className="btn" to="/contact">Start a project</Link>
              <Link className="btn btn-ghost" to="/our-services">See the services</Link>
            </div>
          </div>
          <div className="device" id="demo">
            <div className="device-tabs">
              {['Design', 'Build', 'SEO', 'Marketing'].map((name) => (
                <button key={name} type="button" className={screen === name ? 'on' : ''} onClick={() => setScreen(name)}>
                  {name}
                </button>
              ))}
            </div>
            <div className="device-screen">
              <div className="browser-bar">craftoweb.com</div>
              {screen === 'Design' && (
                <div className="widgets">
                  <div><small>Layout</small><strong>Approved</strong></div>
                  <div><small>Mobile</small><strong>Ready</strong></div>
                  <div><small>Brand</small><strong>Navy + gold</strong></div>
                  <div><small>Pages</small><strong>6</strong></div>
                </div>
              )}
              {screen === 'Build' && (
                <div className="sheet">
                  <p>Full stack</p>
                  <div><span>Front end</span><b>React</b></div>
                  <div><span>API</span><b>Node</b></div>
                  <div><span>CMS</span><b>Included</b></div>
                </div>
              )}
              {screen === 'SEO' && (
                <div className="sheet">
                  <p>Search</p>
                  <div><span>Structure</span><b>Set</b></div>
                  <div><span>Speed</span><b>Checked</b></div>
                  <div><span>Metadata</span><b>Written</b></div>
                </div>
              )}
              {screen === 'Marketing' && (
                <div className="sheet">
                  <p>Growth</p>
                  <div><span>Content</span><b>Live</b></div>
                  <div><span>Ads</span><b>Tracked</b></div>
                  <div><span>Report</span><b>Monthly</b></div>
                </div>
              )}
            </div>
            <div className="phone">
              <small>9:41</small>
              <strong>Craftoweb</strong>
              <p>✓ Design approved, build in progress</p>
            </div>
          </div>
        </div>
        <div className="container more-products">
          <p>
            <strong>Need all of it?</strong> Design, development and marketing can sit on one proposal.{' '}
            <Link to="/contact">Book a Discovery Call →</Link>
          </p>
        </div>
      </section>

      <section className="section" id="technologies">
        <div className="container">
          <p className="kicker">Our technology stack</p>
          <div className="section-head">
            <h2>
              Built with the tools
              <br />
              that <em>power the modern web.</em>
            </h2>
          </div>
          <div className="tech-groups">
            {techGroups.map((group) => (
              <article key={group.id} id={group.id}>
                <h3>{group.spark ? '✦ ' : ''}{group.title}</h3>
                <div>
                  {group.items.map(([name, detail, color]) => (
                    <div key={name} className="tech-item">
                      <i style={{ background: color }} />
                      <div>
                        <strong>{name}</strong>
                        <span>{detail}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
          <Link className="text-link" to="/technologies">
            How we choose the right technology for your project <Arrow />
          </Link>
        </div>
      </section>

      <section className="section" id="industries">
        <div className="container">
          <p className="kicker">Industries</p>
          <div className="section-head">
            <h2>
              Industries we <em>serve.</em>
            </h2>
            <p>Pick a starting point and see what Craftoweb would usually deliver.</p>
          </div>
          <div className="industry-board">
            <div className="industry-tabs">
              {industries.map((item) => (
                <button key={item.id} type="button" className={industry.id === item.id ? 'on' : ''} onClick={() => setIndustry(item)}>
                  {item.label}
                </button>
              ))}
            </div>
            <div className="industry-chat">
              <div className="chat-head">
                <span>✦</span>
                <div>
                  <strong>Craftoweb</strong>
                  <small>Online</small>
                </div>
              </div>
              <p className="you-line">{industry.prompt}</p>
              <div className="bot-line">
                <p>{industry.lead}</p>
                <ul>
                  {industry.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <Link to="/contact">Book a Discovery Call →</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div id="process">
        <Process />
      </div>

      <section className="section impact">
        <div className="container">
          <p className="kicker">Impact</p>
          <h2>
            Real results for <em>real businesses.</em>
          </h2>
          <div className="impact-grid">
            <article>
              <div className="shot shot-store" />
              <strong>Design</strong>
              <span>Web design and graphics</span>
            </article>
            <article>
              <div className="shot shot-app" />
              <strong>Build</strong>
              <span>Web and full stack</span>
            </article>
            <article>
              <div className="shot shot-people" />
              <strong>Grow</strong>
              <span>SEO and marketing</span>
            </article>
          </div>
          <Link className="text-link" to="/about-us">
            About Craftoweb: how the studio works <Arrow />
          </Link>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="split-head">
            <h2>
              Everything your business needs,
              <br />
              built and supported <em>in one place.</em>
            </h2>
            <div className="arrow-btns">
              <button type="button" aria-label="Previous" onClick={() => scrollRow(needsRef, -1)}>←</button>
              <button type="button" aria-label="Next" onClick={() => scrollRow(needsRef, 1)}>→</button>
            </div>
          </div>
          <div className="h-scroll" ref={needsRef}>
            {needs.map((card) => (
              <article key={card.title}>
                <h3>{card.title}</h3>
                {card.chat ? (
                  <div className="mini-chat">
                    <p>Hi! How can I help you today?</p>
                    <p className="me">I need a quote for a new website.</p>
                    <p>Sure. Share a short brief and we will reply with a timeline.</p>
                  </div>
                ) : (
                  <div className="chips">
                    {card.chips.map((chip) => (
                      <em key={chip}>{chip}</em>
                    ))}
                  </div>
                )}
                <Link to={card.href}>{card.link} →</Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="reviews">
        <div className="container">
          <p className="kicker">Customer voices</p>
          <div className="split-head">
            <h2>
              Work that covers <em>design, build and growth.</em>
            </h2>
            <div className="arrow-btns">
              <button type="button" aria-label="Previous reviews" onClick={() => scrollRow(reviewsRef, -1)}>←</button>
              <button type="button" aria-label="Next reviews" onClick={() => scrollRow(reviewsRef, 1)}>→</button>
            </div>
          </div>
          <p className="google-line">Web design, development, graphics, SEO and marketing, handled together.</p>
          <div className="h-scroll reviews" ref={reviewsRef}>
            {reviews.map((review) => (
              <article key={review.name}>
                <p className="stars">★★★★★ <span>Google</span></p>
                <blockquote>{review.quote}</blockquote>
                <footer>
                  <i>{review.initials}</i>
                  <div>
                    <strong>{review.name}</strong>
                    <span>{review.role}</span>
                  </div>
                  <em>{review.kind}</em>
                </footer>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section partners">
        <div className="container">
          <p className="kicker">Partners & listings</p>
          <h2>
            Partners and listings on the platforms <em>your business runs on.</em>
          </h2>
          <div className="partner-row">
            {partners.map((name) => (
              <span key={name}>{name}</span>
            ))}
          </div>
        </div>
      </section>

      <FaqList />
      <CtaBand />
    </>
  )
}

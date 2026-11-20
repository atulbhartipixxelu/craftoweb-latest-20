import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { faqs as homeFaqs, offices, steps } from '../data'
import { Arrow } from './Logo'

export function useTitle(title) {
  useEffect(() => {
    document.title = title
      ? `${title} | Craftoweb`
      : 'Web Design, Development & Marketing | Craftoweb'
  }, [title])
}

export function PageHero({ kicker, title, text, children }) {
  return (
    <section className="page-hero">
      <div className="container">
        {kicker && <p className="kicker">{kicker}</p>}
        <h1>{title}</h1>
        {text && <p className="lead">{text}</p>}
        {children}
      </div>
    </section>
  )
}

export function Process() {
  return (
    <section className="section">
      <div className="container">
        <p className="kicker">How we work</p>
        <div className="section-head">
          <h2>
            From idea to launch in <em>five clear steps.</em>
          </h2>
          <p>One team for strategy, design, development, AI and marketing, so nothing gets lost between agencies.</p>
        </div>
        <div className="steps">
          {steps.map((step) => (
            <article key={step.n}>
              <span>{step.n}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              <div className="chips">
                {step.tags.map((tag) => (
                  <em key={tag}>{tag}</em>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function FaqList({ items = homeFaqs, title, intro }) {
  const [open, setOpen] = useState(0)
  return (
    <section className="section" id="faq">
      <div className="container faq-wrap">
        <div>
          <p className="kicker">FAQ</p>
          <h2>
            {title || (
              <>
                Questions we often <em>hear.</em>
              </>
            )}
          </h2>
          <p>{intro || 'Straight answers to what people ask us most. Still unsure? Talk to us.'}</p>
          <div className="cta-row">
            <a className="btn btn-ghost" href="#marko-anchor" onClick={(event) => {
              event.preventDefault()
              document.querySelector('.marko-launcher')?.click()
            }}>
              Ask our AI assistant
            </a>
            <Link className="btn" to="/contact">
              Book a free call <Arrow />
            </Link>
          </div>
        </div>
        <div className="faq-list">
          {items.map((item, index) => {
            const isOpen = open === index
            return (
              <article key={item.q} className={isOpen ? 'open' : ''}>
                <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : index)}>
                  <span>{item.q}</span>
                  <i>{isOpen ? '–' : '+'}</i>
                </button>
                {isOpen && (
                  <div>
                    <p>{item.a}</p>
                    {item.list && (
                      <ol>
                        {item.list.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ol>
                    )}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export function CtaBand() {
  return (
    <section className="cta-band">
      <div className="container">
        <h2>
          Great products start
          <br />
          with a <em>conversation.</em>
        </h2>
        <div className="cta-row">
          <Link className="btn" to="/contact">
            Get a free quote <Arrow />
          </Link>
          <Link className="btn btn-ghost" to="/case-studies">
            Explore our work
          </Link>
        </div>
        <div className="contact-chips">
          <a href="mailto:info@craftoweb.com">
            <small>Email us</small>
            <strong>info@craftoweb.com ↗</strong>
          </a>
          {offices.map((office) => (
            <a key={office.region} href={office.tel ? `tel:${office.tel}` : 'mailto:info@craftoweb.com'}>
              <small>
                {office.flag} {office.region.replace(': Head Office', '')}
              </small>
              <strong>{office.phone}</strong>
              <span>{office.hours}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

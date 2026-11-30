import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { faqs as homeFaqs, servicePath, steps } from '../data'
import { Arrow } from './Logo'

const serviceShots = {
  'fullstack-development': '/studio/fullstack.jpg?v=2',
  'web-development': '/studio/web-development.jpg?v=2',
  'web-design': '/studio/web-design.jpg?v=2',
  'graphic-design': '/studio/graphic-design.jpg?v=2',
  seo: '/studio/seo.jpg?v=2',
  'digital-marketing': '/studio/marketing.jpg?v=2',
}

export const workShots = {
  'Web Development': '/studio/web-development.jpg?v=2',
  'Full Stack': '/studio/fullstack.jpg?v=2',
  'Web Design': '/studio/web-design.jpg?v=2',
  'Graphic Design': '/studio/graphic-design.jpg?v=2',
  SEO: '/studio/seo.jpg?v=2',
  'Digital Marketing': '/studio/marketing.jpg?v=2',
}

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
        <div className="blog-intro">
          {kicker && <p className="blog-pill"><span>+</span> {kicker}</p>}
          <h1>{title}</h1>
          {text && <p>{text}</p>}
          {children}
        </div>
      </div>
    </section>
  )
}

export function ServiceCard({ service, index }) {
  return (
    <Link className="blog-card" to={servicePath(service)}>
      <div className="blog-shot">
        <img src={serviceShots[service.slug] || '/studio/web-design.jpg?v=2'} alt="" />
        {index != null && <b>{String(index + 1).padStart(2, '0')}</b>}
      </div>
      <div className="blog-body">
        <div className="blog-tags">
          <span>{service.code}</span>
          {service.hot && <span>Most requested</span>}
        </div>
        <h3>{service.title}</h3>
        <p>{service.blurb}</p>
        <span className="blog-read">View service</span>
      </div>
    </Link>
  )
}

export function WorkCard({ project, index }) {
  return (
    <Link className="blog-card" to={`/case-studies/${project.slug}`}>
      <div className="blog-shot">
        <img src={project.image || workShots[project.type] || '/studio/web-design.jpg?v=2'} alt="" />
        {index != null && <b>{String(index + 1).padStart(2, '0')}</b>}
      </div>
      <div className="blog-body">
        <div className="blog-tags">
          <span>{project.type}</span>
          {project.tag && <span>{project.tag}</span>}
        </div>
        <h3>{project.title}</h3>
        <p>{project.summary}</p>
        <span className="blog-read">View project</span>
      </div>
    </Link>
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


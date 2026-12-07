import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink } from 'react-router-dom'
import { techGroups } from '../data'
import { useSiteContent } from '../content'
import { servicePath } from '../data'
import { Arrow, Caret, Logo, openCallback } from './Logo'

function Mark({ name }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }
  if (name === 'layers') {
    return (
      <svg {...common}>
        <path d="M12 3 3 8l9 5 9-5-9-5z" />
        <path d="M3 12l9 5 9-5" />
        <path d="M3 16l9 5 9-5" />
      </svg>
    )
  }
  if (name === 'code') {
    return (
      <svg {...common}>
        <path d="M8 8 4 12l4 4" />
        <path d="M16 8l4 4-4 4" />
        <path d="M13 6l-2 12" />
      </svg>
    )
  }
  if (name === 'layout') {
    return (
      <svg {...common}>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M3 9h18M9 9v11" />
      </svg>
    )
  }
  if (name === 'pen') {
    return (
      <svg {...common}>
        <path d="M4 20h4L19 9l-4-4L4 16v4z" />
        <path d="M13 7l4 4" />
      </svg>
    )
  }
  if (name === 'search') {
    return (
      <svg {...common}>
        <circle cx="11" cy="11" r="6" />
        <path d="M16 16l5 5" />
      </svg>
    )
  }
  if (name === 'chart') {
    return (
      <svg {...common}>
        <path d="M4 19V5" />
        <path d="M4 19h16" />
        <path d="M8 15v-3M12 15V8M16 15v-5" />
      </svg>
    )
  }
  if (name === 'users') {
    return (
      <svg {...common}>
        <circle cx="9" cy="8" r="3" />
        <path d="M3.5 19c.8-2.6 2.8-4 5.5-4s4.7 1.4 5.5 4" />
        <circle cx="17" cy="9" r="2" />
        <path d="M16 14.5c1.6.3 2.8 1.3 3.5 3" />
      </svg>
    )
  }
  if (name === 'image') {
    return (
      <svg {...common}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <circle cx="8.5" cy="10" r="1.2" />
        <path d="M3 16l5-4 4 3 3-2 6 5" />
      </svg>
    )
  }
  if (name === 'case') {
    return (
      <svg {...common}>
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M8 7V5h8v2M3 12h18" />
      </svg>
    )
  }
  if (name === 'mail') {
    return (
      <svg {...common}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M4 7l8 6 8-6" />
      </svg>
    )
  }
  if (name === 'server') {
    return (
      <svg {...common}>
        <rect x="3" y="4" width="18" height="6" rx="1.5" />
        <rect x="3" y="14" width="18" height="6" rx="1.5" />
        <path d="M7 7h.01M7 17h.01" />
      </svg>
    )
  }
  if (name === 'store') {
    return (
      <svg {...common}>
        <path d="M4 9h16l-1 11H5L4 9z" />
        <path d="M8 9V6a4 4 0 0 1 8 0v3" />
      </svg>
    )
  }
  if (name === 'type') {
    return (
      <svg {...common}>
        <path d="M5 6h14M12 6v12M8 18h8" />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="7" />
    </svg>
  )
}

const serviceMeta = {
  'fullstack-development': ['layers', 'Front end, API and database'],
  'web-development': ['code', 'Sites your team can update'],
  'web-design': ['layout', 'Screens for desktop and mobile'],
  'graphic-design': ['pen', 'Logo, social and brand files'],
  seo: ['search', 'Pages structured for search'],
  'digital-marketing': ['chart', 'Campaigns and a monthly report'],
}

const techIcon = {
  frontend: 'pen',
  backend: 'server',
  platforms: 'store',
  growth: 'chart',
}

function Chevron({ left }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style={left ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function Header() {
  const { services } = useSiteContent()
  const [open, setOpen] = useState(false)
  const [panel, setPanel] = useState('main')
  const [scrolled, setScrolled] = useState(false)
  const [techId, setTechId] = useState(techGroups[0].id)
  const tech = techGroups.find((group) => group.id === techId) || techGroups[0]

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      setScrolled(window.scrollY > 8)
      document.documentElement.style.setProperty('--scroll', progress.toFixed(4))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    if (open) return undefined
    const timer = setTimeout(() => setPanel('main'), 380)
    return () => clearTimeout(timer)
  }, [open])

  const close = () => setOpen(false)

  return (
    <>
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="container header-bar">
        <Logo />
        <nav className="desk-nav" aria-label="Primary">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/about-us">About Us</NavLink>
          <div className="nav-item">
            <button type="button">
              Services <Caret />
            </button>
            <div className="menu menu-mega">
              <div className="mega-wrap mega-services">
                <div className="mega-grid">
                  {services.map((service) => {
                    const [icon, line] = serviceMeta[service.slug] || ['layout', service.blurb]
                    return (
                      <Link key={service.slug} to={servicePath(service)}>
                        <span className="mega-ico"><Mark name={icon} /></span>
                        <span>
                          <strong>{service.title}</strong>
                          <small>{line}</small>
                        </span>
                      </Link>
                    )
                  })}
                </div>
                <aside className="mega-offer">
                  <p>Start here</p>
                  <strong>A written estimate before the work starts.</strong>
                  <span>Tell us what you are planning. Design, the build and marketing stay with the same team.</span>
                  <button type="button" onClick={openCallback}>
                    Book a short call <Arrow />
                  </button>
                </aside>
              </div>
            </div>
          </div>
          <NavLink to="/case-studies">Portfolio</NavLink>
          <div className="nav-item">
            <button type="button">
              Technologies <Caret />
            </button>
            <div className="menu menu-tech">
              <div className="mega-wrap tech-board">
                <div className="tech-side">
                  <p>Technologies</p>
                  {techGroups.map((group) => (
                    <button
                      key={group.id}
                      type="button"
                      className={group.id === tech.id ? 'on' : ''}
                      onMouseEnter={() => setTechId(group.id)}
                      onFocus={() => setTechId(group.id)}
                    >
                      <span className="mega-ico"><Mark name={techIcon[group.id]} /></span>
                      {group.title}
                    </button>
                  ))}
                  <Link to="/technologies">See all technologies <Arrow /></Link>
                </div>
                <div className="tech-main">
                  <p>{tech.title}</p>
                  <div className="tech-picks">
                    {tech.items.map(([name, line, , icon]) => (
                      <Link key={name} to={`/technologies#${tech.id}`}>
                        <img src={icon} alt="" />
                        <span>
                          <strong>{name}</strong>
                          <small>{line}</small>
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
                <aside className="tech-card">
                  <span className="tech-tag">Studio</span>
                  <strong>From the design file to a live site.</strong>
                  <span>The same Craftoweb team designs it, builds it, and sets up search after launch.</span>
                  <button type="button" onClick={openCallback}>
                    Start a project <Arrow />
                  </button>
                </aside>
              </div>
            </div>
          </div>
          <NavLink to="/guides">Blog</NavLink>
          <NavLink to="/#reviews">Reviews</NavLink>
          <NavLink to="/contact">Contact Us</NavLink>
        </nav>
        <div className="header-tools">
          <button className="header-start" type="button" onClick={openCallback}>
            <span className="start-full">Start a project</span>
            <span className="start-short">Start</span>
            <Arrow />
          </button>
        </div>
        <button
          className={`burger ${open ? 'is-open' : ''}`}
          type="button"
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
    {createPortal(
      <>
      <button
        className={`drawer-shade ${open ? 'is-open' : ''}`}
        type="button"
        aria-label="Close menu"
        tabIndex={open ? 0 : -1}
        onClick={close}
      />
      <div className={`drawer ${open ? 'is-open' : ''} ${panel === 'main' ? '' : 'is-sub'}`} aria-hidden={!open}>
        <div className="drawer-track">
          <div className="drawer-pane">
            <Link to="/" onClick={close}><strong>Home</strong></Link>
            <Link to="/about-us" onClick={close}><strong>About Us</strong></Link>
            <button type="button" className="drawer-next" onClick={() => setPanel('services')}>
              <strong>Services</strong>
              <Chevron />
            </button>
            <Link to="/case-studies" onClick={close}><strong>Portfolio</strong></Link>
            <button type="button" className="drawer-next" onClick={() => setPanel('tech')}>
              <strong>Technologies</strong>
              <Chevron />
            </button>
            <Link to="/guides" onClick={close}><strong>Blog</strong></Link>
            <Link to="/#reviews" onClick={close}><strong>Reviews</strong></Link>
            <Link to="/contact" onClick={close}><strong>Contact Us</strong></Link>
            <button
              className="btn drawer-cta"
              type="button"
              onClick={() => {
                close()
                openCallback()
              }}
            >
              Start a project <Arrow />
            </button>
          </div>
          <div className="drawer-pane drawer-sub">
            <button type="button" className="drawer-back" onClick={() => setPanel('main')}>
              <Chevron left />
              Menu
            </button>
            {panel === 'tech' ? (
              <>
                <h2>Technologies</h2>
                {techGroups.map((group) => (
                  <div key={group.id} className="drawer-group">
                    <p>{group.title}</p>
                    {group.items.map(([name, line]) => (
                      <Link key={name} to={`/technologies#${group.id}`} onClick={close}>
                        <strong>{name}</strong>
                        <span>{line}</span>
                      </Link>
                    ))}
                  </div>
                ))}
                <Link className="drawer-all" to="/technologies" onClick={close}>See all technologies</Link>
              </>
            ) : (
              <>
                <h2>Services</h2>
                {services.map((service) => {
                  const [, line] = serviceMeta[service.slug] || ['layout', service.blurb]
                  return (
                    <Link key={service.slug} to={servicePath(service)} onClick={close}>
                      <strong>{service.title}</strong>
                      <span>{line}</span>
                    </Link>
                  )
                })}
                <Link className="drawer-all" to="/our-services" onClick={close}>All services</Link>
              </>
            )}
          </div>
        </div>
      </div>
      </>,
      document.body,
    )}
    </>
  )
}

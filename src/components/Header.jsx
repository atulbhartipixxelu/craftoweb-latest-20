import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { services, techGroups } from '../data'
import { servicePath } from '../data'
import { Arrow, Caret, Logo, openCallback } from './Logo'

const aboutLinks = [
  ['About Craftoweb', 'Design, development and marketing', '/about-us'],
  ['Our Work', 'Case studies and projects', '/case-studies'],
  ['Careers', 'Join the team', '/careers'],
  ['Contact', 'Book a discovery call', '/contact'],
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const [section, setSection] = useState('about')
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const close = () => setOpen(false)

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="container header-bar">
        <Logo />
        <nav className="desk-nav" aria-label="Primary">
          <div className="nav-item">
            <button type="button">
              About <Caret />
            </button>
            <div className="menu menu-about">
              {aboutLinks.map(([title, text, href]) => (
                <Link key={href} to={href}>
                  <strong>{title}</strong>
                  <span>{text}</span>
                </Link>
              ))}
            </div>
          </div>
          <div className="nav-item">
            <button type="button">
              Services <Caret />
            </button>
            <div className="menu menu-mega">
              <div className="mega-grid">
                {services.map((service) => (
                  <Link key={service.slug} to={servicePath(service)}>
                    <strong>
                      {service.title}
                      {service.hot && <em>HOT</em>}
                    </strong>
                    <span>{service.blurb}</span>
                  </Link>
                ))}
              </div>
              <Link className="mega-all" to="/our-services">
                View all services <Arrow />
              </Link>
            </div>
          </div>
          <div className="nav-item">
            <button type="button">
              Technologies <Caret />
            </button>
            <div className="menu menu-tech">
              {techGroups.map((group) => (
                <div key={group.id}>
                  <p>{group.title}</p>
                  {group.items.map(([name]) => (
                    <Link key={name} to={`/technologies#${group.id}`}>
                      {name}
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <NavLink to="/case-studies">Our Work</NavLink>
          <NavLink to="/contact">Contact</NavLink>
        </nav>
        <div className="header-tools">
          <button className="icon-btn" type="button" aria-label="Switch theme">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
          </button>
          <span className="globe" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.8 3.8 5.8 3.8 9s-1.3 6.2-3.8 9c-2.5-2.8-3.8-5.8-3.8-9S9.5 5.8 12 3z"/></svg>
          </span>
          <button className="btn-light" type="button" onClick={openCallback}>
            Book a Discovery Call
          </button>
        </div>
        <button
          className="burger"
          type="button"
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      {open && (
        <div className="drawer">
          <div className="drawer-tabs">
            {[
              ['about', 'About'],
              ['services', 'Services'],
              ['tech', 'Technologies'],
            ].map(([id, label]) => (
              <button key={id} type="button" className={section === id ? 'on' : ''} onClick={() => setSection(id)}>
                {label}
              </button>
            ))}
          </div>
          <div className="drawer-body">
            {section === 'about' &&
              aboutLinks.map(([title, text, href]) => (
                <Link key={href} to={href} onClick={close}>
                  <strong>{title}</strong>
                  <span>{text}</span>
                </Link>
              ))}
            {section === 'services' &&
              services.map((service) => (
                <Link key={service.slug} to={servicePath(service)} onClick={close}>
                  <strong>{service.title}</strong>
                  <span>{service.blurb}</span>
                </Link>
              ))}
            {section === 'tech' &&
              techGroups.map((group) => (
                <Link key={group.id} to={`/technologies#${group.id}`} onClick={close}>
                  <strong>{group.title}</strong>
                  <span>{group.items.map(([name]) => name).join(' · ')}</span>
                </Link>
              ))}
            <div className="drawer-links">
              <Link to="/case-studies" onClick={close}>
                Our Work
              </Link>
              <Link to="/contact" onClick={close}>
                Contact
              </Link>
            </div>
            <Link className="btn" to="/contact" onClick={close}>
              Book a Discovery Call
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}

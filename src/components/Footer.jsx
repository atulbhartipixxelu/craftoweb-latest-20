import { useState } from 'react'
import { Link } from 'react-router-dom'
import { servicePath } from '../data'
import { useSiteContent } from '../content'
import { openCallback } from './Logo'

const studioLinks = [
  ['About us', '/about-us'],
  ['Work', '/case-studies'],
  ['Technologies', '/technologies'],
  ['Guides', '/guides'],
  ['Careers', '/careers'],
  ['Contact', '/contact'],
]

const socials = [
  {
    name: 'LinkedIn',
    path: (
      <path d="M4.7 3.3a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6zM3.2 8.6h3v12.2h-3V8.6zm5.1 0h2.9v1.7h.1c.4-.8 1.4-1.6 2.9-1.6 3.1 0 3.7 2 3.7 4.7v7.4h-3v-6.6c0-1.6 0-3.6-2.2-3.6s-2.5 1.7-2.5 3.5v6.7h-3V8.6z" />
    ),
  },
  {
    name: 'Instagram',
    path: (
      <path d="M8 3.2h8A4.8 4.8 0 0 1 20.8 8v8a4.8 4.8 0 0 1-4.8 4.8H8A4.8 4.8 0 0 1 3.2 16V8A4.8 4.8 0 0 1 8 3.2zm8 1.6H8A3.2 3.2 0 0 0 4.8 8v8A3.2 3.2 0 0 0 8 19.2h8a3.2 3.2 0 0 0 3.2-3.2V8A3.2 3.2 0 0 0 16 4.8zM12 8.2A3.8 3.8 0 1 1 8.2 12 3.8 3.8 0 0 1 12 8.2zm0 1.6A2.2 2.2 0 1 0 14.2 12 2.2 2.2 0 0 0 12 9.8zM17.4 7.3a.9.9 0 1 1-.9.9.9.9 0 0 1 .9-.9z" />
    ),
  },
  {
    name: 'X',
    path: (
      <path d="M14.7 4h2.4l-5.2 6 6.1 8h-4.8l-3.8-5-4.3 5H2.7l5.6-6.4L2.4 4h4.9l3.4 4.5L14.7 4zm-.8 12.6h1.3L6.2 5.3H4.8l9.1 11.3z" />
    ),
  },
]

export default function Footer() {
  const { services } = useSiteContent()
  const [cookies, setCookies] = useState(() => {
    try {
      return !localStorage.getItem('dz-cookies')
    } catch {
      return false
    }
  })
  const [panel, setPanel] = useState(false)

  const saveCookies = (value) => {
    try {
      localStorage.setItem('dz-cookies', value)
    } catch {
      /* storage can be blocked */
    }
    setCookies(false)
    setPanel(false)
  }

  return (
    <>
      <section className="closer">
        <div className="container">
          <div className="closer-card">
            <video
              className="closer-video"
              src="/work/company-website.mp4"
              autoPlay
              muted
              loop
              playsInline
              aria-hidden="true"
            />
            <div className="closer-shade" aria-hidden="true" />
            <p className="closer-live"><i /> Available now</p>
            <h2>
              Interested in
              <br />
              working <span className="closer-word">together</span>?
            </h2>
            <p className="closer-lead">Tell us what you are planning. Design, the build and marketing stay with the same Craftoweb team.</p>
            <div className="closer-actions">
              <button type="button" className="closer-book" onClick={openCallback}>
                Book a short call
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <p className="closer-note">
                <svg width="54" height="36" viewBox="0 0 54 36" aria-hidden="true">
                  <path d="M46 8c-10 1-22 6-30 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                  <path d="M14 18l2 8 8-3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>We reply<br />within a day</span>
              </p>
            </div>
            <Link className="closer-mail" to="/contact">
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.41a10 10 0 0 0 4.65 1.18h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2zm5.76 13.9c-.24.68-1.4 1.25-1.94 1.33-.5.07-1.12.1-1.81-.11-.41-.13-.94-.31-1.62-.6-2.85-1.23-4.7-4.1-4.84-4.29-.14-.19-1.16-1.54-1.16-2.94s.73-2.08 1-2.37c.24-.27.64-.39 1.02-.39.12 0 .23 0 .33.01.3.01.45.03.65.5.24.58.82 2 .89 2.15.07.14.12.32.02.51-.09.19-.14.31-.28.48-.14.17-.29.37-.42.5-.14.13-.28.28-.12.54.16.26.7 1.15 1.5 1.86 1.03.92 1.9 1.2 2.16 1.34.26.13.42.11.57-.07.16-.19.66-.77.84-1.03.17-.27.35-.22.58-.13.24.08 1.5.71 1.76.84.26.13.43.19.49.3.06.1.06.62-.18 1.3z" />
              </svg>
              WhatsApp
            </Link>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container foot-wrap">
          <div className="foot-start">
            <div className="foot-start-copy">
              <Link className="foot-logo" to="/" aria-label="Craftoweb home">
                <img src="/logo.png" alt="Craftoweb" />
              </Link>
              <h2>This is where it <span className="foot-mark">starts.</span></h2>
              <p>Craftoweb is an IT studio for websites and web apps. We design the screens, build the product, then run SEO and marketing after launch. You get a written estimate before any work starts.</p>
              <Link className="foot-btn" to="/contact">Request an estimate</Link>
            </div>
            <div className="foot-cols">
              <div>
                <p>Studio</p>
                <ul>
                  {studioLinks.map(([label, href]) => (
                    <li key={href}><Link to={href}>{label}</Link></li>
                  ))}
                </ul>
              </div>
              <div>
                <p>Services</p>
                <ul>
                  {services.map((service) => (
                    <li key={service.slug}>
                      <Link to={servicePath(service)}>{service.title}</Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p>Contact</p>
                <ul>
                  <li><a href="mailto:info@craftoweb.com">info@craftoweb.com</a></li>
                  <li><Link to="/contact">Contact page</Link></li>
                  <li>
                    <button type="button" onClick={openCallback}>Book a short call</button>
                  </li>
                </ul>
                <span>Websites, web apps, SEO and marketing. We reply within one business day.</span>
              </div>
            </div>
          </div>
        </div>

        <div className="container foot-legal-row">
          <ul className="foot-legal">
            <li>© {new Date().getFullYear()} Craftoweb</li>
            <li><Link to="/privacy-policy">Privacy Policy</Link></li>
            <li><Link to="/terms-of-service">Terms & Conditions</Link></li>
            <li><Link to="/cancellation-refund-policy">Refunds</Link></li>
            <li>
              <button type="button" onClick={() => setPanel(true)}>Cookie settings</button>
            </li>
          </ul>
          <nav className="foot-social" aria-label="Social">
            {socials.map((item) => (
              <Link key={item.name} to="/contact" aria-label={item.name}>
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">{item.path}</svg>
              </Link>
            ))}
          </nav>
        </div>

        <div className="foot-marquee" aria-hidden="true">
          <div>
            {[0, 1].map((copy) => (
              <p key={copy}>
                {Array.from({ length: 6 }, (_, index) => (
                  <span key={index}>Craftoweb <i>✶</i></span>
                ))}
              </p>
            ))}
          </div>
        </div>
      </footer>

      <button className="to-top" type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
        ↑
      </button>

      {cookies && (
        <div className="cookie-bar">
          <p>We use cookies from Google and Meta to measure our ads and improve the site. You can accept or decline. <Link to="/privacy-policy">Privacy policy</Link></p>
          <div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => saveCookies('essential')}>
              Decline
            </button>
            <button type="button" className="btn-light btn-sm" onClick={() => saveCookies('all')}>
              Accept
            </button>
          </div>
        </div>
      )}

      {panel && (
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="cookie-title">
          <div className="modal-card">
            <h2 id="cookie-title">Cookie settings</h2>
            <p>Essential cookies keep the site working. Optional cookies are for remembering this choice on your device.</p>
            <div className="modal-actions">
              <button type="button" className="btn" onClick={() => saveCookies('all')}>
                Allow all
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => saveCookies('essential')}>
                Essential only
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

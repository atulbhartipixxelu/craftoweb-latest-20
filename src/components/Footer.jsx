import { useState } from 'react'
import { Link } from 'react-router-dom'
import { offices, services, servicePath } from '../data'

export default function Footer() {
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)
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
      <footer className="site-footer">
        <div className="container footer-top">
          <div>
            <p className="footer-brand">craft<span>o</span>web</p>
            <p>Design, development and marketing studio. Websites, full stack products, graphics, SEO and campaigns.</p>
            <form
              className="sub-form"
              onSubmit={(event) => {
                event.preventDefault()
                if (!email.includes('@')) return
                setDone(true)
              }}
            >
              <label htmlFor="tips">Notes on design, build and growth</label>
              {done ? (
                <p className="form-ok">You are on the list. We will only send the occasional tip.</p>
              ) : (
                <div>
                  <input
                    id="tips"
                    type="email"
                    required
                    placeholder="you@company.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                  <button className="btn btn-sm" type="submit">
                    Subscribe
                  </button>
                </div>
              )}
              <small>No spam. Unsubscribe any time.</small>
            </form>
            <p className="rating-line">Web design · Web development · Full stack · Graphics · SEO · Marketing</p>
          </div>
          <div>
            <h2>Services</h2>
            <ul>
              {services.slice(0, 9).map((service) => (
                <li key={service.slug}>
                  <Link to={servicePath(service)}>
                    {service.title}
                    {service.hot && <em>HOT</em>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Technologies</h2>
            <ul>
              <li><Link to="/technologies#frontend">Figma, React & Next.js</Link></li>
              <li><Link to="/technologies#backend">Node.js & Laravel</Link></li>
              <li><Link to="/technologies#platforms">WordPress & Shopify</Link></li>
              <li><Link to="/technologies#growth">SEO, ads & analytics</Link></li>
            </ul>
          </div>
          <div>
            <h2>Company</h2>
            <ul>
              <li><Link to="/about-us">About us</Link></li>
              <li><Link to="/case-studies">Our work</Link></li>
              <li><Link to="/careers">Careers</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
            <h2>Learn</h2>
            <ul>
              <li><Link to="/training">Workshops</Link></li>
              <li><Link to="/guides">Guides</Link></li>
            </ul>
          </div>
        </div>

        <div className="container office-grid">
          {offices.map((office) => (
            <article key={office.region}>
              <h3>
                {office.flag} {office.region}
              </h3>
              {office.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
              <p className="muted">{office.hours}</p>
              {office.map ? (
                <a href={office.map} target="_blank" rel="noreferrer">
                  {office.mapLabel} ↗
                </a>
              ) : (
                <span className="muted">{office.mapLabel}</span>
              )}
            </article>
          ))}
        </div>

        <div className="container footer-note">
          <p>
            Craftoweb designs, builds and markets websites for growing businesses.
          </p>
        </div>
        <div className="container footer-bottom">
          <p>Design · Build · Grow</p>
          <p>© {new Date().getFullYear()} Craftoweb. All rights reserved.</p>
          <nav>
            <Link to="/terms-of-service">Terms of Service</Link>
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/cancellation-refund-policy">Cancellation & Refund Policy</Link>
            <button type="button" onClick={() => setPanel(true)}>
              Cookie settings
            </button>
          </nav>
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

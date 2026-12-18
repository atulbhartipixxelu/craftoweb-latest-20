import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { budgets } from '../data'
import { useTitle } from '../components/Shared'
import { mapEmbedSrc, useSiteContent } from '../content'
import { SocialMarks } from '../components/Footer'

const apiBase = import.meta.env.VITE_API_URL || ''

const facts = [
  {
    title: 'Email',
    text: 'info@craftoweb.com. This is the inbox we read.',
  },
  {
    title: 'Reply',
    text: 'Within one business day of the form or the email.',
  },
  {
    title: 'Studio',
    text: 'Design, websites, web apps, SEO and marketing. No public office.',
  },
]

function MailIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M3 6.5A2.5 2.5 0 0 1 5.5 4h13A2.5 2.5 0 0 1 21 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-11Zm2.2.3 6.4 4.4a.7.7 0 0 0 .8 0l6.4-4.4a.8.8 0 0 0-.9-1.3H6.1a.8.8 0 0 0-.9 1.3Z" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9Zm.8 4.5v4.7l3.2 1.9-.8 1.3-3.8-2.3V7.5Z" />
    </svg>
  )
}

function Arrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

export default function Contact() {
  const { services, contact } = useSiteContent()
  const mapSrc = mapEmbedSrc(contact?.map_embed, true)
  const serviceOptions = services.map((service) => service.title)
  useTitle('Contact Craftoweb')
  const [params] = useSearchParams()
  const career = params.get('topic') === 'career'
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    first: '',
    last: '',
    email: '',
    phone: '',
    services: career ? [] : ['Web Development'],
    budget: 'Not sure yet',
    message: career ? 'I would like to apply.' : '',
    website: '',
  })

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }))

  const toggleService = (item) => {
    setForm((current) => ({
      ...current,
      services: current.services.includes(item)
        ? current.services.filter((name) => name !== item)
        : [...current.services, item],
    }))
  }

  return (
    <div className="pxc">
      <section className="pxc-banner">
        <video className="pxc-video" autoPlay muted loop playsInline poster="/studio/web-design.jpg?v=2">
          <source src="/work/company-website.mp4" type="video/mp4" />
        </video>
        <div className="pxc-shade" />
        <div className="pxc-copy">
          <span>Get in touch</span>
          <h1>Contact us</h1>
          <p>
            Tell us about the website, product or marketing work you need.
            <br />
            We reply within one business day.
          </p>
        </div>
      </section>

      <section className="pxc-sheet">
        <div className="container">
          <div className="pxc-card">
            <aside className="pxc-info">
              <h2>Contact information</h2>
              <p>Send a note. Email is the direct line — there is no public phone number.</p>
              <a className="pxc-line" href="mailto:info@craftoweb.com">
                <MailIcon />
                info@craftoweb.com
              </a>
              <p className="pxc-line">
                <ClockIcon />
                Reply within one business day
              </p>
              <div className="pxc-boxes">
                {facts.map((fact) => (
                  <article key={fact.title}>
                    <span aria-hidden="true" />
                    <div>
                      <h3>{fact.title}</h3>
                      <p>{fact.text}</p>
                    </div>
                  </article>
                ))}
                <SocialMarks className="pxc-social" asList />
              </div>
            </aside>

            <form
              className="pxc-form"
              onSubmit={async (event) => {
                event.preventDefault()
                setError('')
                setBusy(true)
                try {
                  const response = await fetch(`${apiBase}/api/contact`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                    body: JSON.stringify(form),
                  })
                  const data = await response.json().catch(() => ({}))
                  if (!response.ok) throw new Error(data.message || 'Could not send. Please email info@craftoweb.com.')
                  setSent(true)
                } catch (err) {
                  setError(err.message)
                } finally {
                  setBusy(false)
                }
              }}
            >
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="one-time-code"
                aria-hidden="true"
                style={{ position: 'absolute', left: '-9999px' }}
                value={form.website}
                onChange={set('website')}
              />
                            {sent ? (
                <p className="form-ok">
                  Thanks {form.first || 'there'}. We have your note and will reply within one business day.
                </p>
              ) : (
                <>
                  <div className="pxc-pair">
                    <div>
                      <label htmlFor="pxc-first">First name <span>(required)</span></label>
                      <input id="pxc-first" required placeholder="First name" value={form.first} onChange={set('first')} />
                    </div>
                    <div>
                      <label htmlFor="pxc-last">Last name <span>(optional)</span></label>
                      <input id="pxc-last" placeholder="Last name" value={form.last} onChange={set('last')} />
                    </div>
                  </div>
                  <div className="pxc-pair">
                    <div>
                      <label htmlFor="pxc-phone">Phone <span>(optional)</span></label>
                      <input id="pxc-phone" placeholder="Your phone number" value={form.phone} onChange={set('phone')} />
                    </div>
                    <div>
                      <label htmlFor="pxc-email">Email <span>(required)</span></label>
                      <input id="pxc-email" required type="email" placeholder="info@example.com" value={form.email} onChange={set('email')} />
                    </div>
                  </div>
                  <div className="pxc-split">
                    <fieldset>
                      <legend>Service <span>(required)</span></legend>
                      {serviceOptions.map((item) => {
                        const id = `pxc-svc-${item.replace(/\s+/g, '-').toLowerCase()}`
                        return (
                          <div className="pxc-opt" key={item}>
                            <input
                              id={id}
                              type="checkbox"
                              checked={form.services.includes(item)}
                              onChange={() => toggleService(item)}
                            />
                            <label htmlFor={id}>{item}</label>
                          </div>
                        )
                      })}
                    </fieldset>
                    <fieldset>
                      <legend>Budget <span>(required)</span></legend>
                      {budgets.map((item) => {
                        const id = `pxc-bud-${item.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`
                        return (
                          <div className="pxc-opt" key={item}>
                            <input
                              id={id}
                              type="radio"
                              name="budget"
                              checked={form.budget === item}
                              onChange={() => setForm((current) => ({ ...current, budget: item }))}
                            />
                            <label htmlFor={id}>{item}</label>
                          </div>
                        )
                      })}
                    </fieldset>
                  </div>
                  <div className="pxc-note">
                    <label htmlFor="pxc-message">Message <span>(required)</span></label>
                    <textarea id="pxc-message" required placeholder="Type here.." rows={5} value={form.message} onChange={set('message')} />
                  </div>
                  {error && <p role="alert" style={{ color: '#b42318' }}>{error}</p>}
                  <div className="pxc-submit">
                    <button type="submit" disabled={busy}>{busy ? 'Sending...' : 'Submit'} <Arrow /></button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      </section>

      <section className="pxc-office">
        <div className="container">
          <span className="pxc-kicker">Write to us</span>
          <h2>How a project starts</h2>
          <div className="pxc-map">
            <iframe
              title="Map"
              src={mapSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <aside className="pxc-here">
              <h3>Getting a reply</h3>
              <ul>
                <li>Email info@craftoweb.com. That is the address we read.</li>
                <li>We reply within one business day, with a scope and a price.</li>
              </ul>
              <div className="pxc-next">
                <h4>What happens next</h4>
                <ul>
                  <li>A written estimate before anything is built</li>
                  <li>Design is shown before development starts</li>
                </ul>
              </div>
              <a href="mailto:info@craftoweb.com">Email the studio <Arrow /></a>
            </aside>
          </div>
        </div>
      </section>
    </div>
  )
}

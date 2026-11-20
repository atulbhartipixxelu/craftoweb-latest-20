import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { budgets, contactFaqs, offices, services } from '../data'
import { CtaBand, FaqList, PageHero, useTitle } from '../components/Shared'

export default function Contact() {
  useTitle('Contact Craftoweb')
  const [params] = useSearchParams()
  const [budget, setBudget] = useState('Not sure yet')
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    service: params.get('topic') === 'career' ? 'Careers' : 'Website Development',
    message: params.get('topic') === 'career' ? 'I would like to apply.' : '',
  })

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }))

  return (
    <>
      <PageHero
        kicker="Contact"
        title="Contact Craftoweb"
        text="Tell us if you need design, a website, a full stack build, SEO or marketing. We reply within one business day."
      />
      <section className="section">
        <div className="container contact-grid">
          <form
            className="contact-form"
            onSubmit={(event) => {
              event.preventDefault()
              setSent(true)
            }}
          >
            <h2>Tell us about your project.</h2>
            <p>Fill in what you know; we'll help with the rest.</p>
            {sent ? (
              <p className="form-ok">Thanks {form.name.split(' ')[0] || 'there'}. We have your note and will reply within one business day.</p>
            ) : (
              <>
                <label>
                  Name
                  <input required value={form.name} onChange={set('name')} />
                </label>
                <div className="form-row">
                  <label>
                    Email
                    <input required type="email" value={form.email} onChange={set('email')} />
                  </label>
                  <label>
                    Phone
                    <input value={form.phone} onChange={set('phone')} />
                  </label>
                </div>
                <label>
                  Company
                  <input value={form.company} onChange={set('company')} />
                </label>
                <label>
                  What do you need?
                  <select value={form.service} onChange={set('service')}>
                    {services.map((service) => (
                      <option key={service.slug}>{service.title}</option>
                    ))}
                    <option>Careers</option>
                    <option>Something else</option>
                  </select>
                </label>
                <fieldset>
                  <legend>Budget</legend>
                  <div className="budget">
                    {budgets.map((item) => (
                      <button key={item} type="button" className={budget === item ? 'on' : ''} onClick={() => setBudget(item)}>
                        {item}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <label>
                  Project notes
                  <textarea required rows={5} value={form.message} onChange={set('message')} />
                </label>
                <button className="btn" type="submit">
                  Send message
                </button>
              </>
            )}
          </form>
          <aside className="contact-aside">
            <a href="mailto:info@craftoweb.com"><small>Email</small><strong>info@craftoweb.com</strong></a>
            {offices.map((office) => (
              <div key={office.region}>
                <small>{office.region}</small>
                <p>{office.lines[0]}</p>
                {office.map && (
                  <a href={office.map} target="_blank" rel="noreferrer">
                    Open in Google Maps ↗
                  </a>
                )}
              </div>
            ))}
          </aside>
        </div>
      </section>
      <FaqList items={contactFaqs} title={<>Learn more from our <em>FAQs.</em></>} intro="Practical answers before the call." />
      <CtaBand />
    </>
  )
}

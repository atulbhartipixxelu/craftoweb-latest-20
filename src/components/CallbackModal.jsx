import { useEffect, useState } from 'react'
import { openCallback } from './Logo'

export default function CallbackModal() {
  const [open, setOpen] = useState(false)
  const [channel, setChannel] = useState('WhatsApp')
  const [sent, setSent] = useState(false)

  useEffect(() => {
    const show = () => {
      setSent(false)
      setOpen(true)
    }
    window.addEventListener('dz-callback', show)
    return () => window.removeEventListener('dz-callback', show)
  }, [])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="callback-title">
      <form
        className="callback"
        onSubmit={(event) => {
          event.preventDefault()
          setSent(true)
        }}
      >
        <button className="callback-x" type="button" aria-label="Close" onClick={() => setOpen(false)}>
          ×
        </button>
        <div className="callback-brand">craftoweb</div>
        <h2 id="callback-title">Want us to call you back?</h2>
        <p>Leave your details and we'll reach out the way you prefer.</p>
        {sent ? (
          <p className="form-ok">Request received. We will reach out on {channel} within one business day.</p>
        ) : (
          <>
            <p className="callback-label">Contact me on</p>
            <div className="channel">
              {['WhatsApp', 'Phone call', 'Email'].map((item) => (
                <button key={item} type="button" className={channel === item ? 'on' : ''} onClick={() => setChannel(item)}>
                  {item}
                </button>
              ))}
            </div>
            <label>
              Name
              <input required placeholder="Your full name" />
            </label>
            <label>
              Phone / WhatsApp
              <input required placeholder="+1 555 123 4567" />
            </label>
            <label>
              Email
              <input required type="email" placeholder="you@company.com" />
            </label>
            <button className="btn callback-go" type="submit">
              Request a call back →
            </button>
            <p className="or">or</p>
            <a className="wa-btn" href="mailto:info@craftoweb.com">
              Email the studio
            </a>
          </>
        )}
      </form>
    </div>
  )
}

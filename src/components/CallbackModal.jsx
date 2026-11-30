import { useEffect, useState } from 'react'

const channels = ['WhatsApp', 'Phone call', 'Email']

export default function CallbackModal() {
  const [open, setOpen] = useState(false)
  const [channel, setChannel] = useState('WhatsApp')
  const [sent, setSent] = useState(false)
  const needsPhone = channel !== 'Email'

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
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!open) return null

  return (
    <div
      className="modal"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) setOpen(false)
      }}
    >
      <form
        className="callback"
        role="dialog"
        aria-modal="true"
        aria-labelledby="callback-title"
        onSubmit={(event) => {
          event.preventDefault()
          setSent(true)
        }}
      >
        <figure className="callback-photo">
          <img src="/studio/web-development.jpg?v=2" alt="" />
        </figure>
        <div className="callback-main">
          <button className="callback-x" type="button" aria-label="Close" onClick={() => setOpen(false)}>×</button>
          <span className="callback-logo"><img src="/logo.png" alt="Craftoweb" /></span>
          <h2 id="callback-title">Where should we reply?</h2>
          <p className="callback-note">Leave your details. We reply within one business day.</p>
          {sent ? (
            <p className="form-ok">Request received. We will reach out on {channel} within one business day.</p>
          ) : (
            <>
              <div className="callback-points" role="group" aria-label="How should we contact you">
                {channels.map((item) => (
                  <button key={item} type="button" className={channel === item ? 'on' : ''} aria-pressed={channel === item} onClick={() => setChannel(item)}>
                    <span aria-hidden="true">{channel === item ? '✓' : ''}</span>
                    {item}
                  </button>
                ))}
              </div>
              <div className="callback-fields">
                <label>
                  Name
                  <input name="name" required autoComplete="name" placeholder="Your name" />
                </label>
                {needsPhone ? (
                  <label>
                    {channel === 'WhatsApp' ? 'WhatsApp number' : 'Phone'}
                    <input name="phone" required autoComplete="tel" inputMode="tel" placeholder="Your phone number" />
                  </label>
                ) : (
                  <label>
                    Email
                    <input name="email" type="email" required autoComplete="email" placeholder="you@email.com" />
                  </label>
                )}
              </div>
              <button className="btn callback-go" type="submit">Request a reply</button>
              <a className="wa-btn" href="mailto:info@craftoweb.com">or write to info@craftoweb.com</a>
            </>
          )}
        </div>
      </form>
    </div>
  )
}

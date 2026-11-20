import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

const replies = [
  { test: /seo|search|rank/i, text: 'SEO covers structure, speed and the pages you want found. It can start with the build or continue monthly after launch.' },
  { test: /design|logo|brand|graphic/i, text: 'Web design and graphic design come before code: layouts, colour and the brand pieces you approve.' },
  { test: /full|stack|app|dashboard/i, text: 'A full stack build includes the interface, the API and the database. We scope it on a call first.' },
  { test: /market|ads|social/i, text: 'Digital marketing runs alongside the site: content, campaigns and a report you can actually read.' },
  { test: /price|cost|quote|budget/i, text: 'Price depends on the scope. Send a short note on the contact page and we reply within one business day.' },
  { test: /web|site/i, text: 'A business website is designed first, then built. A standard site is often ready in 2–4 weeks once the content is in.' },
]

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Craftoweb here. Ask about a website, a full stack build, design, SEO or marketing.' },
  ])

  const placeholder = useMemo(() => 'Type a message…', [])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const send = (value) => {
    const next = value.trim()
    if (!next) return
    const match = replies.find((item) => item.test.test(next))
    const answer = match
      ? match.text
      : 'Tell us a little more on the contact page and a person will reply within one business day. You can also book a discovery call.'
    setMessages((current) => [...current, { from: 'you', text: next }, { from: 'bot', text: answer }])
    setText('')
  }

  return (
    <div className={`marko ${open ? 'is-open' : ''}`}>
      {open && (
        <div className="marko-panel" role="dialog" aria-label="Craftoweb chat">
          <header>
            <div>
              <strong>Craftoweb</strong>
              <span>Studio chat · online</span>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat">
              ×
            </button>
          </header>
          <div className="marko-log">
            {messages.map((message, index) => (
              <p key={index} className={message.from}>
                {message.text}
              </p>
            ))}
            <Link to="/contact">Book a Discovery Call →</Link>
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              send(text)
            }}
          >
            <input
              value={text}
              placeholder={placeholder}
              onChange={(event) => setText(event.target.value)}
              aria-label="Message"
            />
            <button type="submit" aria-label="Send">
              ➤
            </button>
          </form>
        </div>
      )}
      <button className="marko-launcher" type="button" onClick={() => setOpen((value) => !value)}>
        <span className="marko-face">✦</span>
        <span>
          <strong>Craftoweb</strong>
          <small>Ask about a project</small>
        </span>
      </button>
    </div>
  )
}

import { useCallback, useEffect, useRef, useState } from 'react'

const apiBase = import.meta.env.VITE_API_URL || ''

// ⚠️ SIRF YAHI function apne dashboard ke login/token ke hisaab se badlo.
// Dashboard.jsx me dekho baaki requests token kaise bhejti hain (search: "Authorization").
async function api(path, options = {}) {
  const token = localStorage.getItem('token') // <- apni key ka naam daalo
  const res = await fetch(`${apiBase}/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || 'Something went wrong')
  return data
}

function timeAgo(iso) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} hr ago`
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?'

function BellIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10.3 21a1.9 1.9 0 0 0 3.4 0" />
    </svg>
  )
}

function EnquiryModal({ item, onClose, onReplied }) {
  const [subject, setSubject] = useState('Re: Your enquiry | Craftoweb')
  const [message, setMessage] = useState(`Hi ${item.first || 'there'},\n\n\n\nRegards,\nCraftoweb Team`)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const send = async (e) => {
    e.preventDefault()
    setError('')
    setSending(true)
    try {
      const data = await api(`/admin/enquiries/${item.id}/reply`, {
        method: 'POST',
        body: JSON.stringify({ subject, message }),
      })
      onReplied(data)
      setDone(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  const rows = [
    ['Email', <a key="e" href={`mailto:${item.email}`}>{item.email}</a>],
    item.phone && ['Phone', <a key="p" href={`tel:${item.phone}`}>{item.phone}</a>],
    item.services.length > 0 && ['Services', item.services.join(', ')],
    item.budget && ['Budget', item.budget],
    ['Received', new Date(item.created_at).toLocaleString('en-IN')],
  ].filter(Boolean)

  return (
    <div className="nb-overlay" onMouseDown={onClose}>
      <div className="nb-modal" role="dialog" aria-modal="true" onMouseDown={(e) => e.stopPropagation()}>
        <div className="nb-mhead">
          <div className="nb-av">{initials(item.name)}</div>
          <div>
            <h3>{item.name}</h3>
            {item.replied && <span className="nb-tag">Replied</span>}
          </div>
          <button type="button" className="nb-x" onClick={onClose} aria-label="Close">×</button>
        </div>

        <dl className="nb-info">
          {rows.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>

        <div className="nb-msgbox">
          <span>Message</span>
          <p>{item.message}</p>
        </div>

        {done ? (
          <p className="nb-ok">Reply sent to {item.email}.</p>
        ) : (
          <form className="nb-reply" onSubmit={send}>
            <h4>Reply</h4>
            <input value={subject} onChange={(e) => setSubject(e.target.value)} required placeholder="Subject" />
            <textarea rows={6} value={message} onChange={(e) => setMessage(e.target.value)} required />
            {error && <p className="nb-err" role="alert">{error}</p>}
            <button type="submit" disabled={sending}>{sending ? 'Sending...' : 'Send reply'}</button>
          </form>
        )}
      </div>
    </div>
  )
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState([])
  const [unread, setUnread] = useState(0)
  const [active, setActive] = useState(null)
  const wrap = useRef(null)

  const load = useCallback(async () => {
    try {
      const data = await api('/admin/enquiries')
      setItems(data.items)
      setUnread(data.unread)
    } catch {
      /* chup rahe, agle poll me phir try hoga */
    }
  }, [])

  useEffect(() => {
    load()
    const id = setInterval(load, 60000) // har 1 minute me nayi mails check
    return () => clearInterval(id)
  }, [load])

  useEffect(() => {
    if (!open) return
    const onDown = (e) => wrap.current && !wrap.current.contains(e.target) && setOpen(false)
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  const replaceItem = (item) => setItems((list) => list.map((x) => (x.id === item.id ? item : x)))

  const openItem = async (item) => {
    setActive(item)
    setOpen(false)
    if (!item.read) {
      try {
        const data = await api(`/admin/enquiries/${item.id}/read`, { method: 'POST' })
        setUnread(data.unread)
        replaceItem(data.item)
        setActive(data.item)
      } catch {
        /* read mark na ho paye to bhi popup khula rahe */
      }
    }
  }

  const onReplied = (data) => {
    setUnread(data.unread)
    replaceItem(data.item)
    setActive(data.item)
  }

  return (
    <>
      <div className="nb-wrap" ref={wrap}>
        <button type="button" className="nb-btn" onClick={() => { setOpen((o) => !o); load() }}
          aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}>
          <BellIcon />
          {unread > 0 && <span className="nb-badge">{unread > 9 ? '9+' : unread}</span>}
        </button>

        {open && (
          <div className="nb-panel">
            <div className="nb-head">Enquiries <span>{unread} unread</span></div>
            <div className="nb-list">
              {items.length === 0 && <p className="nb-empty">No enquiries yet.</p>}
              {items.map((item) => (
                <button type="button" key={item.id} onClick={() => openItem(item)}
                  className={`nb-item ${item.read ? 'is-read' : 'is-unread'}`}>
                  <div className="nb-av">{initials(item.name)}</div>
                  <div className="nb-body">
                    <div className="nb-row">
                      <span className="nb-name">{item.name}</span>
                      <span className="nb-time">{timeAgo(item.created_at)}</span>
                    </div>
                    <p className="nb-msg">{item.message}</p>
                  </div>
                  {!item.read && <i className="nb-dot" aria-hidden="true" />}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {active && (
        <EnquiryModal key={active.id} item={active} onClose={() => setActive(null)} onReplied={onReplied} />
      )}
    </>
  )
}
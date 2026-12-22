import { useEffect, useState } from 'react'

const apiBase = import.meta.env.VITE_API_URL || ''

// Bell aur Contact Mail list dono yahi helper use karte hain
export async function api(path, options = {}) {
  const token = localStorage.getItem('craftoweb-token')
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

export function timeAgo(iso) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} hr ago`
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?'

// Bell aur list ek dusre ko sync rakhne ke liye
export const notifyEnquiriesChanged = () => window.dispatchEvent(new Event('enquiries:changed'))

export default function EnquiryModal({ item, onClose, onReplied }) {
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
import { useCallback, useEffect, useRef, useState } from 'react'
import EnquiryModal, { api, initials, notifyEnquiriesChanged, timeAgo } from './EnquiryModal'

function BellIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10.3 21a1.9 1.9 0 0 0 3.4 0" />
    </svg>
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

  // Contact Mail list me kuch badle to bell turant update ho
  useEffect(() => {
    window.addEventListener('enquiries:changed', load)
    return () => window.removeEventListener('enquiries:changed', load)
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
        notifyEnquiriesChanged()
      } catch {
        /* read mark na ho paye to bhi popup khula rahe */
      }
    }
  }

  const onReplied = (data) => {
    setUnread(data.unread)
    replaceItem(data.item)
    setActive(data.item)
    notifyEnquiriesChanged()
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
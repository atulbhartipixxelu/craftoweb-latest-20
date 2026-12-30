import { useCallback, useEffect, useMemo, useState } from 'react'
import EnquiryModal, { api, notifyEnquiriesChanged } from './EnquiryModal'

const PER_PAGE = 20
const starKey = 'craftoweb-starred'
const filters = [
  ['all', 'All mail'],
  ['unread', 'Unread'],
  ['read', 'Read'],
  ['starred', 'Starred'],
]

// Aaj ki mail par time (2:56 PM), purani par date (Dec 18)
function stamp(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const now = new Date()
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  }
  const opts = d.getFullYear() === now.getFullYear()
    ? { month: 'short', day: 'numeric' }
    : { month: 'short', day: 'numeric', year: 'numeric' }
  return d.toLocaleDateString('en-US', opts)
}

const css = `
.cm-top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px}
.cm-top h2{margin:0;font-size:24px;color:var(--theme-ink)}
.cm-top p{margin:4px 0 0;font-size:13px;color:#6b7590}
.cm-search{padding:10px 16px;border:1px solid var(--theme-border);border-radius:999px;font-size:14px;min-width:240px;background:#fff}
.cm-card{background:#fff;border:1px solid var(--theme-border);border-radius:14px;overflow:hidden}
.cm-bar{display:flex;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid #eef0f6;flex-wrap:wrap}
.cm-bar input[type=checkbox]{width:18px;height:18px;accent-color:var(--theme-violet);cursor:pointer;margin:0}
.cm-pills{display:flex;gap:8px;flex-wrap:wrap}
.cm-pill{padding:5px 14px;border:1px solid var(--theme-border);border-radius:999px;background:#fff;font:inherit;font-size:13px;color:var(--theme-ink);cursor:pointer}
.cm-pill.on{background:var(--theme-ink);border-color:var(--theme-ink);color:#fff;font-weight:700}
.cm-bulk{padding:5px 14px;border:0;border-radius:999px;font:inherit;font-size:13px;font-weight:700;color:var(--theme-ink);cursor:pointer;background:linear-gradient(90deg,var(--theme-lavender),var(--theme-violet))}
.cm-del{padding:5px 14px;border:1px solid #f4c7c3;border-radius:999px;font:inherit;font-size:13px;font-weight:700;color:#b42318;background:#fef3f2;cursor:pointer}
.cm-del:hover{background:#fde4e1}
.cm-pager{margin-left:auto;display:flex;align-items:center;gap:8px;font-size:13px;color:var(--theme-secondary)}
.cm-ic{width:32px;height:32px;border:0;border-radius:8px;background:none;font-size:16px;color:var(--theme-secondary);cursor:pointer}
.cm-ic:hover:not(:disabled){background:var(--theme-paper)}
.cm-ic:disabled{opacity:.35;cursor:default}
.cm-row{display:grid;grid-template-columns:24px 24px 200px minmax(0,1fr) auto;gap:14px;align-items:center;padding:14px 16px;border-bottom:1px solid #eef0f6;cursor:pointer;color:var(--theme-ink);font-size:14px}
.cm-row:last-child{border-bottom:0}
.cm-row:hover{background:var(--theme-paper)}
.cm-row.unread{background:var(--theme-paper)}
.cm-row.unread .cm-from,.cm-row.unread .cm-sub{font-weight:700}
.cm-row input[type=checkbox]{width:18px;height:18px;accent-color:var(--theme-violet);cursor:pointer;margin:0}
.cm-star{border:0;background:none;padding:0;font-size:18px;line-height:1;color:#8a93ab;cursor:pointer}
.cm-star.on{color:var(--theme-violet)}
.cm-from{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cm-subject{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.cm-prev{color:#6b7590}
.cm-tag{display:inline-block;margin-left:8px;padding:1px 8px;border-radius:999px;font-size:11px;font-weight:700;background:#e3f6ea;color:#1c7a43;vertical-align:1px}
.cm-date{font-size:13px;color:#6b7590;white-space:nowrap}
.cm-row.unread .cm-date{color:var(--theme-ink);font-weight:700}
.cm-empty{padding:48px 16px;text-align:center;color:#8a93ab}
.cm-err{padding:14px;border-radius:10px;background:#fef3f2;color:#b42318;margin-bottom:12px;font-size:14px}
@media (max-width:760px){
  .cm-row{grid-template-columns:24px 24px minmax(0,1fr) auto}
  .cm-subject{grid-column:3 / -1}
  .cm-search{min-width:0;width:100%}
}
`

export default function ContactMailList() {
  const [items, setItems] = useState([])
  const [unread, setUnread] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [newestFirst, setNewestFirst] = useState(true)
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState([])
  const [active, setActive] = useState(null)
  const [starred, setStarred] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(starKey)) || []
    } catch {
      return []
    }
  })

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    setError('')
    try {
      const data = await api('/admin/enquiries?limit=200')
      setItems(data.items || [])
      setUnread(data.unread || 0)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  // Bell se kuch badle to list chupke se refresh ho
  useEffect(() => {
    const refresh = () => load(true)
    window.addEventListener('enquiries:changed', refresh)
    return () => window.removeEventListener('enquiries:changed', refresh)
  }, [load])

  useEffect(() => {
    setPage(1)
    setSelected([])
  }, [filter, query, newestFirst])

  const toggleStar = (id) => {
    const next = starred.includes(id) ? starred.filter((x) => x !== id) : [...starred, id]
    setStarred(next)
    try {
      localStorage.setItem(starKey, JSON.stringify(next))
    } catch {
      /* browser storage band ho to bhi chalta rahe */
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = items.filter((item) => {
      if (filter === 'unread' && item.read) return false
      if (filter === 'read' && !item.read) return false
      if (filter === 'starred' && !starred.includes(item.id)) return false
      if (!q) return true
      return [item.name, item.email, item.phone, item.budget, item.message, (item.services || []).join(' ')]
        .join(' ')
        .toLowerCase()
        .includes(q)
    })
    return [...list].sort((a, b) => {
      const diff = new Date(a.created_at) - new Date(b.created_at)
      return newestFirst ? -diff : diff
    })
  }, [items, filter, query, starred, newestFirst])

  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const current = Math.min(page, pages)
  const rows = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE)
  const allChecked = rows.length > 0 && rows.every((item) => selected.includes(item.id))

  const toggleAll = () => setSelected(allChecked ? [] : rows.map((item) => item.id))
  const toggleOne = (id) =>
    setSelected((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]))

  const replaceItem = (item) => setItems((list) => list.map((x) => (x.id === item.id ? item : x)))

  const openItem = async (item) => {
    setActive(item)
    if (item.read) return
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

  const onReplied = (data) => {
    setUnread(data.unread)
    replaceItem(data.item)
    setActive(data.item)
    notifyEnquiriesChanged()
  }

  const markSelectedRead = async () => {
    const targets = items.filter((item) => selected.includes(item.id) && !item.read)
    for (const item of targets) {
      try {
        const data = await api(`/admin/enquiries/${item.id}/read`, { method: 'POST' })
        setUnread(data.unread)
        replaceItem(data.item)
      } catch {
        /* ek fail ho to baaki chalte rahein */
      }
    }
    setSelected([])
    notifyEnquiriesChanged()
  }

  const deleteSelected = async () => {
    const count = selected.length
    const label = count === 1 ? 'enquiry' : 'enquiries'
    if (!window.confirm(`Delete ${count} ${label}? This cannot be undone.`)) return
    try {
      const data = await api('/admin/enquiries/delete', {
        method: 'POST',
        body: JSON.stringify({ ids: selected }),
      })
      setItems((list) => list.filter((item) => !selected.includes(item.id)))
      setUnread(data.unread)
      setSelected([])
      notifyEnquiriesChanged()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div style={{ maxWidth: 1000 }}>
      <style>{css}</style>

      <div className="cm-top">
        <div>
          <h2>Contact Mail</h2>
          <p>{items.length} enquiries, {unread} unread</p>
        </div>
        <input
          className="cm-search"
          placeholder="Search name, email, message..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      {error && <div className="cm-err">{error}</div>}

      <div className="cm-card">
        <div className="cm-bar">
          <input type="checkbox" checked={allChecked} onChange={toggleAll} aria-label="Select all" />
          <div className="cm-pills">
            {filters.map(([id, label]) => (
              <button key={id} type="button" className={`cm-pill ${filter === id ? 'on' : ''}`} onClick={() => setFilter(id)}>
                {label}
              </button>
            ))}
          </div>
          {selected.length > 0 && (
            <>
              <button type="button" className="cm-bulk" onClick={markSelectedRead}>
                Mark {selected.length} as read
              </button>
              <button type="button" className="cm-del" onClick={deleteSelected}>
                Delete {selected.length}
              </button>
            </>
          )}
          <div className="cm-pager">
            <button type="button" className="cm-ic" onClick={() => setNewestFirst((v) => !v)} title={newestFirst ? 'Newest first' : 'Oldest first'} aria-label="Sort">
              {newestFirst ? '↓' : '↑'}
            </button>
            <button type="button" className="cm-ic" onClick={() => setPage(current - 1)} disabled={current <= 1} aria-label="Previous page">‹</button>
            <span>{current}/{pages}</span>
            <button type="button" className="cm-ic" onClick={() => setPage(current + 1)} disabled={current >= pages} aria-label="Next page">›</button>
          </div>
        </div>

        {loading && <div className="cm-empty">Loading...</div>}
        {!loading && !error && rows.length === 0 && (
          <div className="cm-empty">
            {query || filter !== 'all' ? 'No enquiry matches this view.' : 'No enquiries yet.'}
          </div>
        )}

        {rows.map((item) => (
          <div
            key={item.id}
            className={`cm-row ${item.read ? '' : 'unread'}`}
            role="button"
            tabIndex={0}
            onClick={() => openItem(item)}
            onKeyDown={(event) => event.key === 'Enter' && openItem(item)}
          >
            <input
              type="checkbox"
              checked={selected.includes(item.id)}
              onChange={() => toggleOne(item.id)}
              onClick={(event) => event.stopPropagation()}
              aria-label={`Select ${item.name}`}
            />
            <button
              type="button"
              className={`cm-star ${starred.includes(item.id) ? 'on' : ''}`}
              onClick={(event) => {
                event.stopPropagation()
                toggleStar(item.id)
              }}
              aria-label="Star"
            >
              {starred.includes(item.id) ? '★' : '☆'}
            </button>
            <span className="cm-from">{item.name || 'Unknown'}</span>
            <span className="cm-subject">
              <span className="cm-sub">{(item.services || []).join(', ') || 'Website enquiry'}</span>
              <span className="cm-prev"> – {item.message}</span>
              {item.replied && <span className="cm-tag">Replied</span>}
            </span>
            <span className="cm-date">{stamp(item.created_at)}</span>
          </div>
        ))}
      </div>

      {active && (
        <EnquiryModal key={active.id} item={active} onClose={() => setActive(null)} onReplied={onReplied} />
      )}
    </div>
  )
}
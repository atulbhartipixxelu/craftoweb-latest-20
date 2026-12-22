import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { workShots } from '../../components/Shared'
import { portfolioTypes } from '../../data'
import { socialNetworks } from '../../socials'
import { canEdit, canView, roleById, roleOptions } from '../../roles'
import { mapEmbedSrc, useSiteContent } from '../../content'
import NotificationBell from '../../components/NotificationBell'
import ContactMailList from '../../components/ContactMailList'

const tokenKey = 'craftoweb-token'
const apiBase = import.meta.env.VITE_API_URL || ''

function authHeader() {
  const token = localStorage.getItem(tokenKey)
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function api(path, options = {}) {
  const response = await fetch(`${apiBase}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeader(),
      ...(options.headers || {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || data.message || 'Request failed')
  return data
}

function PasswordField({ value, onChange, autoComplete, required }) {
  const [shown, setShown] = useState(false)
  return (
    <span className="pass-field">
      <input
        type={shown ? 'text' : 'password'}
        value={value}
        autoComplete={autoComplete}
        required={required}
        onChange={onChange}
      />
      <button
        type="button"
        className="pass-eye"
        aria-label={shown ? 'Hide password' : 'Show password'}
        aria-pressed={shown}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => setShown((open) => !open)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {shown ? (
            <>
              <path d="M3 3l18 18" />
              <path d="M10.5 6.2A10.4 10.4 0 0 1 12 6c5.2 0 8.8 4.2 10 6a16 16 0 0 1-2.7 3.1M6.1 8.1C4.2 9.5 2.8 11.1 2 12c1.2 1.8 4.8 6 10 6 1.4 0 2.7-.3 3.9-.8" />
              <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
            </>
          ) : (
            <>
              <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z" />
              <circle cx="12" cy="12" r="2.6" />
            </>
          )}
        </svg>
      </button>
    </span>
  )
}

export function DashLogin() {
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const resetToken = params.get('token') || ''
  const [mode, setMode] = useState(resetToken ? 'reset' : 'signin')
  const [email, setEmail] = useState(() => localStorage.getItem('craftoweb-email') || '')
  const [password, setPassword] = useState('')
  const [nextPassword, setNextPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [remember, setRemember] = useState(() => Boolean(localStorage.getItem('craftoweb-email')))
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(() => location.state?.notice || '')
  const { projects } = useSiteContent()
  const latest = projects.some((item) => item.id)
    ? [...projects].sort((a, b) => Number(b.id) - Number(a.id))[0]
    : projects[projects.length - 1]
  const shot = latest?.image || workShots[latest?.type] || ''
  const titles = {
    signin: 'Sign in',
    forgot: 'Forgot password',
    sent: 'Check your email',
    reset: 'New password',
  }
  const notes = {
    signin: 'Blog posts, services, testimonials and portfolio.',
    forgot: 'Enter the email on your account. We will send a reset link.',
    sent: 'If that email is on the team, a reset link is on its way. It expires in 60 minutes.',
    reset: 'Choose a new password for this account.',
  }

  const showSignIn = () => {
    setMode('signin')
    setError('')
    navigate('/dashboard/login', { replace: true })
  }

  useEffect(() => {
    if (location.state?.notice) {
      setNotice(location.state.notice)
      setMode('signin')
    }
  }, [location.state])

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    if (mode === 'forgot') {
      try {
        await api('/api/auth/forgot', { method: 'POST', body: { email } })
        setMode('sent')
      } catch (err) {
        setError(err.message)
      }
      return
    }
    if (mode === 'reset') {
      try {
        await api('/api/auth/reset', { method: 'POST', body: { token: resetToken, password: nextPassword, confirm } })
        setPassword('')
        setNextPassword('')
        setConfirm('')
        navigate('/dashboard/login', { replace: true, state: { notice: 'Password updated. Sign in with the new one.' } })
      } catch (err) {
        setError(err.message)
      }
      return
    }
    if (remember) localStorage.setItem('craftoweb-email', email)
    else localStorage.removeItem('craftoweb-email')
    try {
      const data = await api('/api/auth/login', { method: 'POST', body: { email, password } })
      localStorage.setItem(tokenKey, data.token)
      localStorage.setItem('craftoweb-user', JSON.stringify(data.user))
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <main className={shot ? 'dash-login has-shot' : 'dash-login'}>
      {shot && (
        <figure className="gate-shot">
          <img src={shot} alt="" />
          {latest?.title && (
            <figcaption>
              <span>Latest project</span>
              <strong>{latest.title}</strong>
            </figcaption>
          )}
        </figure>
      )}
      <section className="gate-pane">
      <form onSubmit={submit}>
        <Link to="/" className="gate-logo" aria-label="Craftoweb home">
          <span className="gate-mark"><img src="/logo.png" alt="" /></span>
        </Link>
        <h1>{titles[mode]}</h1>
        <p className="gate-note">{notes[mode]}</p>
        {mode !== 'reset' && mode !== 'sent' && (
          <label>
            Email
            <input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
        )}
        {mode === 'signin' && (
          <label>
            Password
            <PasswordField autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
        )}
        {mode === 'reset' && (
          <>
            <label>
              New password
              <PasswordField autoComplete="new-password" required value={nextPassword} onChange={(event) => setNextPassword(event.target.value)} />
            </label>
            <label>
              Confirm new password
              <PasswordField autoComplete="new-password" required value={confirm} onChange={(event) => setConfirm(event.target.value)} />
            </label>
          </>
        )}
        {mode === 'signin' && (
          <div className="gate-row">
            <label className="gate-check">
              <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
              Remember me
            </label>
            <button type="button" className="gate-link" onClick={() => { setMode('forgot'); setError(''); setNotice('') }}>Forgot password?</button>
          </div>
        )}
        {error && <p className="dash-error">{error}</p>}
        {notice && <p className="dash-ok">{notice}</p>}
        {mode !== 'sent' && <button type="submit">{mode === 'forgot' ? 'Send reset link' : mode === 'reset' ? 'Update password' : 'Sign in'}</button>}
        {mode === 'signin' ? <Link to="/">Back to the website</Link> : <button type="button" className="gate-link" onClick={showSignIn}>Back to sign in</button>}
      </form>
      </section>
    </main>
  )
}

function Icon({ name }) {
  const paths = {
    overview: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    posts: 'M6 3.5h8.5L19 8v12.5H6zM14.5 3.5V8H19M8.5 12h7M8.5 15.5h5',
    services: 'M5 7.5h14M5 12h14M5 16.5h9',
    testimonials: 'M5 6.5h10a3 3 0 0 1 3 3V16H8l-3 3z',
    portfolio: 'M4 6.5h16v12H4zM4 10.5h16M8 6.5V4.5h8v2',
    users: 'M12 12a3.2 3.2 0 1 0-3.2-3.2A3.2 3.2 0 0 0 12 12zM5.5 19.2a6.5 6.5 0 0 1 13 0',
    seo: 'M11 18.5a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15zM16.8 16.8 21 21',
    contact: 'M12 21s-6.2-5.2-6.2-10a6.2 6.2 0 0 1 12.4 0C18.2 15.8 12 21 12 21zM12 11.4a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4z',
    social: 'M8.2 14.4 13.6 17M8.2 9.6 13.6 7M8.6 12a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 0 1 4.8 0zM20.2 6.6a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 0 1 4.8 0zM20.2 17.4a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 0 1 4.8 0z',
    site: 'M5 12h14M13 6l6 6-6 6',
    mail: 'M4 6.5h16v11H4zM4 7l8 6 8-6',
    out: 'M10 6H6.5v12H10M10 12h8M15 9l3 3-3 3',
    bell: 'M6 16.2V11a6 6 0 0 1 12 0v5.2l1.4 1.6H4.6zM10 19.2a2 2 0 0 0 4 0',
    chevron: 'M7 10l5 5 5-5',
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}

function ListingField({ label, hint, items, onChange, placeholder }) {
  const [line, setLine] = useState('')
  const list = Array.isArray(items) ? items : []
  const add = () => {
    const text = line.trim()
    if (!text) return
    onChange([...list, text])
    setLine('')
  }
  return (
    <div className="dash-lines">
      <span>{label}</span>
      {hint && <p>{hint}</p>}
      {list.length > 0 && (
        <ul>
          {list.map((item, index) => (
            <li key={`${item}-${index}`}>
              <b>{index + 1}</b>
              <strong>{item}</strong>
              <button type="button" onClick={() => onChange(list.filter((_, itemIndex) => itemIndex !== index))}>Remove</button>
            </li>
          ))}
        </ul>
      )}
      <div>
        <input
          value={line}
          placeholder={placeholder}
          onChange={(event) => setLine(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              add()
            }
          }}
        />
        <button type="button" onClick={add}>Add line</button>
      </div>
    </div>
  )
}

const defaultShot = '/studio/web-design.jpg?v=2'

function portfolioShot(row) {
  return row.image || workShots[row.type] || defaultShot
}

function initials(value = '') {
  const letters = String(value).trim().split(/\s+/).map((part) => part[0]).join('').slice(0, 2)
  return letters.toUpperCase() || 'C'
}

function ImageField({ value, onChange, label = 'Image' }) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const onFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setBusy(true)
    setErr('')
    try {
      const body = new FormData()
      body.append('image', file)
      const response = await fetch(`${apiBase}/api/upload`, { method: 'POST', headers: authHeader(), body })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || 'Upload failed')
      onChange(data.url)
    } catch (error) {
      setErr(error.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="dash-upload">
      <span>{label}</span>
      {value ? <img src={value} alt="" /> : <i>No image yet</i>}
      <label>
        {busy ? 'Uploading…' : value ? 'Replace image' : 'Upload image'}
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={onFile} disabled={busy} />
      </label>
      {err && <p className="dash-error">{err}</p>}
    </div>
  )
}

const blankSeo = {
  meta_title: '',
  meta_description: '',
  meta_keywords: '',
  og_image: '',
  canonical_url: '',
  no_index: false,
}

function SeoFields({ form, setForm, fallback }) {
  const title = form.meta_title || fallback || 'Page title'
  const description = form.meta_description || 'The meta description shows here in Google.'
  const titleCount = String(form.meta_title || '').length
  const descCount = String(form.meta_description || '').length
  const set = (key) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setForm((current) => ({ ...current, [key]: value }))
  }
  return (
    <fieldset className="seo-box">
      <legend>SEO settings</legend>
      <div className="seo-preview">
        <small>Google preview</small>
        <strong>{title}</strong>
        <em>craftoweb.com</em>
        <p>{description}</p>
      </div>
      <label>
        Meta title
        <input maxLength={70} value={form.meta_title || ''} onChange={set('meta_title')} placeholder={fallback || 'Page title'} />
        <small className={titleCount > 60 ? 'over' : ''}>{titleCount}/60</small>
      </label>
      <label>
        Meta description
        <textarea maxLength={180} rows={3} value={form.meta_description || ''} onChange={set('meta_description')} />
        <small className={descCount > 160 ? 'over' : ''}>{descCount}/160</small>
      </label>
      <label>
        Keywords
        <input value={form.meta_keywords || ''} onChange={set('meta_keywords')} placeholder="web design, SEO" />
      </label>
      <label>
        Canonical URL
        <input value={form.canonical_url || ''} onChange={set('canonical_url')} placeholder="https://craftoweb.com/..." />
      </label>
      <ImageField label="Social image" value={form.og_image || ''} onChange={(og_image) => setForm((current) => ({ ...current, og_image }))} />
      <label className="dash-check">
        <input type="checkbox" checked={Boolean(form.no_index)} onChange={set('no_index')} />
        Keep this page out of Google (noindex)
      </label>
    </fieldset>
  )
}

function Gauge({ value, max }) {
  const pct = max ? Math.round((value / max) * 100) : 0
  const radius = 74
  const length = Math.PI * radius
  return (
    <svg viewBox="0 0 180 108" role="img" aria-label={`${pct} percent published`}>
      <path d="M16 92 A74 74 0 0 1 164 92" />
      <path d="M16 92 A74 74 0 0 1 164 92" strokeDasharray={`${(pct / 100) * length} ${length}`} />
      <text x="90" y="86">{pct}%</text>
    </svg>
  )
}

const empty = {
  posts: { title: '', slug: '', excerpt: '', quote: '', body: '', image: '', tags: [], points: [], published: true, ...blankSeo },
  services: { title: '', slug: '', code: '', blurb: '', points: [], timeline: '', hot: false, published: true, ...blankSeo },
  testimonials: { name: '', initials: '', role: '', kind: 'Service', quote: '', image: '', points: [], published: true },
  portfolio: { title: '', slug: '', type: '', summary: '', group: 'work', image: '', assignee_id: '', points: [], published: true, ...blankSeo },
  seo: { site_title: '', site_description: '', meta_keywords: '', og_image: '', canonical_url: '', google_analytics: '', search_console: '', no_index: false },
  contact: { map_embed: '' },
  users: { name: '', email: '', password: '', role: 'admin' },
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('craftoweb-user') || 'null') } catch { return null }
  })
  const [tab, setTab] = useState('overview')
  const [rows, setRows] = useState([])
  const [library, setLibrary] = useState({ posts: [], services: [], testimonials: [], portfolio: [], users: [] })
  const [store, setStore] = useState('')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [form, setForm] = useState(empty.posts)
  const [editing, setEditing] = useState(null)
  const [compose, setCompose] = useState(false)
  const wantForm = useRef(false)
  const formRef = useRef(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [menu, setMenu] = useState('')
  const [team, setTeam] = useState([])
  const [profile, setProfile] = useState({ name: '', current_password: '', password: '', confirm: '' })
  const toolsRef = useRef(null)

  useEffect(() => {
    api('/api/auth/me')
      .then((data) => {
        setUser(data.user)
        localStorage.setItem('craftoweb-user', JSON.stringify(data.user))
      })
      .catch(() => {
        localStorage.removeItem(tokenKey)
        navigate('/dashboard/login')
      })
  }, [navigate])

  const load = () => {
    if (tab === 'overview' || tab === 'contactmail' || (tab === 'users' && user?.role !== 'superadmin')) return
    setError('')
    api(`/api/${tab}`)
      .then(setRows)
      .catch((err) => setError(err.message))
  }

  useEffect(() => {
    if (!user) return
    if (!canView(user.role, tab)) {
      setTab('overview')
      return
    }
    setQuery('')
    setPage(1)
    setError('')
    setNotice('')
    if (tab === 'seo') {
      api('/api/settings/seo').then(setForm).catch((err) => setError(err.message))
      return
    }
    if (tab === 'contact') {
      api('/api/settings/contact').then(setForm).catch((err) => setError(err.message))
      return
    }
    if (tab === 'social') {
      api('/api/settings/social')
        .then((data) => setForm({ accounts: data.accounts?.length ? data.accounts : [{ name: 'LinkedIn', url: '' }] }))
        .catch((err) => setError(err.message))
      return
    }
    if (tab === 'account') {
      setProfile({ name: user.name || '', current_password: '', password: '', confirm: '' })
      setCompose(false)
      return
    }
    if (tab === 'tasks') {
      setCompose(false)
      return
    }
    if (tab === 'overview') {
      const jobs = ['posts', 'services', 'testimonials', 'portfolio']
      if (user.role === 'superadmin') jobs.push('users')
      Promise.all(jobs.map((name) => api(`/api/${name}`).then((list) => [name, list])))
        .then((pairs) => {
          const next = { posts: [], services: [], testimonials: [], portfolio: [], users: [] }
          pairs.forEach(([name, list]) => { next[name] = list })
          setLibrary(next)
        })
        .catch((err) => setError(err.message))
      api('/api/health').then((data) => setStore(data.store || '')).catch(() => {})
      return
    }
    const open = wantForm.current
    wantForm.current = false
    setCompose(open)
    setForm(empty[tab])
    setEditing(null)
    load()
  }, [tab, user?.id])

  useEffect(() => {
    if (!user || !['superadmin', 'admin'].includes(user.role)) return undefined
    api('/api/team').then(setTeam).catch(() => {})
    return undefined
  }, [user?.id, user?.role])

  useEffect(() => {
    if (!user) return undefined
    const jobs = ['posts', 'services', 'testimonials', 'portfolio']
    if (user.role === 'superadmin') jobs.push('users')
    let ignore = false
    Promise.all(jobs.map((name) => api(`/api/${name}`).then((list) => [name, list])))
      .then((pairs) => {
        if (ignore) return
        const next = { posts: [], services: [], testimonials: [], portfolio: [], users: [] }
        pairs.forEach(([name, list]) => { next[name] = list })
        setLibrary(next)
      })
      .catch(() => {})
    return () => { ignore = true }
  }, [user?.id, user?.role])

  useEffect(() => {
    if (!compose) return
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [compose, editing])

  useEffect(() => {
    const close = (event) => {
      if (!toolsRef.current?.contains(event.target)) setMenu('')
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  if (!localStorage.getItem(tokenKey)) return <Navigate to="/dashboard/login" replace />

  const set = (key) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setForm((current) => ({ ...current, [key]: value }))
  }

  const edit = (row) => {
    setError('')
    setNotice('')
    setCompose(true)
    setEditing(row.id)
    const seo = { ...blankSeo, ...(row.seo || {}) }
    if (tab === 'posts') {
      setForm({ ...row, ...seo, excerpt: row.excerpt || row.text || '', tags: row.tags || [], points: row.points || [] })
    } else if (tab === 'services' || tab === 'portfolio') {
      setForm({ ...row, ...seo, points: row.points || [], group: row.group || 'work' })
    } else {
      setForm(row)
    }
  }

  const save = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    const body = { ...form }
    if (tab === 'posts') {
      body.tags = form.tags || []
      body.points = form.points || []
    }
    if (tab === 'services' || tab === 'portfolio' || tab === 'testimonials') body.points = form.points || []
    try {
      if (tab === 'seo') {
        await api('/api/settings/seo', { method: 'PUT', body })
        setNotice('SEO settings saved.')
        return
      }
      if (tab === 'contact') {
        const saved = await api('/api/settings/contact', { method: 'PUT', body })
        setForm({ map_embed: saved.map_embed || '' })
        setNotice('Contact map saved.')
        return
      }
      if (tab === 'social') {
        const accounts = (form.accounts || []).filter((account) => String(account.url || '').trim())
        if (accounts.some((account) => !/^https?:\/\//i.test(String(account.url).trim()))) {
          setError('Each account needs a full link starting with https://')
          return
        }
        const saved = await api('/api/settings/social', { method: 'PUT', body: { accounts } })
        setForm({ accounts: saved.accounts?.length ? saved.accounts : [{ name: 'LinkedIn', url: '' }] })
        setNotice('Social accounts saved.')
        return
      }
      const saved = await api(editing ? `/api/${tab}/${editing}` : `/api/${tab}`, { method: editing ? 'PUT' : 'POST', body })
      setNotice(editing ? 'Updated.' : 'Added to the list.')
      if (!editing && saved?.id) setEditing(saved.id)
      load()
      if (['posts', 'services', 'testimonials', 'portfolio'].includes(tab)) {
        const jobs = ['posts', 'services', 'testimonials', 'portfolio']
        if (user?.role === 'superadmin') jobs.push('users')
        Promise.all(jobs.map((name) => api(`/api/${name}`).then((list) => [name, list])))
          .then((pairs) => {
            const next = { posts: [], services: [], testimonials: [], portfolio: [], users: [] }
            pairs.forEach(([name, list]) => { next[name] = list })
            setLibrary(next)
          })
          .catch(() => {})
      }
    } catch (err) {
      setError(err.message)
    }
  }

  const remove = async (id) => {
    if (!window.confirm('Delete this item?')) return
    setError('')
    setNotice('')
    try {
      await api(`/api/${tab}/${id}`, { method: 'DELETE' })
      if (editing === id) {
        setCompose(false)
        setEditing(null)
        setForm(empty[tab])
      }
      setNotice('Deleted.')
      load()
      if (['posts', 'services', 'testimonials', 'portfolio'].includes(tab)) {
        const jobs = ['posts', 'services', 'testimonials', 'portfolio']
        if (user?.role === 'superadmin') jobs.push('users')
        Promise.all(jobs.map((name) => api(`/api/${name}`).then((list) => [name, list])))
          .then((pairs) => {
            const next = { posts: [], services: [], testimonials: [], portfolio: [], users: [] }
            pairs.forEach(([name, list]) => { next[name] = list })
            setLibrary(next)
          })
          .catch(() => {})
      }
    } catch (err) {
      setError(err.message)
    }
  }

  const openSection = (id) => {
    if (!canEdit(user?.role, id)) {
      if (canView(user?.role, id)) setTab(id)
      return
    }
    wantForm.current = true
    setError('')
    setNotice('')
    if (id === tab) {
      setCompose(true)
      setEditing(null)
      setForm(empty[id])
      return
    }
    setTab(id)
  }

  const logout = () => {
    localStorage.removeItem(tokenKey)
    localStorage.removeItem('craftoweb-user')
    navigate('/dashboard/login')
  }

  const tabs = [
    ['overview', 'Overview', 'overview'],
    ['posts', 'Blog', 'posts'],
    ['services', 'Services', 'services'],
    ['testimonials', 'Testimonials', 'testimonials'],
    ['portfolio', 'Portfolio', 'portfolio'],
    ['seo', 'SEO', 'seo'],
    ['contact', 'Contact', 'contact'],
    ['social', 'Social', 'social'],
    ['users', 'Admins', 'users'],
    ['enquiries', 'Enquiries', 'enquiries'],
  ].filter(([id]) => (user ? canView(user.role, id) : id !== 'users'))
  const current = tabs.find(([id]) => id === tab) || (tab === 'contactmail' ? ['contactmail', 'Contact Mail', 'mail'] : tabs[0])
  const groups = [
    ['posts', 'Blog', library.posts],
    ['services', 'Services', library.services],
    ['testimonials', 'Testimonials', library.testimonials],
    ['portfolio', 'Portfolio', library.portfolio],
  ]
  const publishedCount = (list) => list.filter((row) => row.published).length
  const total = groups.reduce((sum, [, , list]) => sum + list.length, 0)
  const live = groups.reduce((sum, [, , list]) => sum + publishedCount(list), 0)
  const drafts = groups.flatMap(([id, label, list]) => list.filter((row) => !row.published).map((row) => ({
    key: `${id}-${row.id}`,
    title: row.title || row.name,
    label,
    tab: id,
  })))
  const recent = groups.flatMap(([id, label, list]) => [...list].sort((a, b) => b.id - a.id).slice(0, 3).map((row) => ({
    key: `${id}-${row.id}`,
    title: row.title || row.name,
    detail: row.excerpt || row.text || row.blurb || row.quote || row.summary || row.role || '',
    label,
    live: Boolean(row.published),
    mark: initials(row.title || row.name),
    tab: id,
  })))
  const shown = rows.filter((row) => {
    const hay = `${row.title || ''} ${row.name || ''} ${row.email || ''} ${row.slug || ''}`.toLowerCase()
    return hay.includes(query.trim().toLowerCase())
  })
  const pageSize = 10
  const paged = tab === 'portfolio' || tab === 'posts' || tab === 'testimonials'
  const pageCount = paged ? Math.max(1, Math.ceil(shown.length / pageSize)) : 1
  const currentPage = Math.min(page, pageCount)
  const visible = paged ? shown.slice((currentPage - 1) * pageSize, currentPage * pageSize) : shown
  const addLabel = { portfolio: 'Add New Portfolio', posts: 'Add New Blog', testimonials: 'Add New Testimonial' }[tab]
  const editable = Boolean(user && canEdit(user.role, tab))
  const notes = drafts.slice(0, 6)
  const noteCount = drafts.length
  const myTasks = library.portfolio.filter((item) => Number(item.assignee_id) === Number(user?.id))
  const pageTitle = tab === 'tasks' ? 'My task' : tab === 'account' ? 'Edit profile' : (current?.[1] || 'Dashboard')

  const saveProfile = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')
    try {
      const saved = await api('/api/profile', { method: 'PUT', body: { ...profile, name: profile.name } })
      setUser(saved.user)
      localStorage.setItem('craftoweb-user', JSON.stringify(saved.user))
      setProfile({ name: saved.user.name || '', current_password: '', password: '', confirm: '' })
      setNotice(profile.password ? 'Password updated.' : 'Profile saved.')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <main className="dash">
      <aside>
        <Link to="/dashboard" className="dash-brand" aria-label="Dashboard">
          <span className="dash-logo"><img src="/logo.png" alt="Craftoweb" /></span>
        </Link>
        <p className="dash-kicker">Menu</p>
        <nav>
          {tabs.map(([id, label, icon]) => (
            <button key={id} type="button" className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
              <Icon name={icon} />
              {label}
            </button>
          ))}
        </nav>
        <div className="dash-side-foot">
          {canView(user?.role, 'contactmail') && (
            <button type="button" className={tab === 'contactmail' ? 'on' : ''} onClick={() => setTab('contactmail')}>
              <Icon name="mail" /> Contact Mail
            </button>
          )}
          <a href="https://mail.hostinger.com/auth/login?redirect=/0/mailboxes/INBOX" target="_blank" rel="noopener noreferrer"><Icon name="mail" /> Webmail</a>
          <Link to="/"><Icon name="site" /> Website</Link>          
          <button type="button" onClick={logout}><Icon name="out" /> Sign out</button>
          <div className="dash-user">
            <b>{initials(user?.name)}</b>
            <div>
              <strong>{user?.name || 'Admin'}</strong>
              <small>{roleById(user?.role).label}</small>
            </div>
          </div>
        </div>
        
      </aside>
      <section>
        <header className="dash-topbar">
          <strong>{pageTitle}</strong>
          <div className="dash-tools" ref={toolsRef}>
            <div className="dash-tool">
              <NotificationBell />
              {menu === 'notes' && (
                <div className="dash-pop">
                  <p>Unpublished</p>
                  {notes.length === 0 ? (
                    <span className="dash-pop-empty">Nothing is waiting.</span>
                  ) : (
                    <ul>
                      {notes.map((item) => (
                        <li key={item.key}>
                          <button type="button" onClick={() => { setTab(item.tab); setMenu('') }}>
                            <strong>{item.title}</strong>
                            <small>{item.label}</small>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {noteCount > notes.length && <small>{noteCount - notes.length} more unpublished</small>}
                </div>
              )}
            </div>
            <div className="dash-tool">
              <button
                type="button"
                className={`dash-profile ${menu === 'profile' ? 'on' : ''}`}
                aria-label="Profile"
                aria-expanded={menu === 'profile'}
                onClick={() => setMenu((open) => (open === 'profile' ? '' : 'profile'))}
              >
                <b>{initials(user?.name)}</b>
                <span>
                  <strong>{user?.name || 'Admin'}</strong>
                  <small>{roleById(user?.role).label}</small>
                </span>
                <Icon name="chevron" />
              </button>
              {menu === 'profile' && (
                <div className="dash-pop">
                  <p>{user?.email}</p>
                  <button type="button" onClick={() => { setTab('account'); setMenu('') }}>Edit profile</button>
                  <button type="button" onClick={() => { setTab('tasks'); setMenu('') }}>My task</button>
                  <Link to="/" onClick={() => setMenu('')}>Website</Link>
                  <button type="button" onClick={logout}>Sign out</button>
                </div>
              )}
            </div>
          </div>
        </header>
        <div className="dash-body">
        {tab === 'contactmail' ? (
          <ContactMailList />
        ) : tab === 'overview' ? (
          <div className="dash-home">
            <header className="dash-welcome">
              <div>
                <h1>Welcome back, {user?.name || 'Admin'}</h1>
                <p>{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
              </div>
            </header>
            {store === 'local' && (
              <p className="dash-local">Saved on this computer. The live website will not change until Hostinger is connected.</p>
            )}
            {error && <p className="dash-error">{error}</p>}
            <div className="dash-stats">
              {[
                ['posts', 'Blog', library.posts.length, `${publishedCount(library.posts)} published`],
                ['services', 'Services', library.services.length, `${library.services.filter((row) => row.hot).length} most requested`],
                ['testimonials', 'Testimonials', library.testimonials.length, `${publishedCount(library.testimonials)} published`],
                ['portfolio', 'Portfolio', library.portfolio.length, `${library.portfolio.filter((row) => row.image).length} with an image`],
              ].map(([id, label, count, note]) => (
                <article key={id}>
                  <span><Icon name={id} /></span>
                  <small>{label}</small>
                  <strong>{count}</strong>
                  <p>{note}</p>
                  {canEdit(user?.role, id) && <button type="button" onClick={() => openSection(id)} aria-label={`Add ${label}`}>+</button>}
                </article>
              ))}
            </div>
            <div className="dash-top">
              <article className="dash-panel">
                <header>
                  <div>
                    <h2>Library</h2>
                    <strong>{total}</strong>
                    <p>Blog, services, testimonials and portfolio</p>
                  </div>
                </header>
                <div className="dash-bars" aria-hidden="true">
                  {groups.map(([id, label, list]) => (
                    <div key={id} className={list.length === Math.max(...groups.map((item) => item[2].length)) ? 'is-top' : ''}>
                      <i style={{ height: `${Math.max(12, (list.length / Math.max(...groups.map((item) => item[2].length), 1)) * 100)}%` }} />
                      <b>{list.length}</b>
                      <span>{label}</span>
                    </div>
                  ))}
                </div>
              </article>
              <article className="dash-panel dash-gauge-card">
                <header>
                  <h2>On the website</h2>
                </header>
                <Gauge value={live} max={total} />
                <p>{live} of {total || 0} items are published. {drafts.length} still waiting.</p>
              </article>
            </div>
            <article className="dash-panel">
              <header>
                <h2>Recent items</h2>
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search" aria-label="Search recent items" />
              </header>
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.filter((item) => `${item.title} ${item.detail} ${item.label}`.toLowerCase().includes(query.trim().toLowerCase())).map((item) => (
                      <tr key={item.key}>
                        <td>
                          <b>{item.mark}</b>
                          <span>
                            <strong>{item.title}</strong>
                            <small>{item.detail}</small>
                          </span>
                        </td>
                        <td>{item.label}</td>
                        <td><i className={item.live ? 'live' : ''}>{item.live ? 'Published' : 'Draft'}</i></td>
                        <td><button type="button" onClick={() => setTab(item.tab)}>Open</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          </div>
        ) : tab === 'seo' ? (
          <form className="dash-form seo-page" onSubmit={save}>
            <header className="dash-head wide">
              <div>
                <h1>SEO</h1>
                <p>Site-wide title, description, social image, Analytics and Search Console. Each blog, service and project also has its own SEO box.</p>
              </div>
            </header>
            <label className="wide">Site title<input value={form.site_title || ''} onChange={set('site_title')} /></label>
            <label className="wide">Default description<textarea rows={3} value={form.site_description || ''} onChange={set('site_description')} /></label>
            <label>Keywords<input value={form.meta_keywords || ''} onChange={set('meta_keywords')} /></label>
            <label>Canonical URL<input value={form.canonical_url || ''} onChange={set('canonical_url')} placeholder="https://craftoweb.com" /></label>
            <ImageField label="Default social image" value={form.og_image || ''} onChange={(og_image) => setForm((current) => ({ ...current, og_image }))} />
            <label>Google Analytics ID<input value={form.google_analytics || ''} onChange={set('google_analytics')} placeholder="G-XXXXXXXX" /></label>
            <label>Search Console code<input value={form.search_console || ''} onChange={set('search_console')} /></label>
            <label className="dash-check"><input type="checkbox" checked={Boolean(form.no_index)} onChange={set('no_index')} /> Hide the whole website from Google</label>
            <div className="dash-actions"><button type="submit">Save SEO settings</button></div>
            {error && <p className="dash-error wide">{error}</p>}
            {notice && <p className="dash-ok wide">{notice}</p>}
          </form>
        ) : tab === 'contact' ? (
          <form className="dash-form seo-page" onSubmit={save}>
            <header className="dash-head wide">
              <div>
                <h1>Contact map</h1>
                <p>This map is shown on the contact page. In Google Maps open the place, choose Share, then Embed a map, and paste that link here.</p>
              </div>
            </header>
            <label className="wide">Map embed link
              <textarea rows={4} value={form.map_embed || ''} onChange={set('map_embed')} placeholder="https://www.google.com/maps/embed?pb=..." />
            </label>
            {mapEmbedSrc(form.map_embed) && (
              <div className="dash-map">
                <iframe title="Map preview" src={mapEmbedSrc(form.map_embed)} loading="lazy" />
              </div>
            )}
            <div className="dash-actions"><button type="submit">Save map</button></div>
            {error && <p className="dash-error wide">{error}</p>}
            {notice && <p className="dash-ok wide">{notice}</p>}
          </form>
        ) : tab === 'social' ? (
          <form className="dash-form seo-page" onSubmit={save}>
            <header className="dash-head wide">
              <div>
                <h1>Social accounts</h1>
                <p>Add a profile link. Saved accounts show in the footer and on the contact page.</p>
              </div>
            </header>
            <div className="dash-social">
              {(form.accounts || []).map((account, index) => (
                <div className="dash-social-row" key={index}>
                  <select
                    aria-label="Network"
                    value={account.name}
                    onChange={(event) => {
                      const name = event.target.value
                      setForm((current) => ({
                        ...current,
                        accounts: current.accounts.map((item, itemIndex) => (itemIndex === index ? { ...item, name } : item)),
                      }))
                    }}
                  >
                    {socialNetworks.map((network) => <option key={network.name}>{network.name}</option>)}
                  </select>
                  <input
                    aria-label={`${account.name} link`}
                    value={account.url}
                    placeholder="https://"
                    onChange={(event) => {
                      const url = event.target.value
                      setForm((current) => ({
                        ...current,
                        accounts: current.accounts.map((item, itemIndex) => (itemIndex === index ? { ...item, url } : item)),
                      }))
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setForm((current) => ({
                      ...current,
                      accounts: current.accounts.filter((_, itemIndex) => itemIndex !== index),
                    }))}
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button
                type="button"
                disabled={(form.accounts || []).length >= 8}
                onClick={() => setForm((current) => ({
                  ...current,
                  accounts: [...(current.accounts || []), { name: 'Instagram', url: '' }],
                }))}
              >
                Add account
              </button>
            </div>
            <div className="dash-actions"><button type="submit">Save social accounts</button></div>
            {error && <p className="dash-error wide">{error}</p>}
            {notice && <p className="dash-ok wide">{notice}</p>}
          </form>
        ) : tab === 'account' ? (
          <form className="dash-form seo-page" onSubmit={saveProfile}>
            <header className="dash-head wide">
              <div>
                <h1>Edit profile</h1>
                <p>Change your name or password. Email stays the same.</p>
              </div>
            </header>
            <label>Name<input required value={profile.name} onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))} /></label>
            <label>Email<input value={user?.email || ''} readOnly /></label>
            <label>Current password<PasswordField value={profile.current_password} autoComplete="current-password" onChange={(event) => setProfile((current) => ({ ...current, current_password: event.target.value }))} /></label>
            <label>New password<PasswordField value={profile.password} autoComplete="new-password" onChange={(event) => setProfile((current) => ({ ...current, password: event.target.value }))} /></label>
            <label>Confirm new password<PasswordField value={profile.confirm} autoComplete="new-password" onChange={(event) => setProfile((current) => ({ ...current, confirm: event.target.value }))} /></label>
            <div className="dash-actions"><button type="submit">Save profile</button></div>
            {error && <p className="dash-error wide">{error}</p>}
            {notice && <p className="dash-ok wide">{notice}</p>}
          </form>
        ) : tab === 'tasks' ? (
          <div>
            <header className="dash-head">
              <div>
                <h1>My task</h1>
                <p>Projects assigned to {user?.name || 'you'}.</p>
              </div>
            </header>
            <article className="dash-card">
              <header><h2>{myTasks.length} {myTasks.length === 1 ? 'project' : 'projects'}</h2></header>
              <ul className="dash-list">
                {myTasks.map((row) => (
                  <li key={row.id} className="has-shot">
                    <img className="dash-shot" src={portfolioShot(row)} alt="" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = defaultShot }} />
                    <div>
                      <strong>{row.title}</strong>
                      <span>{[row.type, row.summary].filter(Boolean).join(' · ')}</span>
                    </div>
                  </li>
                ))}
                {myTasks.length === 0 && <li className="dash-empty">No project is assigned to you yet.</li>}
              </ul>
            </article>
          </div>
        ) : (
          <>
            <header className="dash-head">
              <div>
                <h1>{current[1]}</h1>
                <p>{tab === 'users' ? 'Choose a role. The note under each role says what that person can change.' : editable ? 'The list is what appears on the website. Add a line for each point in the listing.' : 'You can view this list. Your role cannot change it.'}</p>
              </div>
              {editable && (addLabel ? (
                <button type="button" className="dash-add" onClick={() => openSection(tab)}>{addLabel}</button>
              ) : !compose && (
                <button type="button" className="dash-add" onClick={() => openSection(tab)}>Add</button>
              ))}
            </header>
            {!compose && error && <p className="dash-error">{error}</p>}
            {!compose && notice && <p className="dash-ok">{notice}</p>}
            {tab === 'users' && (
              <ul className="dash-roles">
                {roleOptions.map((role) => (
                  <li key={role.id}>
                    <strong>{role.label}</strong>
                    <span>{role.control}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="dash-board">
        {compose && <form ref={formRef} className="dash-form" onSubmit={save}>
          {tab === 'posts' && (
            <>
              <label>Title<input required value={form.title || ''} onChange={set('title')} /></label>
              <label>Slug<input value={form.slug || ''} onChange={set('slug')} placeholder="auto from title" /></label>
              <ImageField value={form.image || ''} onChange={(image) => setForm((current) => ({ ...current, image }))} />
              <label className="wide">Quote<input value={form.quote || ''} onChange={set('quote')} /></label>
              <label className="wide">Excerpt<textarea required rows={3} value={form.excerpt || ''} onChange={set('excerpt')} /></label>
              <label className="wide">Article<textarea rows={6} value={form.body || ''} onChange={set('body')} /></label>
              <ListingField label="Tags" hint="Shown on the blog card." items={form.tags} onChange={(tags) => setForm((current) => ({ ...current, tags }))} placeholder="SEO" />
              <ListingField label="Listing" hint="Each line is a point on the article." items={form.points} onChange={(points) => setForm((current) => ({ ...current, points }))} placeholder="Add a point" />
              <SeoFields form={form} setForm={setForm} fallback={form.title} />
            </>
          )}
          {tab === 'services' && (
            <>
              <label>Title<input required value={form.title || ''} onChange={set('title')} /></label>
              <label>Slug<input value={form.slug || ''} onChange={set('slug')} /></label>
              <label>Code<input value={form.code || ''} onChange={set('code')} /></label>
              <label>Timeline<input value={form.timeline || ''} onChange={set('timeline')} /></label>
              <label className="wide">Summary<textarea required rows={3} value={form.blurb || ''} onChange={set('blurb')} /></label>
              <ListingField label="Listing" hint="Each line is a point on the service page." items={form.points} onChange={(points) => setForm((current) => ({ ...current, points }))} placeholder="Add a point" />
              <label className="dash-check"><input type="checkbox" checked={Boolean(form.hot)} onChange={set('hot')} /> Most requested</label>
              <SeoFields form={form} setForm={setForm} fallback={form.title} />
            </>
          )}
          {tab === 'testimonials' && (
            <>
              <label>Name<input required value={form.name || ''} onChange={set('name')} /></label>
              <label>Initials<input value={form.initials || ''} onChange={set('initials')} /></label>
              <label>Role<input value={form.role || ''} onChange={set('role')} /></label>
              <label>Kind<input value={form.kind || ''} onChange={set('kind')} /></label>
              <ImageField value={form.image || ''} onChange={(image) => setForm((current) => ({ ...current, image }))} />
              <label className="wide">Quote<textarea required rows={4} value={form.quote || ''} onChange={set('quote')} /></label>
              <ListingField label="Listing" hint="Each line shows under the quote." items={form.points} onChange={(points) => setForm((current) => ({ ...current, points }))} placeholder="Add a point" />
            </>
          )}
          {tab === 'portfolio' && (
            <>
              <label>Title<input required value={form.title || ''} onChange={set('title')} /></label>
              <label>Slug<input value={form.slug || ''} onChange={set('slug')} /></label>
              <label>Type
                <select value={form.type || ''} onChange={set('type')}>
                  <option value="">Choose a type</option>
                  {form.type && !portfolioTypes.includes(form.type) && <option value={form.type}>{form.type}</option>}
                  {portfolioTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                </select>
              </label>
              <label>Group
                <select value={form.group || 'work'} onChange={set('group')}>
                  <option value="work">Work</option>
                  <option value="concept">Concept</option>
                </select>
              </label>
              {(user?.role === 'superadmin' || user?.role === 'admin') && (
                <label>Assigned to
                  <select value={form.assignee_id || ''} onChange={set('assignee_id')}>
                    <option value="">Unassigned</option>
                    {team.map((person) => (
                      <option key={person.id} value={person.id}>{person.name} · {roleById(person.role).label}</option>
                    ))}
                  </select>
                </label>
              )}
              <ImageField value={form.image || ''} onChange={(image) => setForm((current) => ({ ...current, image }))} />
              <label className="wide">Summary<textarea required rows={4} value={form.summary || ''} onChange={set('summary')} /></label>
              <ListingField label="Listing" hint="Each line shows on the project page." items={form.points} onChange={(points) => setForm((current) => ({ ...current, points }))} placeholder="Add a point" />
              <SeoFields form={form} setForm={setForm} fallback={form.title} />
            </>
          )}
          {tab === 'users' && (
            <>
              <label>Name<input required value={form.name || ''} onChange={set('name')} /></label>
              <label>Email<input required type="email" value={form.email || ''} onChange={set('email')} /></label>
              <label>Password<PasswordField required={!editing} value={form.password || ''} onChange={set('password')} /></label>
              <label>Role
                <select value={form.role || 'admin'} onChange={set('role')}>
                  {roleOptions.map((role) => <option key={role.id} value={role.id}>{role.label}</option>)}
                </select>
              </label>
              <p className="dash-role-note">{roleById(form.role || 'admin').label}: {roleById(form.role || 'admin').control}</p>
            </>
          )}
          {tab !== 'users' && (
            <label className="dash-check"><input type="checkbox" checked={form.published !== false} onChange={set('published')} /> Published</label>
          )}
          <div className="dash-actions">
            <button type="submit">{editing ? 'Update' : 'Add to the list'}</button>
            <button type="button" className="dash-quiet" onClick={() => { setCompose(false); setEditing(null); setForm(empty[tab]); setError(''); setNotice('') }}>Cancel</button>
          </div>
          {error && <p className="dash-error wide">{error}</p>}
          {notice && <p className="dash-ok wide">{notice}</p>}
        </form>}
        <article className="dash-card">
          <header>
            <h2>{shown.length} {current[1].toLowerCase()}</h2>
            <input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1) }} placeholder="Search" aria-label={`Search ${current[1]}`} />
          </header>
          <ul className="dash-list">
            {visible.map((row) => (
              <li key={row.id} className={paged ? 'has-shot' : ''}>
                {paged ? (
                  <img
                    className="dash-shot"
                    src={tab === 'portfolio' ? portfolioShot(row) : (row.image || defaultShot)}
                    alt=""
                    onError={(event) => {
                      event.currentTarget.onerror = null
                      event.currentTarget.src = defaultShot
                    }}
                  />
                ) : (
                  <b>{initials(row.title || row.name || row.email)}</b>
                )}
                <div>
                  <strong>{row.title || row.name || row.email}</strong>
                  <span>
                    {tab === 'posts' && ((row.points || []).join(' · ') || row.excerpt || row.text)}
                    {tab === 'portfolio' && ((row.points || []).join(' · ') || row.summary)}
                    {tab === 'testimonials' && ((row.points || []).join(' · ') || row.quote)}
                    {tab === 'services' && ((row.points || []).join(' · ') || row.blurb)}
                    {tab === 'users' && `${roleById(row.role).label}. ${roleById(row.role).control}`}
                  </span>
                </div>
                {editable && (
                  <div>
                    <button type="button" onClick={() => edit(row)}>Edit</button>
                    <button type="button" className="dash-quiet" onClick={() => remove(row.id)}>Delete</button>
                  </div>
                )}
              </li>
            ))}
            {shown.length === 0 && <li className="dash-empty">Nothing matches that search.</li>}
          </ul>
          {paged && pageCount > 1 && (
            <nav className="dash-pages" aria-label={`${current[1]} pages`}>
              <button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Previous</button>
              {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
                <button key={number} type="button" className={number === currentPage ? 'on' : ''} onClick={() => setPage(number)} aria-current={number === currentPage ? 'page' : undefined}>{number}</button>
              ))}
              <button type="button" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>Next</button>
            </nav>
          )}
        </article>
            </div>
          </>
        )}
        </div>
      </section>
    </main>
  )
}

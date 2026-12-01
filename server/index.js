import express from 'express'
import fs from 'fs'
import path from 'path'
import multer from 'multer'
import mysql from 'mysql2/promise'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { guides, projects, reviews, services } from '../src/data.js'
import { createLocalQuery } from './local-store.js'

const port = Number(process.env.PORT || 8787)
const jwtSecret = process.env.JWT_SECRET || 'craftoweb-dev-secret'

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 8,
  connectTimeout: 8000,
})

let dbReady = false
let store = 'mysql'
let dbError = 'Database is not connected yet.'

const app = express()
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  if (req.method === 'OPTIONS') return res.sendStatus(204)
  next()
})
app.use(express.json({ limit: '1mb' }))

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 180)
}

function parseJson(value, fallback) {
  if (Array.isArray(value)) return value
  if (!value) return fallback
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : fallback
  } catch {
    return String(value).split(',').map((item) => item.trim()).filter(Boolean)
  }
}

function sign(user) {
  return jwt.sign({ id: user.id, role: user.role, email: user.email }, jwtSecret, { expiresIn: '7d' })
}

function auth(required = true) {
  return (req, res, next) => {
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : ''
    if (!token) {
      if (!required) return next()
      return res.status(401).json({ error: 'Login required.' })
    }
    try {
      req.user = jwt.verify(token, jwtSecret)
      next()
    } catch {
      res.status(401).json({ error: 'Login expired. Sign in again.' })
    }
  }
}

function superOnly(req, res, next) {
  if (req.user?.role !== 'superadmin') return res.status(403).json({ error: 'Only a super admin can do that.' })
  next()
}

function mapPost(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    text: row.excerpt,
    excerpt: row.excerpt,
    quote: row.quote,
    body: row.body,
    image: row.image,
    tags: parseJson(row.tags, []),
    points: parseJson(row.points, []),
    published: Boolean(row.published),
  }
}

function mapService(row) {
  return {
    id: row.id,
    slug: row.slug,
    code: row.code,
    title: row.title,
    blurb: row.blurb,
    points: parseJson(row.points, []),
    timeline: row.timeline,
    hot: Boolean(row.hot),
    published: Boolean(row.published),
  }
}

function mapReview(row) {
  return {
    id: row.id,
    initials: row.initials,
    name: row.name,
    role: row.role,
    kind: row.kind,
    quote: row.quote,
    points: parseJson(row.points, []),
    published: Boolean(row.published),
  }
}

function mapProject(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    type: row.type,
    summary: row.summary,
    group: row.group_name,
    image: row.image,
    points: parseJson(row.points, []),
    published: Boolean(row.published),
  }
}

const blankSeo = () => ({
  meta_title: '',
  meta_description: '',
  meta_keywords: '',
  og_image: '',
  canonical_url: '',
  no_index: false,
})

const defaultSiteSeo = () => ({
  site_title: 'Web Design, Development & Marketing | Craftoweb',
  site_description: 'Craftoweb does web design, web development, full stack development, graphic design, SEO and digital marketing.',
  meta_keywords: 'web design, web development, full stack, SEO, digital marketing, graphic design',
  og_image: '',
  canonical_url: '',
  google_analytics: '',
  search_console: '',
  no_index: false,
})

function mapSeo(row) {
  if (!row) return blankSeo()
  return {
    meta_title: row.meta_title || '',
    meta_description: row.meta_description || '',
    meta_keywords: row.meta_keywords || '',
    og_image: row.og_image || '',
    canonical_url: row.canonical_url || '',
    no_index: Boolean(row.no_index),
  }
}

function mapSite(row) {
  const base = defaultSiteSeo()
  if (!row) return base
  return {
    site_title: row.site_title || base.site_title,
    site_description: row.site_description || base.site_description,
    meta_keywords: row.meta_keywords || '',
    og_image: row.og_image || '',
    canonical_url: row.canonical_url || '',
    google_analytics: row.google_analytics || '',
    search_console: row.search_console || '',
    no_index: Boolean(row.no_index),
  }
}

function seoPayload(body) {
  return [
    String(body.meta_title || '').slice(0, 70),
    String(body.meta_description || '').slice(0, 180),
    String(body.meta_keywords || '').slice(0, 255),
    String(body.og_image || '').slice(0, 500),
    String(body.canonical_url || '').slice(0, 500),
    body.no_index ? 1 : 0,
  ]
}

async function attachSeo(type, rows) {
  const [seoRows] = await pool.query('SELECT * FROM seos WHERE seoable_type = ?', [type])
  const byId = new Map(seoRows.map((row) => [Number(row.seoable_id), mapSeo(row)]))
  return rows.map((row) => ({ ...row, seo: byId.get(Number(row.id)) || blankSeo() }))
}

async function saveSeo(type, id, body) {
  const values = seoPayload(body)
  const [existing] = await pool.query('SELECT id FROM seos WHERE seoable_type = ? AND seoable_id = ? LIMIT 1', [type, id])
  if (existing[0]) {
    await pool.query(
      'UPDATE seos SET meta_title=?, meta_description=?, meta_keywords=?, og_image=?, canonical_url=?, no_index=? WHERE id=?',
      [...values, existing[0].id],
    )
    return
  }
  await pool.query(
    'INSERT INTO seos (seoable_type, seoable_id, meta_title, meta_description, meta_keywords, og_image, canonical_url, no_index) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [type, id, ...values],
  )
}

async function deleteSeo(type, id) {
  await pool.query('DELETE FROM seos WHERE seoable_type = ? AND seoable_id = ?', [type, id])
}

async function setup() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(190) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      role ENUM('superadmin','admin') NOT NULL DEFAULT 'admin',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS posts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      slug VARCHAR(190) NOT NULL UNIQUE,
      title VARCHAR(255) NOT NULL,
      excerpt TEXT,
      quote VARCHAR(500),
      body MEDIUMTEXT,
      image VARCHAR(500),
      tags TEXT,
      published TINYINT(1) NOT NULL DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS services (
      id INT AUTO_INCREMENT PRIMARY KEY,
      slug VARCHAR(190) NOT NULL UNIQUE,
      code VARCHAR(40),
      title VARCHAR(255) NOT NULL,
      blurb TEXT,
      points TEXT,
      timeline VARCHAR(255),
      hot TINYINT(1) NOT NULL DEFAULT 0,
      sort_order INT NOT NULL DEFAULT 0,
      published TINYINT(1) NOT NULL DEFAULT 1
    )`)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS testimonials (
      id INT AUTO_INCREMENT PRIMARY KEY,
      initials VARCHAR(8),
      name VARCHAR(120) NOT NULL,
      role VARCHAR(160),
      kind VARCHAR(80),
      quote TEXT NOT NULL,
      sort_order INT NOT NULL DEFAULT 0,
      published TINYINT(1) NOT NULL DEFAULT 1
    )`)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS portfolio (
      id INT AUTO_INCREMENT PRIMARY KEY,
      slug VARCHAR(190) NOT NULL UNIQUE,
      title VARCHAR(255) NOT NULL,
      type VARCHAR(80),
      summary TEXT,
      group_name VARCHAR(40) DEFAULT 'work',
      image VARCHAR(500),
      sort_order INT NOT NULL DEFAULT 0,
      published TINYINT(1) NOT NULL DEFAULT 1
    )`)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS seos (
      id INT AUTO_INCREMENT PRIMARY KEY,
      seoable_type VARCHAR(40) NOT NULL,
      seoable_id INT NOT NULL,
      meta_title VARCHAR(70),
      meta_description VARCHAR(180),
      meta_keywords VARCHAR(255),
      og_image VARCHAR(500),
      canonical_url VARCHAR(500),
      no_index TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY seoable (seoable_type, seoable_id)
    )`)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS seo_settings (
      id INT PRIMARY KEY,
      site_title VARCHAR(255),
      site_description TEXT,
      meta_keywords VARCHAR(255),
      og_image VARCHAR(500),
      canonical_url VARCHAR(500),
      google_analytics VARCHAR(80),
      search_console VARCHAR(160),
      no_index TINYINT(1) NOT NULL DEFAULT 0
    )`)
  const [settings] = await pool.query('SELECT id FROM seo_settings WHERE id = 1')
  if (!settings.length) {
    const site = defaultSiteSeo()
    await pool.query(
      'INSERT INTO seo_settings (id, site_title, site_description, meta_keywords, og_image, canonical_url, google_analytics, search_console, no_index) VALUES (1, ?, ?, ?, ?, ?, ?, ?, 0)',
      [site.site_title, site.site_description, site.meta_keywords, '', '', '', ''],
    )
  }

  const [users] = await pool.query('SELECT id FROM users LIMIT 1')
  if (!users.length) {
    const email = process.env.ADMIN_EMAIL || 'info@craftoweb.com'
    const password = process.env.ADMIN_PASSWORD || 'Craftoweb#2026'
    const hash = await bcrypt.hash(password, 10)
    await pool.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [process.env.ADMIN_NAME || 'Super Admin', email, hash, 'superadmin'],
    )
  }

  const [postCount] = await pool.query('SELECT COUNT(*) AS n FROM posts')
  if (!postCount[0].n) {
    for (const post of guides) {
      await pool.query(
        'INSERT INTO posts (slug, title, excerpt, quote, body, image, tags, published) VALUES (?, ?, ?, ?, ?, ?, ?, 1)',
        [post.slug, post.title, post.text, post.quote, post.text, post.image, JSON.stringify(post.tags || [])],
      )
    }
  }
  const [serviceCount] = await pool.query('SELECT COUNT(*) AS n FROM services')
  if (!serviceCount[0].n) {
    for (const [index, service] of services.entries()) {
      await pool.query(
        'INSERT INTO services (slug, code, title, blurb, points, timeline, hot, sort_order, published) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)',
        [service.slug, service.code, service.title, service.blurb, JSON.stringify(service.points || []), service.timeline, service.hot ? 1 : 0, index],
      )
    }
  }
  const [reviewCount] = await pool.query('SELECT COUNT(*) AS n FROM testimonials')
  if (!reviewCount[0].n) {
    for (const [index, review] of reviews.entries()) {
      await pool.query(
        'INSERT INTO testimonials (initials, name, role, kind, quote, sort_order, published) VALUES (?, ?, ?, ?, ?, ?, 1)',
        [review.initials, review.name, review.role, review.kind, review.quote, index],
      )
    }
  }
  const [workCount] = await pool.query('SELECT COUNT(*) AS n FROM portfolio')
  if (!workCount[0].n) {
    for (const [index, item] of projects.entries()) {
      await pool.query(
        'INSERT INTO portfolio (slug, title, type, summary, group_name, image, sort_order, published) VALUES (?, ?, ?, ?, ?, ?, ?, 1)',
        [item.slug, item.title, item.type, item.summary, item.group, '', index],
      )
    }
  }
  for (const [table, column] of [['posts', 'points'], ['portfolio', 'points'], ['testimonials', 'points']]) {
    try {
      await pool.query(`ALTER TABLE ${table} ADD COLUMN ${column} TEXT`)
    } catch (error) {
      if (error?.code !== 'ER_DUP_FIELDNAME') throw error
    }
  }
  dbReady = true
  dbError = ''
}

function requireDb(req, res, next) {
  if (!dbReady) return res.status(503).json({ error: dbError })
  next()
}

app.get('/api/health', (req, res) => {
  res.json({ ok: dbReady, error: dbError, store })
})

const uploadDir = path.join(process.cwd(), 'public', 'uploads')
fs.mkdirSync(uploadDir, { recursive: true })
const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase()
      const safe = ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext) ? ext : ''
      cb(null, `${Date.now()}-${Math.random().toString(16).slice(2)}${safe}`)
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.mimetype)) {
      cb(new Error('Upload a JPG, PNG, WEBP or GIF.'))
      return
    }
    cb(null, true)
  },
})

app.post('/api/upload', requireDb, auth(), (req, res) => {
  upload.single('image')(req, res, (error) => {
    if (error) return res.status(400).json({ error: error.message || 'Upload failed.' })
    if (!req.file) return res.status(400).json({ error: 'Choose an image.' })
    res.json({ url: `/uploads/${req.file.filename}` })
  })
})

app.post('/api/auth/login', requireDb, async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase()
  const password = String(req.body.password || '')
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ? LIMIT 1', [email])
  const user = rows[0]
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ error: 'Email or password is wrong.' })
  }
  res.json({
    token: sign(user),
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  })
})

app.get('/api/auth/me', requireDb, auth(), async (req, res) => {
  const [rows] = await pool.query('SELECT id, name, email, role FROM users WHERE id = ?', [req.user.id])
  if (!rows[0]) return res.status(401).json({ error: 'Account not found.' })
  res.json({ user: rows[0] })
})

app.get('/api/content', async (req, res) => {
  if (!dbReady) return res.json({ posts: [], services: [], testimonials: [], portfolio: [], site: defaultSiteSeo() })
  const [posts] = await pool.query('SELECT * FROM posts WHERE published = 1 ORDER BY id DESC')
  const [serviceRows] = await pool.query('SELECT * FROM services WHERE published = 1 ORDER BY sort_order, id')
  const [quotes] = await pool.query('SELECT * FROM testimonials WHERE published = 1 ORDER BY sort_order, id')
  const [work] = await pool.query('SELECT * FROM portfolio WHERE published = 1 ORDER BY sort_order, id')
  const [siteRows] = await pool.query('SELECT * FROM seo_settings WHERE id = 1')
  res.json({
    posts: await attachSeo('posts', posts.map(mapPost)),
    services: await attachSeo('services', serviceRows.map(mapService)),
    testimonials: quotes.map(mapReview),
    portfolio: await attachSeo('portfolio', work.map(mapProject)),
    site: mapSite(siteRows[0]),
  })
})

app.get('/api/settings/seo', requireDb, auth(), async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM seo_settings WHERE id = 1')
  res.json(mapSite(rows[0]))
})

app.put('/api/settings/seo', requireDb, auth(), async (req, res) => {
  const body = req.body || {}
  const site = {
    site_title: String(body.site_title || '').slice(0, 255),
    site_description: String(body.site_description || '').slice(0, 300),
    meta_keywords: String(body.meta_keywords || '').slice(0, 255),
    og_image: String(body.og_image || '').slice(0, 500),
    canonical_url: String(body.canonical_url || '').slice(0, 500),
    google_analytics: String(body.google_analytics || '').slice(0, 80),
    search_console: String(body.search_console || '').slice(0, 160),
    no_index: body.no_index ? 1 : 0,
  }
  const [rows] = await pool.query('SELECT id FROM seo_settings WHERE id = 1')
  const values = [site.site_title, site.site_description, site.meta_keywords, site.og_image, site.canonical_url, site.google_analytics, site.search_console, site.no_index]
  if (rows[0]) {
    await pool.query(
      'UPDATE seo_settings SET site_title=?, site_description=?, meta_keywords=?, og_image=?, canonical_url=?, google_analytics=?, search_console=?, no_index=? WHERE id=1',
      values,
    )
  } else {
    await pool.query(
      'INSERT INTO seo_settings (id, site_title, site_description, meta_keywords, og_image, canonical_url, google_analytics, search_console, no_index) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)',
      values,
    )
  }
  res.json({ ok: true })
})

function listRoute(table, map, order, seoType) {
  app.get(`/api/${table}`, requireDb, auth(), async (req, res) => {
    const [rows] = await pool.query(`SELECT * FROM ${table} ORDER BY ${order}`)
    const mapped = rows.map(map)
    res.json(seoType ? await attachSeo(seoType, mapped) : mapped)
  })
}

listRoute('posts', mapPost, 'id DESC', 'posts')
listRoute('services', mapService, 'sort_order, id', 'services')
listRoute('testimonials', mapReview, 'sort_order, id')
listRoute('portfolio', mapProject, 'sort_order, id', 'portfolio')

app.post('/api/posts', requireDb, auth(), async (req, res) => {
  const body = req.body || {}
  const title = String(body.title || '').trim()
  if (!title) return res.status(400).json({ error: 'Title is required.' })
  const slug = slugify(body.slug || title)
  const [header] = await pool.query(
    'INSERT INTO posts (slug, title, excerpt, quote, body, image, tags, points, published) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [slug, title, body.excerpt || body.text || '', body.quote || '', body.body || '', body.image || '', JSON.stringify(parseJson(body.tags, [])), JSON.stringify(parseJson(body.points, [])), body.published ? 1 : 0],
  )
  await saveSeo('posts', header.insertId, body)
  res.json({ ok: true })
})

app.put('/api/posts/:id', requireDb, auth(), async (req, res) => {
  const body = req.body || {}
  const title = String(body.title || '').trim()
  if (!title) return res.status(400).json({ error: 'Title is required.' })
  await pool.query(
    'UPDATE posts SET slug=?, title=?, excerpt=?, quote=?, body=?, image=?, tags=?, points=?, published=? WHERE id=?',
    [slugify(body.slug || title), title, body.excerpt || body.text || '', body.quote || '', body.body || '', body.image || '', JSON.stringify(parseJson(body.tags, [])), JSON.stringify(parseJson(body.points, [])), body.published ? 1 : 0, req.params.id],
  )
  await saveSeo('posts', req.params.id, body)
  res.json({ ok: true })
})

app.delete('/api/posts/:id', requireDb, auth(), async (req, res) => {
  await pool.query('DELETE FROM posts WHERE id = ?', [req.params.id])
  await deleteSeo('posts', req.params.id)
  res.json({ ok: true })
})

app.post('/api/services', requireDb, auth(), async (req, res) => {
  const body = req.body || {}
  const title = String(body.title || '').trim()
  if (!title) return res.status(400).json({ error: 'Title is required.' })
  const [header] = await pool.query(
    'INSERT INTO services (slug, code, title, blurb, points, timeline, hot, sort_order, published) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [slugify(body.slug || title), body.code || '', title, body.blurb || '', JSON.stringify(parseJson(body.points, [])), body.timeline || '', body.hot ? 1 : 0, Number(body.sort_order || 0), body.published ? 1 : 0],
  )
  await saveSeo('services', header.insertId, body)
  res.json({ ok: true })
})

app.put('/api/services/:id', requireDb, auth(), async (req, res) => {
  const body = req.body || {}
  const title = String(body.title || '').trim()
  if (!title) return res.status(400).json({ error: 'Title is required.' })
  await pool.query(
    'UPDATE services SET slug=?, code=?, title=?, blurb=?, points=?, timeline=?, hot=?, sort_order=?, published=? WHERE id=?',
    [slugify(body.slug || title), body.code || '', title, body.blurb || '', JSON.stringify(parseJson(body.points, [])), body.timeline || '', body.hot ? 1 : 0, Number(body.sort_order || 0), body.published ? 1 : 0, req.params.id],
  )
  await saveSeo('services', req.params.id, body)
  res.json({ ok: true })
})

app.delete('/api/services/:id', requireDb, auth(), async (req, res) => {
  await pool.query('DELETE FROM services WHERE id = ?', [req.params.id])
  await deleteSeo('services', req.params.id)
  res.json({ ok: true })
})

app.post('/api/testimonials', requireDb, auth(), async (req, res) => {
  const body = req.body || {}
  const name = String(body.name || '').trim()
  const quote = String(body.quote || '').trim()
  if (!name || !quote) return res.status(400).json({ error: 'Name and quote are required.' })
  await pool.query(
    'INSERT INTO testimonials (initials, name, role, kind, quote, points, sort_order, published) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [body.initials || name.slice(0, 2).toUpperCase(), name, body.role || '', body.kind || 'Service', quote, JSON.stringify(parseJson(body.points, [])), Number(body.sort_order || 0), body.published ? 1 : 0],
  )
  res.json({ ok: true })
})

app.put('/api/testimonials/:id', requireDb, auth(), async (req, res) => {
  const body = req.body || {}
  await pool.query(
    'UPDATE testimonials SET initials=?, name=?, role=?, kind=?, quote=?, points=?, sort_order=?, published=? WHERE id=?',
    [body.initials || '', body.name || '', body.role || '', body.kind || '', body.quote || '', JSON.stringify(parseJson(body.points, [])), Number(body.sort_order || 0), body.published ? 1 : 0, req.params.id],
  )
  res.json({ ok: true })
})

app.delete('/api/testimonials/:id', requireDb, auth(), async (req, res) => {
  await pool.query('DELETE FROM testimonials WHERE id = ?', [req.params.id])
  res.json({ ok: true })
})

app.post('/api/portfolio', requireDb, auth(), async (req, res) => {
  const body = req.body || {}
  const title = String(body.title || '').trim()
  if (!title) return res.status(400).json({ error: 'Title is required.' })
  const [header] = await pool.query(
    'INSERT INTO portfolio (slug, title, type, summary, group_name, image, points, sort_order, published) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [slugify(body.slug || title), title, body.type || '', body.summary || '', body.group || 'work', body.image || '', JSON.stringify(parseJson(body.points, [])), Number(body.sort_order || 0), body.published ? 1 : 0],
  )
  await saveSeo('portfolio', header.insertId, body)
  res.json({ ok: true })
})

app.put('/api/portfolio/:id', requireDb, auth(), async (req, res) => {
  const body = req.body || {}
  const title = String(body.title || '').trim()
  if (!title) return res.status(400).json({ error: 'Title is required.' })
  await pool.query(
    'UPDATE portfolio SET slug=?, title=?, type=?, summary=?, group_name=?, image=?, points=?, sort_order=?, published=? WHERE id=?',
    [slugify(body.slug || title), title, body.type || '', body.summary || '', body.group || 'work', body.image || '', JSON.stringify(parseJson(body.points, [])), Number(body.sort_order || 0), body.published ? 1 : 0, req.params.id],
  )
  await saveSeo('portfolio', req.params.id, body)
  res.json({ ok: true })
})

app.delete('/api/portfolio/:id', requireDb, auth(), async (req, res) => {
  await pool.query('DELETE FROM portfolio WHERE id = ?', [req.params.id])
  await deleteSeo('portfolio', req.params.id)
  res.json({ ok: true })
})

app.get('/api/users', requireDb, auth(), superOnly, async (req, res) => {
  const [rows] = await pool.query('SELECT id, name, email, role, created_at FROM users ORDER BY id')
  res.json(rows)
})

app.post('/api/users', requireDb, auth(), superOnly, async (req, res) => {
  const name = String(req.body.name || '').trim()
  const email = String(req.body.email || '').trim().toLowerCase()
  const password = String(req.body.password || '')
  const role = req.body.role === 'superadmin' ? 'superadmin' : 'admin'
  if (!name || !email || password.length < 8) {
    return res.status(400).json({ error: 'Name, email and a password of at least 8 characters are required.' })
  }
  const hash = await bcrypt.hash(password, 10)
  try {
    await pool.query('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)', [name, email, hash, role])
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'That email is already used.' })
    throw error
  }
  res.json({ ok: true })
})

app.delete('/api/users/:id', requireDb, auth(), superOnly, async (req, res) => {
  if (Number(req.params.id) === Number(req.user.id)) return res.status(400).json({ error: 'You cannot delete your own login.' })
  await pool.query('DELETE FROM users WHERE id = ?', [req.params.id])
  res.json({ ok: true })
})

app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid request.' })
  console.error(error)
  const status = Number(error.status) || 500
  res.status(status).json({ error: status === 500 ? 'Something went wrong.' : (error.message || 'Request failed.') })
})

function describeDbError(error) {
  const cause = error?.errors?.[0] || error
  const code = cause?.code || error?.code || ''
  const host = process.env.DB_HOST || 'localhost'
  if (code === 'ECONNREFUSED' || code === 'ENOTFOUND' || code === 'ETIMEDOUT') {
    return 'Database is not reachable from this computer. In Hostinger, open Remote MySQL, allow this PC, and set the MySQL hostname.'
  }
  return cause?.sqlMessage || cause?.message || error?.message || code || 'Could not connect to MySQL'
}

setup()
  .then(() => {
    dbReady = true
    console.log('MySQL ready')
  })
  .catch(async (error) => {
    const cause = error?.errors?.[0] || error
    console.error('MySQL connection failed:', cause?.code || error.message)
    pool.query = await createLocalQuery()
    store = 'local'
    dbReady = true
    dbError = ''
    console.log('Dashboard is using a local store on this computer')
  })

app.listen(port, () => {
  console.log(`Craftoweb API on http://localhost:${port}`)
})

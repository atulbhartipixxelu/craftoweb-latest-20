import fs from 'fs'
import path from 'path'
import bcrypt from 'bcryptjs'
import { guides, projects, reviews, services } from '../src/data.js'

const file = path.join(process.cwd(), 'server', 'local-db.json')

function read() {
  if (!fs.existsSync(file)) return null
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

function write(db) {
  fs.writeFileSync(file, JSON.stringify(db))
}

function nextId(db, table) {
  const id = db.seq[table]
  db.seq[table] += 1
  return id
}

function ensureSeo(db) {
  if (!db.seos) db.seos = []
  if (!db.seq.seos) db.seq.seos = 1
  if (!db.seo_settings) {
    db.seo_settings = {
      id: 1,
      site_title: 'Web Design, Development & Marketing | Craftoweb',
      site_description: 'Craftoweb does web design, web development, full stack development, graphic design, SEO and digital marketing.',
      meta_keywords: 'web design, web development, full stack, SEO, digital marketing, graphic design',
      og_image: '',
      canonical_url: '',
      google_analytics: '',
      search_console: '',
      no_index: 0,
    }
  }
}

function byId(rows, id) {
  return rows.find((row) => Number(row.id) === Number(id))
}

export async function createLocalQuery() {
  let db = read()
  if (!db) {
    db = {
      users: [],
      posts: [],
      services: [],
      testimonials: [],
      portfolio: [],
      seq: { users: 1, posts: 1, services: 1, testimonials: 1, portfolio: 1 },
    }
    const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Craftoweb#2026', 10)
    db.users.push({
      id: nextId(db, 'users'),
      name: process.env.ADMIN_NAME || 'Super Admin',
      email: String(process.env.ADMIN_EMAIL || 'info@craftoweb.com').toLowerCase(),
      password_hash: hash,
      role: 'superadmin',
      created_at: new Date().toISOString(),
    })
    for (const post of guides) {
      db.posts.push({
        id: nextId(db, 'posts'),
        slug: post.slug,
        title: post.title,
        excerpt: post.text,
        quote: post.quote,
        body: post.text,
        image: post.image,
        tags: JSON.stringify(post.tags || []),
        published: 1,
      })
    }
    for (const [index, service] of services.entries()) {
      db.services.push({
        id: nextId(db, 'services'),
        slug: service.slug,
        code: service.code,
        title: service.title,
        blurb: service.blurb,
        points: JSON.stringify(service.points || []),
        timeline: service.timeline,
        hot: service.hot ? 1 : 0,
        sort_order: index,
        published: 1,
      })
    }
    for (const [index, review] of reviews.entries()) {
      db.testimonials.push({
        id: nextId(db, 'testimonials'),
        initials: review.initials,
        name: review.name,
        role: review.role,
        kind: review.kind,
        quote: review.quote,
        sort_order: index,
        published: 1,
      })
    }
    for (const [index, item] of projects.entries()) {
      db.portfolio.push({
        id: nextId(db, 'portfolio'),
        slug: item.slug,
        title: item.title,
        type: item.type,
        summary: item.summary,
        group_name: item.group,
        image: '',
        sort_order: index,
        published: 1,
      })
    }
    write(db)
  }
  ensureSeo(db)

  const save = () => write(db)

  return async function query(sql, params = []) {
    const text = sql.replace(/\s+/g, ' ').trim()
    const published = (rows) => rows.filter((row) => Number(row.published) === 1)
    ensureSeo(db)

    if (text.startsWith('SELECT COUNT(*)')) {
      const table = text.match(/FROM (\w+)/)[1]
      return [[{ n: db[table].length }]]
    }
    if (text.startsWith('SELECT id FROM users')) return [[{ id: db.users[0]?.id }].filter((row) => row.id)]
    if (text.startsWith('SELECT * FROM users WHERE email')) {
      const user = db.users.find((row) => row.email === params[0])
      return [[user].filter(Boolean)]
    }
    if (text.startsWith('SELECT id, name, email, role FROM users WHERE id')) {
      const user = byId(db.users, params[0])
      return [user ? [{ id: user.id, name: user.name, email: user.email, role: user.role }] : []]
    }
    if (text.startsWith('SELECT id, name, email, role, created_at FROM users')) {
      return [db.users.map(({ id, name, email, role, created_at }) => ({ id, name, email, role, created_at }))]
    }
    if (text.startsWith('SELECT * FROM posts WHERE published')) return [[...published(db.posts)].sort((a, b) => b.id - a.id)]
    if (text.startsWith('SELECT * FROM posts')) return [[...db.posts].sort((a, b) => b.id - a.id)]
    if (text.startsWith('SELECT * FROM services WHERE published')) return [[...published(db.services)].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id)]
    if (text.startsWith('SELECT * FROM services')) return [[...db.services].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id)]
    if (text.startsWith('SELECT * FROM testimonials WHERE published')) return [[...published(db.testimonials)].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id)]
    if (text.startsWith('SELECT * FROM testimonials')) return [[...db.testimonials].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id)]
    if (text.startsWith('SELECT * FROM portfolio WHERE published')) return [[...published(db.portfolio)].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id)]
    if (text.startsWith('SELECT * FROM portfolio')) return [[...db.portfolio].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id)]

    if (text.startsWith('INSERT INTO posts')) {
      const id = nextId(db, 'posts')
      db.posts.push({ id, slug: params[0], title: params[1], excerpt: params[2], quote: params[3], body: params[4], image: params[5], tags: params[6], points: params[7], published: Number(params[8]) })
      save()
      return [{ insertId: id }]
    }
    if (text.startsWith('UPDATE posts')) {
      const row = byId(db.posts, params[9])
      if (row) Object.assign(row, { slug: params[0], title: params[1], excerpt: params[2], quote: params[3], body: params[4], image: params[5], tags: params[6], points: params[7], published: Number(params[8]) })
      save()
      return [[{ ok: 1 }]]
    }
    if (text.startsWith('DELETE FROM posts')) {
      db.posts = db.posts.filter((row) => Number(row.id) !== Number(params[0]))
      save()
      return [[{ ok: 1 }]]
    }
    if (text.startsWith('INSERT INTO services')) {
      const id = nextId(db, 'services')
      db.services.push({ id, slug: params[0], code: params[1], title: params[2], blurb: params[3], points: params[4], timeline: params[5], hot: Number(params[6]), sort_order: Number(params[7]), published: Number(params[8]) })
      save()
      return [{ insertId: id }]
    }
    if (text.startsWith('UPDATE services')) {
      const row = byId(db.services, params[9])
      if (row) Object.assign(row, { slug: params[0], code: params[1], title: params[2], blurb: params[3], points: params[4], timeline: params[5], hot: Number(params[6]), sort_order: Number(params[7]), published: Number(params[8]) })
      save()
      return [[{ ok: 1 }]]
    }
    if (text.startsWith('DELETE FROM services')) {
      db.services = db.services.filter((row) => Number(row.id) !== Number(params[0]))
      save()
      return [[{ ok: 1 }]]
    }
    if (text.startsWith('INSERT INTO testimonials')) {
      db.testimonials.push({ id: nextId(db, 'testimonials'), initials: params[0], name: params[1], role: params[2], kind: params[3], quote: params[4], points: params[5], sort_order: Number(params[6]), published: Number(params[7]) })
      save()
      return [[{ ok: 1 }]]
    }
    if (text.startsWith('UPDATE testimonials')) {
      const row = byId(db.testimonials, params[8])
      if (row) Object.assign(row, { initials: params[0], name: params[1], role: params[2], kind: params[3], quote: params[4], points: params[5], sort_order: Number(params[6]), published: Number(params[7]) })
      save()
      return [[{ ok: 1 }]]
    }
    if (text.startsWith('DELETE FROM testimonials')) {
      db.testimonials = db.testimonials.filter((row) => Number(row.id) !== Number(params[0]))
      save()
      return [[{ ok: 1 }]]
    }
    if (text.startsWith('INSERT INTO portfolio')) {
      const id = nextId(db, 'portfolio')
      db.portfolio.push({ id, slug: params[0], title: params[1], type: params[2], summary: params[3], group_name: params[4], image: params[5], points: params[6], sort_order: Number(params[7]), published: Number(params[8]) })
      save()
      return [{ insertId: id }]
    }
    if (text.startsWith('UPDATE portfolio')) {
      const row = byId(db.portfolio, params[9])
      if (row) Object.assign(row, { slug: params[0], title: params[1], type: params[2], summary: params[3], group_name: params[4], image: params[5], points: params[6], sort_order: Number(params[7]), published: Number(params[8]) })
      save()
      return [[{ ok: 1 }]]
    }
    if (text.startsWith('DELETE FROM portfolio')) {
      db.portfolio = db.portfolio.filter((row) => Number(row.id) !== Number(params[0]))
      save()
      return [[{ ok: 1 }]]
    }
    if (text.startsWith('INSERT INTO users')) {
      if (db.users.some((row) => row.email === params[1])) {
        const error = new Error('duplicate')
        error.code = 'ER_DUP_ENTRY'
        throw error
      }
      db.users.push({ id: nextId(db, 'users'), name: params[0], email: params[1], password_hash: params[2], role: params[3], created_at: new Date().toISOString() })
      save()
      return [[{ ok: 1 }]]
    }
    if (text.startsWith('SELECT * FROM seos WHERE seoable_type')) {
      return [db.seos.filter((row) => row.seoable_type === params[0])]
    }
    if (text.startsWith('SELECT id FROM seos WHERE seoable_type')) {
      const row = db.seos.find((item) => item.seoable_type === params[0] && Number(item.seoable_id) === Number(params[1]))
      return [row ? [{ id: row.id }] : []]
    }
    if (text.startsWith('UPDATE seos SET')) {
      const row = byId(db.seos, params[6])
      if (row) {
        Object.assign(row, {
          meta_title: params[0],
          meta_description: params[1],
          meta_keywords: params[2],
          og_image: params[3],
          canonical_url: params[4],
          no_index: Number(params[5]),
        })
      }
      save()
      return [{ ok: 1 }]
    }
    if (text.startsWith('INSERT INTO seos')) {
      db.seos.push({
        id: nextId(db, 'seos'),
        seoable_type: params[0],
        seoable_id: Number(params[1]),
        meta_title: params[2],
        meta_description: params[3],
        meta_keywords: params[4],
        og_image: params[5],
        canonical_url: params[6],
        no_index: Number(params[7]),
      })
      save()
      return [{ insertId: db.seq.seos - 1 }]
    }
    if (text.startsWith('DELETE FROM seos')) {
      db.seos = db.seos.filter((row) => !(row.seoable_type === params[0] && Number(row.seoable_id) === Number(params[1])))
      save()
      return [{ ok: 1 }]
    }
    if (text.startsWith('SELECT id FROM seo_settings')) {
      return [db.seo_settings?.id ? [{ id: 1 }] : []]
    }
    if (text.startsWith('SELECT * FROM seo_settings')) {
      return [[db.seo_settings].filter(Boolean)]
    }
    if (text.startsWith('INSERT INTO seo_settings')) {
      db.seo_settings = {
        id: 1,
        site_title: params[0],
        site_description: params[1],
        meta_keywords: params[2],
        og_image: params[3],
        canonical_url: params[4],
        google_analytics: params[5],
        search_console: params[6],
        no_index: Number(params[7] || 0),
      }
      save()
      return [{ insertId: 1 }]
    }
    if (text.startsWith('UPDATE seo_settings')) {
      db.seo_settings = {
        ...db.seo_settings,
        id: 1,
        site_title: params[0],
        site_description: params[1],
        meta_keywords: params[2],
        og_image: params[3],
        canonical_url: params[4],
        google_analytics: params[5],
        search_console: params[6],
        no_index: Number(params[7]),
      }
      save()
      return [{ ok: 1 }]
    }
    if (text.startsWith('DELETE FROM users')) {
      db.users = db.users.filter((row) => Number(row.id) !== Number(params[0]))
      save()
      return [[{ ok: 1 }]]
    }
    throw new Error(`Local store cannot run: ${text.slice(0, 80)}`)
  }
}

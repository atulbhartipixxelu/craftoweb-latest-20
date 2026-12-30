import { createContext, useContext, useEffect, useState } from 'react'
import { guides, projects, reviews, services } from './data'

const DEFAULT_MAP = 'https://www.openstreetmap.org/export/embed.html?bbox=77.12%2C28.52%2C77.32%2C28.70&layer=mapnik'

export function mapEmbedSrc(value, fallback = false) {
  const raw = String(value || '').trim()
  const fromIframe = raw.match(/src=["']([^"']+)["']/i)
  const url = (fromIframe ? fromIframe[1] : raw).replace(/&amp;/g, '&')
  try {
    const parsed = new URL(url)
    const host = parsed.hostname.toLowerCase()
    const path = parsed.pathname
    const google = (host === 'www.google.com' || host === 'google.com' || host === 'maps.google.com') && path.startsWith('/maps')
    const osm = host === 'www.openstreetmap.org' && path.startsWith('/export/embed')
    if (parsed.protocol === 'https:' && (google || osm)) return parsed.toString()
  } catch {
    // A pasted note or a short maps link is not an embed URL.
  }
  return fallback ? DEFAULT_MAP : ''
}

const SiteContent = createContext({
  services,
  guides,
  reviews,
  projects,
  site: null,
  contact: null,
  social: null,
  ready: false,
})

export function SiteContentProvider({ children }) {
  const [data, setData] = useState({
    services,
    guides,
    reviews,
    projects,
    site: null,
    contact: null,
    social: null,
    ready: false,
  })

  useEffect(() => {
    let ignore = false
    const apiBase = import.meta.env.VITE_API_URL || ''
    fetch(`${apiBase}/api/content`)
      .then((response) => {
        if (!response.ok) throw new Error(`Content request failed (${response.status})`)
        return response.json()
      })
      .then((json) => {
        if (ignore || !json) return
        setData({
          services: json.services?.length ? json.services : services,
          guides: json.posts?.length ? json.posts : guides,
          reviews: json.testimonials?.length ? json.testimonials : reviews,
          projects: json.portfolio?.length ? json.portfolio : projects,
          site: json.site || null,
          contact: json.contact || null,
          social: Array.isArray(json.social) ? json.social : null,
          ready: true,
        })
      })
      .catch(() => {
        if (!ignore) setData((current) => ({ ...current, ready: true }))
      })
    return () => {
      ignore = true
    }
  }, [])

  return <SiteContent.Provider value={data}>{children}</SiteContent.Provider>
}

export function useSiteContent() {
  return useContext(SiteContent)
}

import { createContext, useContext, useEffect, useState } from 'react'
import { guides, projects, reviews, services } from './data'

const SiteContent = createContext({
  services,
  guides,
  reviews,
  projects,
  site: null,
  ready: false,
})

export function SiteContentProvider({ children }) {
  const [data, setData] = useState({
    services,
    guides,
    reviews,
    projects,
    site: null,
    ready: false,
  })

  useEffect(() => {
    let ignore = false
    fetch('/api/content')
      .then((response) => (response.ok ? response.json() : null))
      .then((json) => {
        if (ignore || !json) return
        setData({
          services: json.services?.length ? json.services : services,
          guides: json.posts?.length ? json.posts : guides,
          reviews: json.testimonials?.length ? json.testimonials : reviews,
          projects: json.portfolio?.length ? json.portfolio : projects,
          site: json.site || null,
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

import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useSiteContent } from '../content'

function tag(selector, create) {
  let node = document.head.querySelector(selector)
  if (!node) {
    node = create()
    document.head.appendChild(node)
  }
  return node
}

function setMeta(name, content, attr = 'name') {
  const selector = `meta[${attr}="${name}"]`
  if (!content) {
    document.head.querySelector(selector)?.remove()
    return
  }
  const node = tag(selector, () => {
    const meta = document.createElement('meta')
    meta.setAttribute(attr, name)
    return meta
  })
  node.setAttribute('content', content)
}

function setCanonical(href) {
  if (!href) {
    document.head.querySelector('link[rel="canonical"]')?.remove()
    return
  }
  const node = tag('link[rel="canonical"]', () => {
    const link = document.createElement('link')
    link.rel = 'canonical'
    return link
  })
  node.href = href
}

export default function SeoHead() {
  const { pathname } = useLocation()
  const { guides, services, projects, site } = useSiteContent()

  useEffect(() => {
    const slug = pathname.split('/').filter(Boolean).at(-1)
    const item = pathname.startsWith('/guides/')
      ? guides.find((entry) => entry.slug === slug)
      : pathname.startsWith('/services/')
        ? services.find((entry) => entry.slug === slug)
        : pathname.startsWith('/case-studies/')
          ? projects.find((entry) => entry.slug === slug)
          : null
    const seo = item?.seo
    const title = seo?.meta_title || (pathname === '/' ? site?.site_title : '')
    const description = seo?.meta_description || (!item ? site?.site_description : '') || site?.site_description || ''
    if (title) document.title = title
    setMeta('description', description)
    setMeta('keywords', seo?.meta_keywords || site?.meta_keywords || '')
    setMeta('robots', seo?.no_index || site?.no_index ? 'noindex, nofollow' : '')
    setMeta('og:title', title || document.title, 'property')
    setMeta('og:description', description, 'property')
    setMeta('og:image', seo?.og_image || site?.og_image || '', 'property')
    setCanonical(seo?.canonical_url || (pathname === '/' ? site?.canonical_url : ''))
    setMeta('google-site-verification', site?.search_console || '')

    const ga = site?.google_analytics || ''
    let script = document.getElementById('craftoweb-ga')
    if (ga && !script) {
      script = document.createElement('script')
      script.id = 'craftoweb-ga'
      script.async = true
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga)}`
      document.head.appendChild(script)
      const inline = document.createElement('script')
      inline.id = 'craftoweb-ga-inline'
      inline.text = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga.replace(/'/g, '')}');`
      document.head.appendChild(inline)
    }
  }, [pathname, guides, services, projects, site])

  return null
}

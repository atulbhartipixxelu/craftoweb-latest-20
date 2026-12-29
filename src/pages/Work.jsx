import { useEffect, useRef, useState } from 'react'
import { useSiteContent } from '../content'
import { Link } from 'react-router-dom'
import { servicePath } from '../data'
import { workShots, useTitle } from '../components/Shared'
import PortfolioBanner from './PortfolioBanner'
import './Work.css'
import './PortfolioServices.css'

const previewCount = 6

function ProjectArrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 203 203" fill="currentColor">
      <path d="M184.391 0H6.133C2.743 0 0 2.743 0 6.133V12.495C0 15.885 2.743 18.628 6.133 18.628H157.174C162.621 18.628 165.364 25.218 161.497 29.084L5.333 185.229C2.933 187.629 2.933 191.496 5.333 193.896L9.847 198.41C12.247 200.81 16.114 200.81 18.513 198.41L173.935 42.969C177.801 39.103 184.391 41.846 184.391 47.293V196.886C184.391 200.276 187.134 203.019 190.524 203.019H196.886C200.276 203.019 203.019 200.276 203.019 196.886V6.133C203.019 2.743 200.276 0 196.886 0H184.391Z" />
    </svg>
  )
}

// Clip six fills the still-image slot in the original Mowa gallery.
const previewOrder = [1, 2, 6, 3, 4, 5]

function ProjectPreview({ project, index }) {
  const player = useRef(null)
  const poster = project.image || workShots[project.type] || '/studio/web-design.jpg'
  const video = '/work/mowa-' + previewOrder[index % previewOrder.length] + '.mp4'

  useEffect(() => {
    const element = player.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    function sync() {
      if (visible && !document.hidden && !reduced.matches) {
        element.muted = true
        element.play().catch(() => {}) // Leave the poster visible if autoplay is blocked.
      } else element.pause()
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    observer.observe(element)
    reduced.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      reduced.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
      element.pause()
    }
  }, [video])

  return (
    <div className="work-preview">
      <video ref={player} src={video} muted loop playsInline preload="metadata" poster={poster} aria-hidden="true" />
    </div>
  )
}

function PortfolioReel() {
  const video = useRef(null)
  const [paused, setPaused] = useState(true)

  function followPointer(event) {
    if (event.pointerType !== 'mouse') return
    const button = event.currentTarget
    const rect = button.getBoundingClientRect()
    button.style.setProperty('--x', Math.max(36, Math.min(rect.width - 36, event.clientX - rect.left)) + 'px')
    button.style.setProperty('--y', Math.max(36, Math.min(rect.height - 36, event.clientY - rect.top)) + 'px')
  }

  function togglePlayback() {
    const player = video.current
    if (player.paused) player.play().catch(() => setPaused(player.paused))
    else player.pause()
  }

  return (
    <section id="showreel" className="work-reel" aria-label="Ideas in Motion">
      <div className="work-reel-lines" aria-hidden="true">
        {['black', 'grey'].map(tone => (
          <div key={tone} className={`work-reel-line work-reel-${tone}`}>
            {[0, 1, 2, 3].map(i => <span key={i}>Ideas in Motion.</span>)}
          </div>
        ))}
      </div>
      <div className="work-reel-player">
        <video ref={video} autoPlay muted loop playsInline poster="/portfolio-reel.jpg"
          onPlay={() => setPaused(false)} onPause={() => setPaused(true)}
          src="/portfolio-reel.mp4" aria-label="Product design showreel" />
        <button type="button" className="work-reel-toggle"
          aria-label={paused ? 'Play showreel' : 'Pause showreel'}
          onPointerEnter={followPointer} onPointerMove={followPointer} onClick={togglePlayback}>
          <span aria-hidden="true">
            <svg width="56%" height="56%" viewBox="0 0 32 32" fill="currentColor">
              {paused ? (
                <path d="M6 7Q6 2 11 4.5L27 13Q31 16 27 19L11 27.5Q6 30 6 25Z" />
              ) : (
                <>
                  <rect x="5" y="4" width="9" height="24" rx="4" />
                  <rect x="18" y="4" width="9" height="24" rx="4" />
                </>
              )}
            </svg>
          </span>
        </button>
      </div>
    </section>
  )
}

const servicePreviews = {
  'fullstack-development': ['fullstack', 'React', 'APIs', 'Databases'],
  'web-development': ['web-development', 'Websites', 'CMS', 'Web apps'],
  'web-design': ['web-design', 'Wireframes', 'UI design', 'Prototypes'],
  'graphic-design': ['graphic-design', 'Logos', 'Brand identity', 'Print'],
  seo: ['seo', 'Technical SEO', 'Content', 'Site speed'],
  'digital-marketing': ['marketing', 'Campaigns', 'Social media', 'Analytics'],
}

function positionFill(event) {
  const link = event.currentTarget
  const rect = link.getBoundingClientRect()
  const x = event.clientX - rect.left
  const y = event.clientY - rect.top
  const radius = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y))
  link.style.setProperty('--origin-x', x + 'px')
  link.style.setProperty('--origin-y', y + 'px')
  link.style.setProperty('--radius', Math.ceil(radius) + 'px')
}

function PortfolioServices() {
  const { services } = useSiteContent()
  return (
    <section className="portfolio-services" id="services" aria-labelledby="portfolio-services-title">
      <div className="ps-intro">
        <div>
          <p>Services</p>
          <h2 id="portfolio-services-title">One team.<br />Every step<span>.</span></h2>
        </div>
        <div className="ps-summary">
          <p>From the first wireframe to your launch campaign, our designers, developers and marketers work together. Explore what each service brings to your project.</p>
          <Link to="/our-services">All services <ProjectArrow /></Link>
        </div>
      </div>
      <ol>
        {services.map((service, index) => {
          const [image, ...tags] = servicePreviews[service.slug] || ['web-design', service.code]
          return (
            <li key={service.slug}>
              <Link className="ps-row" to={servicePath(service)}
                onPointerEnter={positionFill} onPointerLeave={positionFill}>
                <div className="ps-number" aria-hidden="true">
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <img loading="lazy" alt="" src={service.image || '/studio/' + image + '.jpg'} />
                </div>
                <h3>{service.title}</h3>
                <div className="ps-detail">
                  <p>{service.blurb}</p>
                  <div>{tags.filter(Boolean).map(tag => <span key={tag}>{tag}</span>)}</div>
                </div>
                <span className="ps-arrow"><ProjectArrow /></span>
              </Link>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export default function Work() {
  useTitle('Our Work | Websites, Design & Growth')
  const { projects: work } = useSiteContent()
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  const [compact, setCompact] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const categories = [...new Set(work.map(item => item.type).filter(Boolean))]
  const active = categories.includes(filter) ? filter : 'All'
  const terms = query.trim().toLowerCase().split(/\s+/)
  const results = work.filter(item => {
    const text = [item.title, item.type, item.summary, item.tag].join(' ').toLowerCase()
    return terms.every(term => text.includes(term))
  })
  const matches = active === 'All' ? results : results.filter(item => item.type === active)
  const visible = expanded ? matches : matches.slice(0, previewCount)

  return (
    <>
      <PortfolioBanner />
      <section className="work-projects" id="projects" aria-labelledby="projects-heading">
        <div className="work-index">
          <div className="work-index-mark">
            <svg aria-hidden="true" viewBox="-30 -30 60 60" fill="currentColor">
              {Array.from({ length: 12 }, (_, i) => (
                <ellipse key={i} cy="-16" rx="4" ry="13" transform={'rotate(' + i * 30 + ')'} />
              ))}
            </svg>
            Craftoweb / Portfolio
          </div>
          <h2 id="projects-heading">Projects<span>.</span></h2>
          <div className="work-search" role="search">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="10.5" cy="10.5" r="7.5" /><path d="M16 16l5 5" />
            </svg>
            <input type="search" aria-label="Search projects" placeholder="Search projects…"
              value={query} onChange={event => { setQuery(event.target.value); setExpanded(false) }} />
          </div>
        <div className="work-categories" role="group" aria-label="Filter projects by category">
          {['All', ...categories].map(type => (
            <button key={type} type="button" aria-pressed={active === type}
              onClick={() => { setFilter(type); setExpanded(false) }}>
              {type === 'All' ? 'All projects' : type}
              <small>{type === 'All' ? results.length : results.filter(item => item.type === type).length}</small>
            </button>
          ))}
        </div>
        </div>
        <div className="work-results">
          <div className="work-toolbar">
            <span role="status">{matches.length} {matches.length === 1 ? 'project' : 'projects'}</span>
            <div role="group" aria-label="Project layout">
              <button aria-label="Grid view" aria-pressed={!compact} onClick={() => setCompact(false)}>
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 2h6v6H2zM12 2h6v6h-6zM2 12h6v6H2zM12 12h6v6h-6z" /></svg>
              </button>
              <button aria-label="List view" aria-pressed={compact} onClick={() => setCompact(true)}>
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M1 3h18v2H1zM1 9h18v2H1zM1 15h18v2H1z" /></svg>
              </button>
            </div>
          </div>
        <div className={compact ? 'work-gallery is-list' : 'work-gallery'}>
          {visible.map(project => (
            <Link key={project.slug} to={'/case-studies/' + project.slug} className="work-tile">
              <ProjectPreview project={project} index={work.indexOf(project)} />
              <div className="work-caption">
                <small>{project.group === 'concept' && 'Concept · '}{project.type}</small>
                <h3>{project.title}</h3>
                <span><ProjectArrow /></span>
              </div>
            </Link>
          ))}
          {!matches.length && (
            <div className="work-empty">
              <h3>No matching projects</h3>
              <button type="button" onClick={() => { setQuery(''); setFilter('All'); setExpanded(false) }}>
                Show all projects
              </button>
            </div>
          )}
        </div>
        <div className="work-actions">
          {matches.length > previewCount && !expanded && (
            <button type="button" onClick={() => setExpanded(true)}>Show more <ProjectArrow /></button>
          )}
          <a href="#showreel">Watch showreel <ProjectArrow /></a>
        </div>
        </div>
      </section>
      <PortfolioReel />
      <PortfolioServices />
    </>
  )
}

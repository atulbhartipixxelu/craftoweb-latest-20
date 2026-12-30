import { useEffect, useRef } from 'react'
import { useSiteContent } from '../content'
import { Link } from 'react-router-dom'
import { servicePath } from '../data'
import './ServiceColors.css'
import './Manifesto.css'

function smooth(value) {
  const x = Math.min(1, Math.max(0, value))
  return x * x * (3 - 2 * x)
}

export default function Manifesto() {
  const { services } = useSiteContent()
  const root = useRef(null)

  useEffect(() => {
    const section = root.current
    const pin = section.firstElementChild
    const slides = [...pin.children]
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0

    function paint() {
      frame = 0
      if (reduced.matches) return
      const { top, height } = section.getBoundingClientRect()
      const progress = Math.min(1, Math.max(0, -top / Math.max(1, height - pin.offsetHeight)))
      const position = progress * (slides.length - .4) - .3
      slides.forEach((slide, i) => {
        const distance = position - i
        const entering = i === 0 ? 1 : smooth((distance + .75) * 2)
        const leaving = i === slides.length - 1 ? 0 : smooth((distance - .25) * 2)
        slide.hidden = entering === 0 || leaving === 1
        if (slide.hidden) return
        slide.style.setProperty('--in', entering)
        slide.style.setProperty('--out', leaving)
        slide.style.setProperty('--travel', distance)
      })
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint)
    }
    paint()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    reduced.addEventListener('change', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      reduced.removeEventListener('change', schedule)
    }
  }, [services])

  return (
    <section id="services" ref={root} className="cw-manifesto" aria-label="Craftoweb services"
      style={{ '--length': (services.length + 1) * 90 + 'svh' }}>
      <div className="mf-pin">
        {[{ title: 'Craftoweb Services', slug: 'intro', path: '/our-services' }, ...services].map(service => {
          const { title, slug } = service
          const words = title.trim().split(/\s+/)
          const end = words.pop()
          return (
            <div key={slug} className="mf-scene service-palette" data-service={slug}>
              <div className="mf-roll" aria-hidden="true">
                {[end, words.join(' ') || end, end].map((line, i) => <div key={i}>{line}</div>)}
              </div>
              <div className="mf-content">
                <h2>
                  {words.length > 0 && <span><b>{words.join(' ')}</b></span>}
                  <span><b>{end}</b></span>
                </h2>
                <Link className="btn" to={servicePath(service)}
                  aria-label={slug === 'intro' ? 'All services' : 'View ' + title}>
                  {slug === 'intro' ? 'All services' : 'View service'} <span aria-hidden="true">&#8599;</span>
                </Link>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

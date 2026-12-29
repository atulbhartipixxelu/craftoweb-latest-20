import { useEffect, useRef, useState } from 'react'
import './PortfolioBanner.css'
import LiquidBackdrop from './LiquidBackdrop'

const zones = [
  ['French Guiana', 'America/Cayenne'],
  ['Martinique', 'America/Martinique'],
  ['Guadeloupe', 'America/Guadeloupe'],
  ['Réunion', 'Indian/Reunion'],
  ['Occitanie', 'Europe/Paris'],
].map(([city, timeZone]) => [city, new Intl.DateTimeFormat('en-GB', {
  timeZone, hour: '2-digit', minute: '2-digit',
})])

function WorldTimes() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000)
    return () => clearInterval(timer)
  }, [])
  return (
    <div className="folio-times">
      {zones.map(([city, clock]) => (
        <span key={city}>{city} <time>{clock.format(now)}</time></span>
      ))}
    </div>
  )
}

// Custom display lettering for the second line.
const letters = {
  C: [79, 'M78 0V48C52 47 41 13 24 37C14 55 53 71 78 46V92C-25 139 -18 -10 39 3Q68 9 78 0Z'],
  R: [82, 'M0 1C23 9 67 -14 76 17Q82 41 43 46C84 40 59 84 82 99C22 105 54 40 30 55Q14 67 35 99H1Q-1 85 4 53Q8 27 0 1ZM22 21Q43 58 59 22Q52 14 22 21Z'],
  E: [69, 'M0 2Q33 6 68 0V40Q47 27 17 23Q31 50 54 39Q44 70 19 56Q26 83 68 56Q71 105 28 99C-9 96 10 38 0 2Z'],
  A: [85, 'M0 99Q18 62 28 0Q54 6 79 0Q64 39 85 99H47Q45 58 29 60Q18 63 30 99ZM24 45Q46 48 58 43Q40 36 36 19Z'],
  T: [83, 'M0 46Q-2 4 13 2Q41 6 82 0Q86 72 52 27Q60 57 65 99H17Q21 48 31 26Q15 50 0 46Z'],
  I: [47, 'M1 1H46Q28 17 42 64Q50 83 46 99H2Q15 77 4 45Q-3 19 1 1Z'],
  V: [89, 'M0 1H45Q23 27 47 74Q65 28 51 1H89Q72 30 58 99H25Q4 51 0 1Z'],
  Y: [98, 'M0 2H37Q30 28 64 42Q43 23 50 2H94Q107 56 61 59Q74 65 85 99H32Q58 61 20 48Q-1 42 0 2Z'],
}

function Lettering() {
  let x = 0
  return (
    <svg className="folio-script" viewBox="-4 -4 816 110" fill="currentColor" fillRule="evenodd">
      {Array.from('CREATIVITY', (letter, i) => {
        const [width, path] = letters[letter]
        const start = x
        x += width + 5
        return <path key={i} d={path} transform={'translate(' + start + ' 0)'} />
      })}
    </svg>
  )
}

export default function PortfolioBanner() {
  const root = useRef(null)
  const movie = useRef(null)
  useEffect(() => {
    const section = root.current
    const video = movie.current
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let playing = false
    const clamp = value => Math.max(0, Math.min(1, value))
    function update() {
      frame = 0
      const box = section.getBoundingClientRect()
      const height = section.firstElementChild.offsetHeight
      const progress = clamp((section.offsetTop - box.top) / Math.max(1, box.height - height))
      const zoom = reduced.matches ? 0 : clamp(progress / .54)
      const size = video.parentElement.offsetWidth
      const scale = 1 + zoom ** 2 * (Math.max(box.width, height) / size * 1.1 - 1)
      section.style.setProperty('--zoom', scale)
      section.style.setProperty('--shift', zoom)
      section.style.setProperty('--shade', clamp((progress - .4) * 4) * .65)
      section.style.setProperty('--reveal', clamp((progress - .53) * 4))
      const active = !reduced.matches && !document.hidden && box.bottom > 0 && box.top < innerHeight
      if (playing !== active) {
        playing = active
        if (active) video.play().catch(() => {})
        else video.pause()
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    document.addEventListener('visibilitychange', schedule)
    reduced.addEventListener('change', schedule)
    return () => {
      cancelAnimationFrame(frame)
      video.pause()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      document.removeEventListener('visibilitychange', schedule)
      reduced.removeEventListener('change', schedule)
    }
  }, [])

  function tilt(event) {
    if (event.pointerType !== 'mouse') return
    const style = event.currentTarget.style
    style.setProperty('--rx', (0.5 - event.clientY / innerHeight) * 10 + 'deg')
    style.setProperty('--ry', (event.clientX / innerWidth - .5) * 10 + 'deg')
  }

  return (
    <section className="folio-banner" ref={root} aria-label="Craftoweb portfolio">
      <div className="folio-scene" onPointerMove={tilt}>
        <LiquidBackdrop />
        <h1 aria-label="The communications agency where tech meets creativity">
          <span className="folio-banner-caption">The communications agency where</span>
          <svg className="folio-type" viewBox="0 0 960 112" aria-hidden="true">
            <text x="0" y="103" textLength="344" lengthAdjust="spacingAndGlyphs">TECH</text>
            <text x="520" y="103" textLength="438" lengthAdjust="spacingAndGlyphs">MEETS</text>
          </svg>
          <Lettering />
          <span className="folio-star" aria-hidden="true" />
        </h1>
        <WorldTimes />
        <div className="folio-stack">
          <video ref={movie} src="/work/banner.mp4" poster="/work/banner.webp" muted loop playsInline aria-hidden="true" />
        </div>
        <p className="folio-statement">At <em>Craftoweb</em>, we bring design, development and digital marketing together to build <em>brands and websites</em> that work.</p>
      </div>
    </section>
  )
}

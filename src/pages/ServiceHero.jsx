import './ServiceColors.css'
import { useEffect, useRef } from 'react'
import styles from './ServiceHero.module.css'

// Vary the spacing and thickness of each contour along the same curved grid.
function contour(i, edge, ripple) {
  const y = i * 16
  const wave = (phase) => Math.sin(i * .29 + phase)
  const points = [0, 105, 205, 325, 425, 520, 658, 800, 930, 1040].map((x, j) => {
    const offset = [0, 20, 49, -44, 46, -58, 57, -18, 15, 0][j]
    const h = y + offset * wave(j * .6) + edge * (5 + 3 * Math.sin(j * 1.7 + i * .42))
    if (!ripple) return [x, h]
    const dx = x - ripple.x
    const dy = h - ripple.y
    const distance = Math.sqrt(dx * dx + dy * dy)
    const falloff = Math.exp(-distance * distance / 48000)
    const lift = 24 * ripple.strength * falloff * Math.cos(distance / 51 - ripple.phase)
    return [x, Math.round((h + lift) * 100) / 100]
  })
  if (edge) points.reverse()
  return points.map(([x, h], k) => {
    if (!k) return (edge ? 'L' : 'M') + x + ' ' + h
    const [prev, height] = points[k - 1]
    const mid = (prev + x) / 2
    return 'C' + [mid, height, mid, h, x, h].join(' ')
  }).join('')
}

function drawStripes(ripple) {
  return Array.from({ length: 34 }, (_, n) =>
    contour(n - 5, 0, ripple) + contour(n - 5, 1, ripple) + 'Z'
  ).join('')
}

const stripes = drawStripes()

export default function ServiceHero({ service }) {
  const lines = useRef(null)

  useEffect(() => {
    const path = lines.current
    const svg = path.ownerSVGElement
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const ripple = { x: 0, y: 0, strength: 0, phase: 0 }
    let target, frame, lastMove, previous

    function animate(now) {
      const idle = Math.max(0, now - lastMove - 120)
      if (idle >= 1650 || reduced.matches) {
        path.setAttribute('d', stripes)
        frame = null
        return
      }
      const dt = Math.max(0, Math.min(50, now - previous))
      previous = now
      const ease = 1 - Math.exp(-dt / 120)
      ripple.x += (target.x - ripple.x) * ease
      ripple.y += (target.y - ripple.y) * ease
      ripple.phase += dt * .0048
      ripple.strength += (Math.exp(-idle / 300) - ripple.strength) * ease
      path.setAttribute('d', drawStripes(ripple))
      frame = requestAnimationFrame(animate)
    }

    function move(event) {
      if (reduced.matches) return
      const matrix = svg.getScreenCTM()
      if (!matrix) return
      target = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
      lastMove = performance.now()
      if (frame != null) return
      Object.assign(ripple, { x: target.x, y: target.y, phase: 0, strength: 0 })
      previous = lastMove
      frame = requestAnimationFrame(animate)
    }

    svg.addEventListener('pointermove', move)
    return () => {
      svg.removeEventListener('pointermove', move)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <section className={styles.banner + ' service-palette'} data-service={service.slug} aria-label={service.title}>
      <svg preserveAspectRatio="xMidYMid slice" viewBox="0 0 1040 382" aria-hidden="true">
        <path ref={lines} fill="var(--wave-color)" d={stripes} />
      </svg>
      <div className={styles.marquee} aria-hidden="true">
        <span>{service.title}</span>
        <span>{service.title}</span>
      </div>
      <h1 className={styles.title}>{service.title}</h1>
    </section>
  )
}

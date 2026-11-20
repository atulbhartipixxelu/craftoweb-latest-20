import { useEffect, useRef } from 'react'

function gridSize(width) {
  return width < 1000 ? { cols: 54, rows: 24, fps: 30 } : { cols: 110, rows: 46, fps: 60 }
}

function palette(cols, rows) {
  return Array.from({ length: rows }, (_, row) => {
    const depth = 1 - row / rows
    const light = 46 + 10 * depth
    const alpha = 0.35 + 0.5 * depth
    return Array.from(
      { length: cols },
      (_, col) => `hsla(${Math.round(36 + (col / cols) * 14)}, 92%, ${Math.round(light)}%, ${alpha.toFixed(3)})`,
    )
  })
}

export default function HeroWave() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return undefined

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let time = 0
    let last = 0
    let mx = 0.5
    let my = 0.5
    let visible = true
    let spec = gridSize(window.innerWidth)
    let colors = palette(spec.cols, spec.rows)
    let raf = 0

    const resize = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.max(1, Math.floor(width * ratio))
      canvas.height = Math.max(1, Math.floor(height * ratio))
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      const next = gridSize(window.innerWidth)
      if (next.cols !== spec.cols) {
        spec = next
        colors = palette(spec.cols, spec.rows)
      }
    }

    const draw = () => {
      const { cols, rows } = spec
      ctx.clearRect(0, 0, width, height)
      const horizon = 0.3 * height
      const spread = 0.5 * width
      const step = (cols - 1) / 40
      for (let row = 0; row < rows; row += 1) {
        const depth = 2.6 + 0.4 * row * (46 / rows)
        const size = 0.9 + (1 - row / rows) * 2.2
        const rowColors = colors[row]
        for (let col = 0; col < cols; col += 1) {
          const xIndex = col / step - 20
          const wave =
            0.55 * Math.sin(0.32 * xIndex + 2 * time + 0.45 * depth) +
            0.5 * Math.cos(0.5 * depth - 1.3 * time + 0.1 * xIndex) +
            Math.sin((xIndex - (mx - 0.5) * 30) * 0.18) * (0.35 + 0.4 * my)
          const x = width / 2 + (xIndex * spread) / depth
          const y = horizon + ((3.2 - wave) * spread) / depth
          if (x < -10 || x > width + 10 || y > height + 10) continue
          ctx.fillStyle = rowColors[col]
          ctx.fillRect(x, y, size, size)
        }
      }
    }

    const frame = (now) => {
      const seconds = now / 1000
      if (!last) last = seconds
      if (visible && !document.hidden) {
        const minStep = 1 / spec.fps
        if (!(spec.fps < 60 && seconds - last < minStep - 0.004)) {
          const delta = seconds - last > 0.5 ? minStep : seconds - last
          time += delta * 0.72
          last = seconds
          draw()
        }
      }
      raf = requestAnimationFrame(frame)
    }

    const onMove = (event) => {
      mx = event.clientX / window.innerWidth
      my = event.clientY / window.innerHeight
    }

    resize()
    draw()
    window.addEventListener('resize', resize)
    window.addEventListener('mousemove', onMove)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    observer.observe(canvas)
    if (!reduce) raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMove)
      observer.disconnect()
    }
  }, [])

  return <canvas ref={ref} className="hero-wave" aria-hidden="true" />
}

import { useEffect, useRef } from 'react'

// Draw translucent folds along opposite edges, leaving the headline on white.
function ribbon(ctx, time, color, pointer, flip) {
  ctx.save()
  if (flip) ctx.transform(-1, 0, 0, -1, 1, 1)
  const px = flip ? 1 - pointer.x : pointer.x
  const py = flip ? 1 - pointer.y : pointer.y
  const bend = Math.sin(time * .72)
  const drift = Math.cos(time * .53)
  const wash = ctx.createLinearGradient(0, 0, .78, .46)
  wash.addColorStop(0, color + '.13)')
  wash.addColorStop(.46, color + '.055)')
  wash.addColorStop(1, color + '0)')
  ctx.fillStyle = wash
  for (let i = 0; i < 7; i++) {
    const k = i / 6
    const wave = Math.sin(time + k * 2.6)
    ctx.beginPath()
    ctx.moveTo(-.1, -.1)
    ctx.lineTo(-.1, .62 + .21 * bend + .19 * k)
    ctx.bezierCurveTo(
      .18 + .12 * drift, .53 + .12 * wave + .16 * (py - .5),
      .04 + .18 * k + .09 * (px - .5), .07 + .1 * bend,
      .36 + .09 * wave, .17 + .08 * drift - .11 * k
    )
    ctx.bezierCurveTo(.58, .28 + .09 * wave, .76 + .12 * bend, -.08, 1.1, -.12)
    ctx.closePath()
    ctx.globalAlpha = .42
    ctx.fill()
    ctx.lineWidth = .002 + .009 * (1 - k)
    ctx.strokeStyle = i % 3 === 0 ? '#ffffff' : color + '.085)'
    ctx.stroke()
  }
  ctx.restore()
}

export default function LiquidBackdrop() {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const scene = canvas.parentElement
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = { x: .5, y: .5 }
    const target = { ...pointer }
    let frame, last = 0, time = 0, visible = false

    function paint() {
      ctx.clearRect(0, 0, 1, 1)
      ribbon(ctx, time, 'rgba(121, 80, 232,', pointer, false)
      ribbon(ctx, time * .87 + 2, 'rgba(166, 137, 255,', pointer, true)
    }

    function tick(now) {
      if (now - last >= 1000 / 30) {
        time += Math.min(now - last, 60) * .00052
        last = now
        pointer.x += (target.x - pointer.x) * .08
        pointer.y += (target.y - pointer.y) * .08
        paint()
      }
      frame = requestAnimationFrame(tick)
    }

    function sync() {
      cancelAnimationFrame(frame)
      if (visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(tick)
    }

    function move(event) {
      const box = canvas.getBoundingClientRect()
      target.x = (event.clientX - box.left) / box.width
      target.y = (event.clientY - box.top) / box.height
    }

    const resize = new ResizeObserver(() => {
      canvas.width = Math.min(canvas.clientWidth, 1600)
      canvas.height = Math.min(canvas.clientHeight, 1000)
      ctx.setTransform(canvas.width, 0, 0, canvas.height, 0, 0)
      paint()
    })
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    resize.observe(canvas)
    observer.observe(canvas)
    scene.addEventListener('pointermove', move)
    document.addEventListener('visibilitychange', sync)
    motion.addEventListener('change', sync)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      observer.disconnect()
      scene.removeEventListener('pointermove', move)
      document.removeEventListener('visibilitychange', sync)
      motion.removeEventListener('change', sync)
    }
  }, [])

  return <canvas className="folio-liquid" aria-hidden="true" ref={ref} />
}

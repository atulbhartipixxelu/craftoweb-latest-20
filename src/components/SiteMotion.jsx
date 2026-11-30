import { useEffect } from 'react'

function canScrollInside(start, delta) {
  let node = start
  while (node && node !== document.body && node !== document.documentElement) {
    const style = window.getComputedStyle(node)
    const overflow = `${style.overflowY} ${style.overflow}`
    if ((overflow.includes('auto') || overflow.includes('scroll')) && node.scrollHeight > node.clientHeight + 2) {
      const atTop = node.scrollTop <= 0 && delta < 0
      const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 2 && delta > 0
      if (!atTop && !atBottom) return true
    }
    node = node.parentElement
  }
  return false
}

export default function SiteMotion() {
  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduce) return undefined

    const root = document.documentElement
    let frame = 0
    let current = window.scrollY
    let target = current
    let smoothing = false
    let ownedAt = 0

    const maxScroll = () => Math.max(0, root.scrollHeight - window.innerHeight)

    const draw = () => {
      if (smoothing) {
        current += (target - current) * 0.22
        if (Math.abs(target - current) < 0.5) {
          current = target
          smoothing = false
          root.classList.remove('is-smoothing')
        }
        ownedAt = performance.now()
        window.scrollTo(0, current)
      }
      frame = requestAnimationFrame(draw)
    }

    const onWheel = (event) => {
      if (event.ctrlKey || event.metaKey) return
      if (!(event.target instanceof Element) || canScrollInside(event.target, event.deltaY)) return
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1
      event.preventDefault()
      target = Math.min(maxScroll(), Math.max(0, target + event.deltaY * unit))
      if (!smoothing) {
        current = window.scrollY
        smoothing = true
        root.classList.add('is-smoothing')
      }
    }

    const onScroll = () => {
      if (performance.now() - ownedAt < 90) return
      current = window.scrollY
      target = current
      smoothing = false
      root.classList.remove('is-smoothing')
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('scroll', onScroll, { passive: true })
    frame = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('scroll', onScroll)
      root.classList.remove('is-smoothing', 'cursor-on', 'cursor-hot')
    }
  }, [])

  return null
}

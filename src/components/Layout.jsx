import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import CallbackModal from './CallbackModal'
import Footer from './Footer'
import Header from './Header'
import SeoHead from './SeoHead'
import SiteMotion from './SiteMotion'

export default function Layout() {
  useEffect(() => {
    if (navigator.maxTouchPoints > 0) return
    const allowed = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)')
    let stop
    let disposed = false
    async function sync() {
      if (!allowed.matches) {
        stop?.()
        stop = undefined
        return
      }
      const { mountFluid } = await import('./portfolioFluid')
      if (!disposed && allowed.matches && !stop) stop = mountFluid()
    }
    allowed.addEventListener('change', sync)
    sync()
    return () => {
      disposed = true
      allowed.removeEventListener('change', sync)
      stop?.()
    }
  }, [])

  return (
    <>
      <SeoHead />
      <SiteMotion />
      <Header />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <CallbackModal />
    </>
  )
}

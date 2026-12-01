import { Outlet } from 'react-router-dom'
import CallbackModal from './CallbackModal'
import Footer from './Footer'
import Header from './Header'
import SeoHead from './SeoHead'
import SiteMotion from './SiteMotion'

export default function Layout() {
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

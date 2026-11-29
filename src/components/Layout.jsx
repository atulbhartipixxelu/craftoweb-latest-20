import { Outlet } from 'react-router-dom'
import CallbackModal from './CallbackModal'
import Footer from './Footer'
import Header from './Header'
import SiteMotion from './SiteMotion'

export default function Layout() {
  return (
    <>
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

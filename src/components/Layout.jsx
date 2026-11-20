import { Outlet } from 'react-router-dom'
import CallbackModal from './CallbackModal'
import ChatWidget from './ChatWidget'
import Footer from './Footer'
import Header from './Header'

export default function Layout() {
  return (
    <>
      <Header />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <ChatWidget />
      <CallbackModal />
    </>
  )
}

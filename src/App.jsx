import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import About from './pages/About'
import Services from './pages/Services'
import ServiceDetail from './pages/ServiceDetail'
import Reviews from './pages/Reviews'
import Work from './pages/Work'
import ProjectDetail from './pages/ProjectDetail'
import Contact from './pages/Contact'
import Technologies from './pages/Technologies'
import Products from './pages/Products'
import Training from './pages/Training'
import AiSolutions from './pages/AiSolutions'
import AiDetail from './pages/AiDetail'
import Careers from './pages/Careers'
import Guides from './pages/Guides'
import GuideDetail from './pages/GuideDetail'
import Legal from './pages/Legal'
import NotFound from './pages/NotFound'
import Dashboard, { DashLogin } from './pages/dashboard/Dashboard'
import { SiteContentProvider } from './content'

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const frame = requestAnimationFrame(() => {
        document.querySelector(hash)?.scrollIntoView()
      })
      return () => cancelAnimationFrame(frame)
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export default function App() {
  return (
    <SiteContentProvider>
      <ScrollToTop />
      <Routes>
        <Route path="dashboard/login" element={<DashLogin />} />
        <Route path="dashboard/reset" element={<DashLogin />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about-us" element={<About />} />
          <Route path="our-services" element={<Services />} />
          <Route path="services/:slug" element={<ServiceDetail />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="case-studies" element={<Work />} />
          <Route path="portfolio" element={<Work />} />
          <Route path="case-studies/:slug" element={<ProjectDetail />} />
          <Route path="contact" element={<Contact />} />
          <Route path="technologies" element={<Technologies />} />
          <Route path="products" element={<Products />} />
          <Route path="training" element={<Training />} />
          <Route path="ai-solutions" element={<AiSolutions />} />
          <Route path="ai-solutions/:slug" element={<AiDetail />} />
          <Route path="careers" element={<Careers />} />
          <Route path="guides" element={<Guides />} />
          <Route path="guides/:slug" element={<GuideDetail />} />
          <Route path="privacy-policy" element={<Legal kind="privacy" />} />
          <Route path="terms-of-service" element={<Legal kind="terms" />} />
          <Route path="cancellation-refund-policy" element={<Legal kind="refund" />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </SiteContentProvider>
  )
}

import { Link, Navigate } from 'react-router-dom'
import { PageHero, ServiceCard, useTitle } from '../components/Shared'
import { useSiteContent } from '../content'

export default function AiSolutions() {
  const { services } = useSiteContent()
  useTitle('Craftoweb services')
  return (
    <>
      <PageHero
        kicker="Studio"
        title="Design, development and marketing."
        text="Craftoweb's work is web design, web development, full stack development, graphic design, SEO and digital marketing."
      >
        <Link className="btn" to="/our-services">See all services</Link>
      </PageHero>
      <section className="section">
        <div className="container blog-grid">
          {services.map((service, index) => (
            <ServiceCard key={service.slug} service={service} index={index} />
          ))}
        </div>
      </section>
    </>
  )
}

export function AiRedirect() {
  return <Navigate to="/our-services" replace />
}

import { Link, Navigate } from 'react-router-dom'
import { services, servicePath } from '../data'
import { CtaBand, PageHero, useTitle } from '../components/Shared'

export default function AiSolutions() {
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
        <div className="container three">
          {services.map((service) => (
            <Link key={service.slug} className="plain-card" to={servicePath(service)}>
              <span>{service.code}</span>
              <h2>{service.title}</h2>
              <p>{service.blurb}</p>
            </Link>
          ))}
        </div>
      </section>
      <CtaBand />
    </>
  )
}

export function AiRedirect() {
  return <Navigate to="/our-services" replace />
}

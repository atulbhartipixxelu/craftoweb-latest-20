import { Link } from 'react-router-dom'
import { services, servicePath } from '../data'
import { CtaBand, PageHero, useTitle } from '../components/Shared'

export default function Products() {
  useTitle('What Craftoweb delivers')
  return (
    <>
      <PageHero
        kicker="Studio"
        title="Design, build and grow."
        text="Craftoweb is not a product catalogue. These are the services the studio actually delivers, and they can sit on one project."
      />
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

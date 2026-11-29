import { services } from '../data'
import { PageHero, ServiceCard, useTitle } from '../components/Shared'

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
        <div className="container blog-grid">
          {services.map((service, index) => (
            <ServiceCard key={service.slug} service={service} index={index} />
          ))}
        </div>
      </section>
    </>
  )
}

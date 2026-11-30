import { PageHero, ServiceCard, useTitle } from '../components/Shared'
import { useSiteContent } from '../content'

export default function Products() {
  const { services } = useSiteContent()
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

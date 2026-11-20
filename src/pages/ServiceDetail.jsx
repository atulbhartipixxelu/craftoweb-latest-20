import { Link, useParams } from 'react-router-dom'
import { services, servicePath } from '../data'
import { CtaBand, PageHero, Process, useTitle } from '../components/Shared'
import NotFound from './NotFound'

export default function ServiceDetail() {
  const { slug } = useParams()
  const service = services.find((item) => item.slug === slug)
  useTitle(service ? service.title : 'Service')
  if (!service) return <NotFound />

  const others = services.filter((item) => item.slug !== service.slug).slice(0, 3)

  return (
    <>
      <PageHero kicker={service.code} title={service.title} text={service.blurb}>
        <p className="timeline">Typical timeline: {service.timeline}</p>
        <Link className="btn" to="/contact">Get a free quote</Link>
      </PageHero>
      <section className="section">
        <div className="container two">
          <div>
            <h2>What this includes</h2>
            <ul className="check-list">
              {service.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <p>
              You see the plan and the designs before we build. The same team stays through launch, and SEO or marketing can continue after it.
            </p>
          </div>
          <aside className="side-card">
            <h3>Start here</h3>
            <p>Tell us what you need. We reply within one business day with next steps, a rough timeline and a free estimate.</p>
            <Link className="btn" to="/contact">Book a Discovery Call</Link>
            <Link className="text-link" to="/our-services">All services →</Link>
          </aside>
        </div>
      </section>
      <Process />
      <section className="section">
        <div className="container">
          <h2>Related services</h2>
          <div className="three">
            {others.map((item) => (
              <Link key={item.slug} className="plain-card" to={servicePath(item)}>
                <h3>{item.title}</h3>
                <p>{item.blurb}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  )
}

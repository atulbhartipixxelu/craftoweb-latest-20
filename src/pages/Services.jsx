import { serviceFaqs, serviceFit } from '../data'
import { useSiteContent } from '../content'
import { FaqList, PageHero, Process, ServiceCard, useTitle } from '../components/Shared'

export default function Services() {
  const { services } = useSiteContent()
  useTitle('Services | Design, Development & Marketing')
  return (
    <>
      <PageHero
        kicker="Services"
        title="Web design, development, SEO and marketing."
        text="Craftoweb covers web design, web development, full stack development, graphic design, SEO and digital marketing. Pick one service, or run the whole project with one team."
      />
      <section className="section">
        <div className="container">
          <div className="blog-intro">
            <h2>
              Six services, one <em>studio.</em>
            </h2>
          </div>
          <div className="blog-grid">
            {services.map((service, index) => (
              <ServiceCard key={service.slug} service={service} index={index} />
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <h2>Which service do I need?</h2>
          <p>Start from what you need to do. Each row links to the service page with the full details.</p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>What you need</th>
                  <th>Service</th>
                  <th>Typical timeline</th>
                  <th>Where we start</th>
                </tr>
              </thead>
              <tbody>
                {serviceFit.map((row) => (
                  <tr key={row[0]}>
                    {row.map((cell) => (
                      <td key={cell}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <Process />
      <FaqList items={serviceFaqs} title={<>Choosing a service: <em>your questions.</em></>} intro="Short answers before you book a call." />
    </>
  )
}

import { Link } from 'react-router-dom'
import { serviceFaqs, serviceFit, services } from '../data'
import { servicePath } from '../data'
import { CtaBand, FaqList, PageHero, Process, useTitle } from '../components/Shared'

export default function Services() {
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
          <h2>
            Six services, one <em>studio.</em>
          </h2>
          <div className="service-list">
            {services.map((service, index) => (
              <Link key={service.slug} to={servicePath(service)}>
                <span>{String(index + 1).padStart(2, '0')} {service.code}</span>
                {service.hot && <em>Most requested</em>}
                <h3>{service.title}</h3>
                <p>{service.blurb}</p>
              </Link>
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
      <CtaBand />
    </>
  )
}

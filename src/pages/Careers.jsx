import { Link } from 'react-router-dom'
import { jobs } from '../data'
import { CtaBand, PageHero, useTitle } from '../components/Shared'

export default function Careers() {
  useTitle('Careers')
  return (
    <>
      <PageHero
        kicker="Careers"
        title="Join the team."
        text="Craftoweb hires people who design, build or market websites and want the work to stay in one team."
      />
      <section className="section">
        <div className="container job-list">
          {jobs.map((job) => (
            <article key={job.title}>
              <div>
                <h2>{job.title}</h2>
                <p className="muted">{job.place}</p>
                <p>{job.text}</p>
              </div>
              <Link className="btn btn-sm" to="/contact?topic=career">Apply</Link>
            </article>
          ))}
        </div>
      </section>
      <CtaBand />
    </>
  )
}

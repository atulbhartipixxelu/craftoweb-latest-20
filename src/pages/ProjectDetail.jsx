import { Link, useParams } from 'react-router-dom'
import { projects } from '../data'
import { CtaBand, PageHero, useTitle } from '../components/Shared'
import NotFound from './NotFound'

export default function ProjectDetail() {
  const { slug } = useParams()
  const project = projects.find((item) => item.slug === slug)
  useTitle(project ? project.title : 'Project')
  if (!project) return <NotFound />
  const more = projects.filter((item) => item.slug !== project.slug).slice(0, 3)

  return (
    <>
      <PageHero kicker={project.type} title={project.title} text={project.summary}>
        <Link className="btn" to="/contact">Start a project like this</Link>
      </PageHero>
      <section className="section">
        <div className="container two">
          <div className={`case-visual hue-${project.slug.length % 6}`}>
            <strong>{project.title}</strong>
            <span>{project.type}</span>
          </div>
          <div>
            <h2>The brief</h2>
            <p>{project.summary}</p>
            <p>
              The work covered the interface, the build and the pieces a team needs after launch: a CMS or store they can run, pages that load quickly, and a clear way for customers to enquire or buy. Where it helped, we added automation so routine follow-up did not depend on someone remembering.
            </p>
            <ul className="check-list">
              <li>Designed and approved before development</li>
              <li>Built for phones as well as desktop</li>
              <li>Handed over with a way for the team to update it</li>
            </ul>
            <Link className="text-link" to="/case-studies">All projects →</Link>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <h2>More work</h2>
          <div className="three">
            {more.map((item) => (
              <Link key={item.slug} className="plain-card" to={`/case-studies/${item.slug}`}>
                <span>{item.type}</span>
                <h3>{item.title}</h3>
                <p>{item.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  )
}

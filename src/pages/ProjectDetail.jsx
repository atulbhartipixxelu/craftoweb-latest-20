import { Link, useParams } from 'react-router-dom'
import { PageHero, WorkCard, workShots, useTitle } from '../components/Shared'
import { useSiteContent } from '../content'
import NotFound from './NotFound'

export default function ProjectDetail() {
  const { slug } = useParams()
  const { projects } = useSiteContent()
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
          <div className="blog-shot case-shot">
            <img src={project.image || workShots[project.type] || '/studio/web-design.jpg?v=2'} alt="" />
          </div>
          <div>
            <h2>The brief</h2>
            <p>{project.summary}</p>
            <p>
              The work covered the interface, the build and the pieces a team needs after launch: a CMS or store they can run, pages that load quickly, and a clear way for customers to enquire or buy. Where it helped, we added automation so routine follow-up did not depend on someone remembering.
            </p>
            <ul className="check-list">
              {(project.points?.length ? project.points : [
                'Designed and approved before development',
                'Built for phones as well as desktop',
                'Handed over with a way for the team to update it',
              ]).map((point) => <li key={point}>{point}</li>)}
            </ul>
            <Link className="text-link" to="/case-studies">All projects →</Link>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <h2>More work</h2>
          <div className="blog-grid">
            {more.map((item) => (
              <WorkCard key={item.slug} project={item} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

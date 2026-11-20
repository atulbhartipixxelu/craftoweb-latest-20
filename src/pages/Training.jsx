import { Link } from 'react-router-dom'
import { courses } from '../data'
import { CtaBand, PageHero, useTitle } from '../components/Shared'

export default function Training() {
  useTitle('Craftoweb workshops')
  return (
    <>
      <PageHero
        kicker="Training"
        title="Short workshops for site owners."
        text="Practical sessions on web design and SEO, for people who need to brief a project or review the work."
      />
      <section className="section">
        <div className="container three">
          {courses.map((course) => (
            <article key={course.title} className="plain-card">
              <span>{course.length}</span>
              <h2>{course.title}</h2>
              <p>{course.text}</p>
              <Link className="btn btn-sm" to="/contact?topic=career">Ask about the next cohort</Link>
            </article>
          ))}
        </div>
      </section>
      <CtaBand />
    </>
  )
}

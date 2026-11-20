import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { projects } from '../data'
import { CtaBand, PageHero, useTitle } from '../components/Shared'

const filters = ['All', 'Web Development', 'Full Stack', 'Web Design', 'Graphic Design', 'SEO', 'Digital Marketing']

export default function Work() {
  useTitle('Our Work | Websites, Design & Growth')
  const [filter, setFilter] = useState('All')
  const work = useMemo(
    () => projects.filter((item) => item.group === 'work' && (filter === 'All' || item.type === filter)),
    [filter],
  )
  const concepts = projects.filter((item) => item.group === 'concept')

  return (
    <>
      <PageHero
        kicker="Our work"
        title="Work across design, build and growth."
        text="Sample project types for websites, full stack products, graphic design, SEO and digital marketing. These show the kind of work, not client names."
      />
      <section className="section">
        <div className="container">
          <h2>We create digital solutions that drive growth.</h2>
          <div className="filters">
            {filters.map((item) => (
              <button key={item} type="button" className={filter === item ? 'on' : ''} onClick={() => setFilter(item)}>
                {item}
              </button>
            ))}
          </div>
          <div className="work-grid">
            {work.map((project) => (
              <Link key={project.slug} to={`/case-studies/${project.slug}`}>
                <div className={`thumb hue-${project.slug.length % 6}`} />
                <span>{project.type}{project.tag ? ` · ${project.tag}` : ''}</span>
                <h3>{project.title}</h3>
                <p>{project.summary}</p>
                <em>View project →</em>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <h2>Design concepts</h2>
          <p>Ideas and redesigns made to show how a product could look and work.</p>
          <div className="work-grid">
            {concepts.map((project) => (
              <Link key={project.slug} to={`/case-studies/${project.slug}`}>
                <div className={`thumb hue-${project.slug.length % 6}`} />
                <span>{project.type}</span>
                <h3>{project.title}</h3>
                <p>{project.summary}</p>
                <em>View project →</em>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  )
}

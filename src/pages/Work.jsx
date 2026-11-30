import { useMemo, useState } from 'react'
import { useSiteContent } from '../content'
import { PageHero, WorkCard, useTitle } from '../components/Shared'

const filters = ['All', 'Web Development', 'Full Stack', 'Web Design', 'Graphic Design', 'SEO', 'Digital Marketing']

export default function Work() {
  useTitle('Our Work | Websites, Design & Growth')
  const { projects } = useSiteContent()
  const [filter, setFilter] = useState('All')
  const work = useMemo(
    () => projects.filter((item) => item.group === 'work' && (filter === 'All' || item.type === filter)),
    [filter, projects],
  )
  const concepts = projects.filter((item) => item.group === 'concept')

  return (
    <>
      <PageHero
        kicker="Case Studies"
        title="Selected work. The kind we build."
        text="Sample project types for websites, full stack products, graphic design, SEO and digital marketing. These show the kind of work, not client names."
      />
      <section className="section">
        <div className="container">
          <div className="filters">
            {filters.map((item) => (
              <button key={item} type="button" className={filter === item ? 'on' : ''} onClick={() => setFilter(item)}>
                {item}
              </button>
            ))}
          </div>
          <div className="blog-grid">
            {work.map((project, index) => (
              <WorkCard key={project.slug} project={project} index={index} />
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="blog-intro">
            <h2>Design concepts</h2>
            <p>Ideas and redesigns made to show how a product could look and work.</p>
          </div>
          <div className="blog-grid">
            {concepts.map((project, index) => (
              <WorkCard key={project.slug} project={project} index={index} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

import { Link } from 'react-router-dom'
import { guides } from '../data'
import { CtaBand, PageHero, useTitle } from '../components/Shared'

export default function Guides() {
  useTitle('Guides')
  return (
    <>
      <PageHero kicker="Learn" title="Guides" text="Short notes on choosing a website, a full stack build, design, SEO or marketing." />
      <section className="section">
        <div className="container three">
          {guides.map((guide) => (
            <Link key={guide.slug} className="plain-card" to={`/guides/${guide.slug}`}>
              <h2>{guide.title}</h2>
              <p>{guide.text}</p>
            </Link>
          ))}
        </div>
      </section>
      <CtaBand />
    </>
  )
}

import { Link, useParams } from 'react-router-dom'
import { aiServices } from '../data'
import { CtaBand, PageHero, useTitle } from '../components/Shared'
import NotFound from './NotFound'

export default function AiDetail() {
  const { slug } = useParams()
  const item = aiServices.find((entry) => entry.slug === slug)
  useTitle(item ? item.title : 'AI')
  if (!item) return <NotFound />
  const related = aiServices.filter((entry) => entry.group === item.group && entry.slug !== item.slug).slice(0, 3)

  return (
    <>
      <PageHero kicker="AI Solutions" title={item.title} text={item.blurb}>
        <Link className="btn" to="/contact">Book a free AI consult</Link>
      </PageHero>
      <section className="section">
        <div className="container narrow">
          <h2>How we would put this to work</h2>
          <ul className="check-list">
            <li>It answers from your own content, not a generic script.</li>
            <li>It can qualify a lead, book a call, or pass the chat to your team.</li>
            <li>It connects to the website, store, WhatsApp or tools you already use.</li>
            <li>A focused pilot is often live in 2–4 weeks.</li>
          </ul>
          <p>We start with the questions your customers already ask, then add the actions that save the most time.</p>
          <Link className="text-link" to="/ai-solutions">All AI solutions →</Link>
        </div>
      </section>
      {related.length > 0 && (
        <section className="section">
          <div className="container three">
            {related.map((entry) => (
              <Link key={entry.slug} className="plain-card" to={`/ai-solutions/${entry.slug}`}>
                <h3>{entry.title}</h3>
                <p>{entry.blurb}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
      <CtaBand />
    </>
  )
}

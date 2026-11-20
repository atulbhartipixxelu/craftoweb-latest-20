import { Link, useParams } from 'react-router-dom'
import { guides } from '../data'
import { CtaBand, PageHero, useTitle } from '../components/Shared'
import NotFound from './NotFound'

export default function GuideDetail() {
  const { slug } = useParams()
  const guide = guides.find((item) => item.slug === slug)
  useTitle(guide ? guide.title : 'Guide')
  if (!guide) return <NotFound />
  return (
    <>
      <PageHero kicker="Guide" title={guide.title} text={guide.text} />
      <section className="section">
        <div className="container narrow">
          <p>
            If you want this applied to your own project, send a note. We will tell you whether it is web design, web development, full stack, SEO or marketing, and what the first step looks like.
          </p>
          <Link className="text-link" to="/guides">All guides →</Link>
        </div>
      </section>
      <CtaBand />
    </>
  )
}

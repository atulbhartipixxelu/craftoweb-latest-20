import { Link, useParams } from 'react-router-dom'
import { guides } from '../data'
import { useTitle } from '../components/Shared'
import NotFound from './NotFound'

export default function GuideDetail() {
  const { slug } = useParams()
  const guide = guides.find((item) => item.slug === slug)
  useTitle(guide ? guide.title : 'Guide')
  if (!guide) return <NotFound />
  return (
    <section className="section home-blog">
      <div className="container">
        <article className="blog-card blog-article">
          <div className="blog-shot">
            <img src={guide.image} alt="" />
          </div>
          <div className="blog-body">
            <div className="blog-tags">
              {guide.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
            <h1>{guide.title}</h1>
            <p className="blog-quote">{guide.quote}</p>
            <p>{guide.text}</p>
            <p>
              If you want this applied to your own project, send a note. We will tell you whether it is web design, web development, full stack, SEO or marketing, and what the first step looks like.
            </p>
            <Link className="blog-read" to="/guides">All notes</Link>
          </div>
        </article>
      </div>
    </section>
  )
}

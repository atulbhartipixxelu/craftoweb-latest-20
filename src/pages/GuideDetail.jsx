import { Link, useParams } from 'react-router-dom'
import { useTitle } from '../components/Shared'
import { useSiteContent } from '../content'
import NotFound from './NotFound'
import { blogPosts } from './blogPosts'

export default function GuideDetail() {
  const { slug } = useParams()
  const { guides } = useSiteContent()
  const guide = blogPosts(guides).find((item) => item.slug === slug)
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
            {guide.points?.length > 0 && (
              <ul className="check-list">
                {guide.points.map((point) => <li key={point}>{point}</li>)}
              </ul>
            )}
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

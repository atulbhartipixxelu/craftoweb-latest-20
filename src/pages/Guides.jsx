import { Link } from 'react-router-dom'
import { useTitle } from '../components/Shared'
import { useSiteContent } from '../content'

export default function Guides() {
  const { guides } = useSiteContent()
  useTitle('Blog')
  return (
    <section className="section home-blog" aria-labelledby="blog-title">
      <div className="container">
        <div className="blog-intro">
          <p className="blog-pill"><span>+</span> Our Blog</p>
          <h2 id="blog-title">
            Notes on design, the build,
            <br />
            <em>and what happens after launch.</em>
          </h2>
          <p>
            Short guides on <strong>web design</strong>, <strong>development</strong> and <strong>SEO</strong>, written the way a project actually runs, so you can see what the studio does from the <strong>first screen to launch</strong>.
          </p>
        </div>
        <div className="blog-grid">
          {guides.map((guide, index) => (
            <Link key={guide.slug} className="blog-card" to={`/guides/${guide.slug}`}>
              <div className="blog-shot">
                <img src={guide.image} alt="" />
                <b>{String(index + 1).padStart(2, '0')}</b>
              </div>
              <div className="blog-body">
                <div className="blog-tags">
                  {guide.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
                <h3>{guide.title}</h3>
                <p className="blog-quote">{guide.quote}</p>
                <p>{guide.text}</p>
                <span className="blog-read">Read the note</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

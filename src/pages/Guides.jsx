import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTitle } from '../components/Shared'
import { useSiteContent } from '../content'
import { blogPosts } from './blogPosts'
import './Guides.css'

const categories = ['All', 'Web Design', 'Development', 'SEO', 'Marketing', 'Branding', 'Tools']
const icons = {
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  calendar: 'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  folder: 'M2 5h8l2 3h10v12H2z',
}

function Icon({ name = 'arrow' }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]} /></svg>
}

function prepare(post) {
  const tags = post.tags.map(tag => tag.toLowerCase())
  const topics = categories.slice(1).filter(topic => tags.includes(topic.toLowerCase()))
  const date = (post.published_at || post.created_at || '').slice(0, 10)
  const words = [post.body || post.text, ...(post.points || [])].join(' ').trim().split(/\s+/)
  return { ...post, topics, date, year: date.slice(0, 4), minutes: Math.ceil(words.length / 200) }
}

function Card({ post, featured }) {
  const topic = post.topics[0] || post.tags[0] || 'Insights'
  return (
    <article className="cw-blog-card">
      <Link to={'/guides/' + post.slug}>
        <div className="cw-blog-photo">
          <img loading={featured ? 'eager' : 'lazy'} src={post.image || '/studio/web-design.jpg'}
            alt={post.image_alt || topic + ' illustration for ' + post.title}
            onError={({ currentTarget }) => {
              if (currentTarget.getAttribute('src') !== '/studio/web-design.jpg') {
                currentTarget.src = '/studio/web-design.jpg'
              }
            }} />
          <b>{topic}</b>
        </div>
        <div className="cw-blog-copy">
          <div className="cw-blog-meta">
            {post.date && <time dateTime={post.date}><Icon name="calendar" />{new Date(post.date + 'T00:00:00').toLocaleDateString('en-US', { dateStyle: 'medium' })}</time>}
            <span><Icon name="clock" />{post.minutes} min read</span>
          </div>
          <h3>{post.title}</h3>
          <p>{post.text}</p>
          <strong>Read More <Icon /></strong>
        </div>
      </Link>
    </article>
  )
}

function MoreArticles({ posts }) {
  const track = useRef(null)
  const [overflow, setOverflow] = useState(false)
  useEffect(() => {
    const el = track.current
    const observer = new ResizeObserver(() => setOverflow(el.scrollWidth > el.clientWidth + 1))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  function move(direction) {
    const el = track.current
    const step = el.children[1].offsetLeft - el.children[0].offsetLeft
    const end = el.scrollWidth - el.clientWidth
    let left = el.scrollLeft + direction * step
    if (direction > 0 && el.scrollLeft >= end - 2) left = 0
    if (direction < 0 && el.scrollLeft <= 2) left = end
    el.scrollTo({ left })
  }

  return (
    <section className="cw-blog-more" aria-label="More articles">
      <div className="cw-blog-row">
        <div><p className="cw-blog-label">More Insights</p><h2>Explore More <span>Articles.</span></h2></div>
        {overflow && <div className="cw-blog-controls">
          <button aria-label="Previous articles" onClick={() => move(-1)}><Icon /></button>
          <button aria-label="Next articles" onClick={() => move(1)}><Icon /></button>
        </div>}
      </div>
      <div ref={track} className="cw-blog-track">
        {posts.map(post => <Card key={post.slug} post={post} />)}
      </div>
    </section>
  )
}

function Newsletter() {
  const [notice, setNotice] = useState(false)
  return (
    <section className="cw-blog-news">
      <p className="cw-blog-label">Stay updated</p>
      <h2>Get the Latest Insights Straight to Your Inbox.</h2>
      <p>Get practical web design, development and SEO tips from Craftoweb.</p>
      <form onSubmit={event => { event.preventDefault(); setNotice(true) }}>
        <input type="email" required autoComplete="email" aria-label="Email address" placeholder="Enter your email address" />
        <button className="btn">Subscribe <Icon /></button>
      </form>
      <div role="status">{notice && 'Subscriptions are currently unavailable. Your email has not been saved.'}</div>
    </section>
  )
}

export default function Guides() {
  useTitle('Blog')
  const { guides } = useSiteContent()
  const [category, setCategory] = useState('All')
  const [year, setYear] = useState('')
  const top = useRef(null)
  const posts = blogPosts(guides).map(prepare).sort((a, b) => b.date.localeCompare(a.date))
  const years = [...new Set(posts.map(post => post.year).filter(Boolean))]
  const dated = posts.filter(post => !year || post.year === year)
  const matches = topic => dated.filter(post => topic === 'All' || post.topics.includes(topic))
  const visible = matches(category)
  const latest = visible.slice(0, 3)
  const remaining = visible.slice(latest.length)

  function selectYear(value) {
    setYear(value)
    setCategory('All')
    top.current.focus({ preventScroll: true })
    top.current.scrollIntoView()
  }

  return (
    <div className="container cw-blog-section">
      <section className="cw-blog-intro" aria-labelledby="cw-blog-title">
        <div>
          <p className="blog-pill"><span>+</span> Our Blog</p>
          <h1 id="cw-blog-title">Fresh Insights<br />from <span>Craftoweb.</span></h1>
          <p>Practical guides, industry trends and expert tips to grow your business online.</p>
        </div>
        <div className="cw-blog-cover">
          <img src="/studio/graphic-design.jpg" alt="Designer’s desk with a tablet, monitor and keyboard" fetchPriority="high" />
          <a href="#blog-articles" aria-label="Browse articles"><Icon /></a>
        </div>
      </section>
      <div id="blog-articles" className="cw-blog-filters" ref={top} tabIndex={-1} role="group" aria-label="Filter articles">
        {categories.map(topic => {
          const count = matches(topic).length
          return <button key={topic} disabled={!count} aria-pressed={category === topic}
            onClick={() => setCategory(topic)}>{topic} <span>{count}</span></button>
        })}
      </div>
      {year && <button className="cw-blog-clear" onClick={() => selectYear('')}>Clear {year} filter ×</button>}
      <p className="cw-blog-label cw-blog-latest">Latest Articles</p>
      <div key={category + year + posts.map(p => p.slug).join(',')} className="cw-blog-results">
        <div className="cw-blog-grid">
          {latest.map(post => <Card key={post.slug} post={post} featured />)}
        </div>
        {remaining.length > 0 && <MoreArticles posts={remaining} />}
      </div>
      <div className="cw-blog-bottom">
        <Newsletter />
        <aside className="cw-blog-archive">
          <h2><Icon name="folder" /> Blog Archive</h2>
          {years.map(value => <button key={value} aria-pressed={year === value} onClick={() => selectYear(value === year ? '' : value)}>
            {value} <span>({posts.filter(post => post.year === value).length})</span><Icon />
          </button>)}
          {!years.length && <p>Archive dates unavailable.</p>}
        </aside>
      </div>
    </div>
  )
}

import { Link } from 'react-router-dom'
import { stats } from '../data'
import { CtaBand, PageHero, Process, useTitle } from '../components/Shared'

const story = [
  { year: '01', title: 'Design', text: 'Craftoweb starts with web design and graphic design. You see the layouts, the colours and the brand pieces before a line of production code is written.' },
  { year: '02', title: 'Build', text: 'Web development covers marketing sites. Full stack development covers products that need an API, a database and an admin. The same team that designed the screens builds them.' },
  { year: '03', title: 'Grow', text: 'SEO is part of the launch. Digital marketing can continue after it, so the site, the graphics and the campaigns stay consistent.' },
]

export default function About() {
  useTitle('About Craftoweb')
  return (
    <>
      <PageHero
        kicker="About Craftoweb"
        title="A studio for design, development and marketing."
        text="Craftoweb designs websites and brand graphics, builds them in web or full stack code, and grows them with SEO and digital marketing."
      />
      <section className="section">
        <div className="container narrow">
          <h2>Creativity, technology and strategy, under one roof.</h2>
          <p>
            Web design, graphic design, web development, full stack development, SEO and digital marketing sit in one studio. You do not brief one agency for the look and another for the build.
          </p>
          <ul className="check-list">
            <li>Web design and graphic design before code</li>
            <li>Web development and full stack in the same team</li>
            <li>SEO and digital marketing after launch</li>
          </ul>
        </div>
      </section>
      <section className="section tight">
        <div className="container stat-cards">
          {stats.map((item) => (
            <article key={item.label}>
              <strong>{item.value}</strong>
              <span>{item.label}</span>
            </article>
          ))}
        </div>
      </section>
      <section className="section">
        <div className="container">
          <h2>How the work is split.</h2>
          <div className="timeline">
            {story.map((item) => (
              <article key={item.year}>
                <span>{item.year}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <h2>How we work with you.</h2>
          <p className="lead">Clear scope before we start, regular updates while we build and support after launch: the same habits on every project, large or small.</p>
          <div className="three">
            <article>
              <h3>One team, start to finish</h3>
              <p>The people who scope your project also design, build and launch it. You get a single point of contact and regular updates. Before any work begins you receive a clear timeline and a free estimate, and you approve the designs before development starts.</p>
            </article>
            <article>
              <h3>Design and code together</h3>
              <p>The layouts and graphics are agreed first. Development follows those files, whether the job is a website or a full stack product.</p>
            </article>
            <article>
              <h3>Marketing that matches the site</h3>
              <p>SEO and digital marketing use the same pages and the same brand, so ads and search do not point at a site that looks like someone else made it.</p>
            </article>
          </div>
          <p className="muted">Figures on this page: {stats.map((item) => item.value).join(' · ')}.</p>
          <Link className="text-link" to="/our-services">Explore what we build →</Link>
        </div>
      </section>
      <Process />
      <CtaBand />
    </>
  )
}

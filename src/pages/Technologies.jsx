import { techGroups } from '../data'
import { CtaBand, PageHero, useTitle } from '../components/Shared'

export default function Technologies() {
  useTitle('Technologies')
  return (
    <>
      <PageHero
        kicker="Technologies"
        title="The tools behind the work."
        text="Design in Figma, sites in React, Next.js, WordPress or Shopify, full stack on Node.js or Laravel, and growth with SEO and ads."
      />
      <section className="section">
        <div className="container tech-groups">
          {techGroups.map((group) => (
            <article key={group.id} id={group.id}>
              <h2>{group.spark ? '✦ ' : ''}{group.title}</h2>
              <div>
                {group.items.map(([name, detail, color]) => (
                  <div key={name} className="tech-item">
                    <i style={{ background: color }} />
                    <div>
                      <strong>{name}</strong>
                      <span>{detail}</span>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="section">
        <div className="container narrow">
          <h2>How we choose the right technology</h2>
          <ul className="check-list">
            <li>Websites: WordPress, Shopify or a React build, depending on who will edit the pages.</li>
            <li>Full stack: React or Next.js on the front, Node.js or Laravel on the back.</li>
            <li>Design: Figma for web design, then the same colours in the graphic design files.</li>
            <li>Growth: SEO and analytics on the site, ads when a campaign needs them.</li>
          </ul>
        </div>
      </section>
      <CtaBand />
    </>
  )
}

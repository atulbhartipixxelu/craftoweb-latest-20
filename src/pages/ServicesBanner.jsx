import './ServicesBanner.css'

const badges = [
  ['Web', 'Design', 'M3 4h18v13H3z M12 17v4 M8 21h8'],
  ['Web', 'Development', 'M7 6l-6 6 6 6 M17 6l6 6-6 6 M14 3l-4 18'],
  ['Digital', 'Marketing', 'M3 9h6l10-5v16L9 15H3z M6 15l1 6h3l-1-6 M22 10v4'],
  ['E-commerce', 'Solutions', 'M2 4h3l2 12h12l3-9H6 M10 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0 M19 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0'],
  ['SEO', 'Services', 'M3 20v-5 M9 20v-9 M15 20v-6 M21 20V7 M3 10l6-5 6 4 6-6 M16 3h5v5'],
  ['UI/UX', 'Design', 'M3 21l5-1L22 6l-4-4L4 16z M14 6l4 4 M4 16l4 4'],
]

function ServiceOrbit() {
  return (
    <div className="service-orbit" aria-hidden="true">
      <img src="/service-devices.png" alt="" fetchPriority="high" />
      {badges.map(([first, second, path], index) => (
        <div className="orbit-label" key={second + first} style={{ '--slot': index }}>
          <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={path} />
          </svg>
          <div>{first}<br />{second}</div>
        </div>
      ))}
    </div>
  )
}

export default function ServicesBanner() {
  return (
    <section className="agency-banner">
      <div>
        <b>Our Services</b>
        <h1>End-to-End<br />Digital Services<br /><strong>for <span>Growing Brands.</span></strong></h1>
        <p>Web design, development, branding and digital marketing tailored to your business and the customers you want to reach.</p>
        <nav aria-label="Explore services">
          <a href="#service-list">Explore Our Services &#8599;</a>
          <a href="#service-process">&#9654; &nbsp; Our Process</a>
        </nav>
      </div>
      <ServiceOrbit />
      <svg viewBox="0 0 1800 280" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="sbViolet" x2="100%" y2="15%">
            <stop stopColor="#7950e8"/><stop offset=".34" stopColor="#d8ccff"/>
            <stop offset=".6" stopColor="#7950e8"/><stop offset="1" stopColor="#d8ccff"/>
          </linearGradient>
        </defs>
        <path fill="#eee9ff" stroke="white" strokeWidth="6" d="M-10 155C200 80 340 300 690 225S1020 100 1300 200V290H-10Z"/>
        <path fill="#171329" d="M880 280Q1200 165 1440 170T1800 80V280Z"/>
        <path fill="url(#sbViolet)" d="M820 280C1040 200 1130 140 1390 160S1660 80 1800 0V125C1570 245 1410 121 1080 280Z"/>
      </svg>
    </section>
  )
}

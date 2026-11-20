import { Link } from 'react-router-dom'
import { useTitle } from '../components/Shared'

export default function NotFound() {
  useTitle('Page not found')
  return (
    <section className="page-hero">
      <div className="container">
        <p className="kicker">404</p>
        <h1>That page is not here.</h1>
        <p className="lead">Try the services, the work, or book a call and we will point you to the right place.</p>
        <div className="cta-row">
          <Link className="btn" to="/">Back home</Link>
          <Link className="btn btn-ghost" to="/contact">Contact</Link>
        </div>
      </div>
    </section>
  )
}

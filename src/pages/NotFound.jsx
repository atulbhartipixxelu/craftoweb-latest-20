import { Link } from 'react-router-dom'
import { PageHero, useTitle } from '../components/Shared'

export default function NotFound() {
  useTitle('Page not found')
  return (
    <PageHero
      kicker="404"
      title="That page is not here."
      text="Try the services, the work, or book a call and we will point you to the right place."
    >
      <div className="cta-row">
        <Link className="btn" to="/">Back home</Link>
        <Link className="btn btn-ghost" to="/contact">Contact</Link>
      </div>
    </PageHero>
  )
}

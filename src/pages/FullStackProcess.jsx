import './FullStackProcess.css'

const stages = [
  ['Discovery and scope', 'We map how your team works today and agree on the features your users need in the first release.'],
  ['Application architecture', 'We plan the database, user roles and API connections around those workflows.'],
  ['Wireframes and interface design', 'You review the key screens and try the main user journeys before development begins.'],
  ['Front-end development', 'We build responsive screens and show how each one handles loading, empty results and errors.'],
  ['Back-end development and integration', 'We connect the interface to the database, set up access permissions and integrate your business tools.'],
  ['Testing and review', 'We test complete tasks across devices and user roles, then walk through the app with your team.'],
  ['Launch and handover', 'We deploy the app, check the live workflows and show your team how to manage users and content.'],
]

export default function FullStackProcess() {
  return (
    <section className="stack-process" aria-labelledby="stack-process-title">
      <div className="stack-process-heading">
        <p className="kicker">How we work</p>
        <h2 id="stack-process-title">Our Full Stack Development Process</h2>
        <p>Seven steps take your app from the first planning session to a live product your team can manage.</p>
      </div>
      <ol>
        {stages.map(([title, description], index) => (
          <li key={title}>
            <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            <div>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

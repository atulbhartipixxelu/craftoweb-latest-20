import { CtaBand, PageHero, useTitle } from '../components/Shared'

const pages = {
  privacy: {
    title: 'Privacy Policy',
    blocks: [
      ['What we collect', 'If you write to us, book a call or subscribe, we keep the details you send: name, email, phone, company and the project notes. The site also stores a cookie choice on your device.'],
      ['How we use it', 'We use it to reply, prepare an estimate and, if you subscribed, send occasional tips. We do not sell your details.'],
      ['How long', 'Project enquiries stay while we are talking and for a reasonable time after, so we can refer back to what was agreed. You can ask us to delete a marketing subscription at any time.'],
      ['Contact', 'Privacy questions go to info@craftoweb.com.'],
    ],
  },
  terms: {
    title: 'Terms of Service',
    blocks: [
      ['The work', 'A project starts when both sides agree a written scope, timeline and price. Designs are shown for approval before development.'],
      ['Your materials', 'You keep ownership of your brand, content and data. We keep the right to show the public result in our work, unless we agree otherwise.'],
      ['Support', 'Support after launch is whatever the proposal says: fixes for what we built, or a monthly care plan.'],
      ['Contact', 'Questions about these terms go to info@craftoweb.com.'],
    ],
  },
  refund: {
    title: 'Cancellation & Refund Policy',
    blocks: [
      ['Before work starts', 'If you cancel before we begin the agreed work, we refund any amount paid for that work, less any third-party costs already spent with your approval.'],
      ['After work has started', 'Work already designed or built is billed for the portion completed. We will confirm that in writing before an invoice.'],
      ['After design is approved', 'Design work already presented is billed for the portion completed. Development that has started is billed the same way.'],
      ['Contact', 'Refund questions go to info@craftoweb.com. We reply on working days.'],
    ],
  },
}

export default function Legal({ kind }) {
  const page = pages[kind]
  useTitle(page.title)
  return (
    <>
      <PageHero kicker="Company" title={page.title} text="This is a plain-language summary of how we handle this. The signed proposal for a project is the document that governs that project." />
      <section className="section">
        <div className="container narrow legal">
          {page.blocks.map(([heading, text]) => (
            <article key={heading}>
              <h2>{heading}</h2>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <CtaBand />
    </>
  )
}

import type { Company } from '../lib/company'
import type { Lead } from '../lib/lead'

export function Close({ company, lead }: { company: Company | null; lead: Lead | null }) {
  return (
    <section className="close" id="meeting" aria-labelledby="close-title">
      <p className="kicker">The meeting</p>
      <h2 id="close-title">Come and sit down.</h2>
      <p className="section-lede">
        You will have seen the shape of the work before we are in the room. Bring the questions.
        We will bring the people who can answer them.
      </p>
      {lead ? (
        <p className="saved" role="status">
          We have {lead.name}. We will write to {lead.email}
          {company ? ` about ${company.name}` : ''}.
        </p>
      ) : (
        <p>
          <a className="text-link" href="#audit">
            Leave your name on the audit.
          </a>
        </p>
      )}
      <footer className="colophon">
        <span>Oropla</span>
        <span>All of it, in one house.</span>
      </footer>
    </section>
  )
}

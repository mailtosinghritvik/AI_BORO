import type { Company } from '../lib/company'

export function Header({ company }: { company: Company | null }) {
  return (
    <header className="site-header">
      <a className="wordmark" href="#top">
        AI BORO
      </a>
      {company ? (
        <a className="header-host" href="#top">
          {company.host}
        </a>
      ) : (
        <span className="header-note">One house for the digital work</span>
      )}
    </header>
  )
}

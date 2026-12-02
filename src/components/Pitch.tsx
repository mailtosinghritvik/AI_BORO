import type { Company } from '../lib/company'

export function Pitch({ company }: { company: Company }) {
  const [first, second] = company.line.split(/(?<=\.)\s+/)

  return (
    <section className="pitch" aria-labelledby="pitch-title">
      <p className="kicker">{company.host}</p>
      <h1 id="pitch-title">
        {first}
        {second ? <em> {second}</em> : null}
      </h1>
    </section>
  )
}

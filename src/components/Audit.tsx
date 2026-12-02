import { useEffect, useState, type FormEvent } from 'react'
import type { Company } from '../lib/company'
import type { Lead } from '../lib/lead'

type Errors = {
  name?: string
  phone?: string
  email?: string
}

function validate(name: string, phone: string, email: string): Errors {
  const errors: Errors = {}
  if (name.trim().length < 2) errors.name = 'A name, so we know who to ask for.'
  if (phone.replace(/\D/g, '').length < 7) errors.phone = 'A phone number we can use.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'An email we can write to.'
  return errors
}

export function Audit({
  company,
  saved,
  open,
  onOpen,
}: {
  company: Company
  saved: Lead | null
  open: boolean
  onOpen: (lead: Lead) => void
}) {
  const [name, setName] = useState(saved?.name ?? '')
  const [phone, setPhone] = useState(saved?.phone ?? '')
  const [email, setEmail] = useState(saved?.email ?? '')
  const [errors, setErrors] = useState<Errors>({})

  useEffect(() => {
    if (!saved) return
    setName(saved.name)
    setPhone(saved.phone)
    setEmail(saved.email)
  }, [saved])

  function submit(event: FormEvent) {
    event.preventDefault()
    const next = validate(name, phone, email)
    setErrors(next)
    if (Object.keys(next).length > 0) return
    onOpen({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      host: company.host,
      company: company.name,
      trade: company.trade,
      at: new Date().toISOString(),
    })
  }

  return (
    <section className="audit" id="audit" aria-labelledby="audit-title">
      <p className="kicker">The audit</p>
      <h2 id="audit-title">Already sitting here.</h2>
      <p className="section-lede">
        Written for {company.name}. The figures stay covered until they are measured.
      </p>

      {open && saved ? (
        <p className="saved" role="status">
          We have {saved.name}. The report is open.
        </p>
      ) : (
        <form className="gate" onSubmit={submit} noValidate>
          <label className="field">
            <span>Name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              aria-invalid={errors.name ? true : undefined}
            />
            {errors.name ? <small>{errors.name}</small> : null}
          </label>
          <label className="field">
            <span>Phone</span>
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              autoComplete="tel"
              inputMode="tel"
              aria-invalid={errors.phone ? true : undefined}
            />
            {errors.phone ? <small>{errors.phone}</small> : null}
          </label>
          <label className="field">
            <span>Email</span>
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              inputMode="email"
              aria-invalid={errors.email ? true : undefined}
            />
            {errors.email ? <small>{errors.email}</small> : null}
          </label>
          <button className="btn" type="submit">
            View the audit
          </button>
        </form>
      )}

      <div className={open ? 'report' : 'report is-locked'} aria-hidden={open ? undefined : true}>
        <p className="report-intro">
          This is the shape of the audit for {company.name}. The figures are measured once we are
          in.
        </p>
        <ol>
          {company.areas.map((area) => (
            <li key={area.id}>
              <h3>{area.title}</h3>
              <p>{area.body}</p>
              <div className="figure">
                <span className="figure-label">{area.figure}</span>
                <span className="figure-veil" aria-hidden="true" />
                <span className="figure-note">Measured once we are in.</span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

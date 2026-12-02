import { useEffect, useRef, useState } from 'react'
import { EXAMPLES, readCompany, type Company } from '../lib/company'

export function Door({
  started,
  onBegin,
}: {
  started: boolean
  onBegin: (company: Company) => void
}) {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  function submit(raw: string) {
    const company = readCompany(raw)
    if (!company) {
      setError('Enter a full URL, like harper-and-sons-plumbing.com.')
      return
    }
    setError('')
    setValue(company.host)
    onBegin(company)
  }

  return (
    <section className={started ? 'door is-started' : 'door'} aria-labelledby="door-title">
      <div className="door-inner">
        <p className="kicker">The door</p>
        {started ? (
          <p id="door-title" className="display">
            Enter your URL.
          </p>
        ) : (
          <h1 id="door-title" className="display">
            Enter your URL.
          </h1>
        )}
        <p className="lede">We read the business before you scroll.</p>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            submit(value)
          }}
        >
          <label className="url-field">
            <span className="sr">Company URL</span>
            <input
              ref={inputRef}
              value={value}
              onChange={(event) => {
                setValue(event.target.value)
                if (error) setError('')
              }}
              placeholder="yourcompany.com"
              inputMode="url"
              autoComplete="url"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'url-error' : undefined}
            />
          </label>
          <button className="btn" type="submit">
            {started ? 'Read' : 'Begin'}
          </button>
        </form>
        {error ? (
          <p id="url-error" className="form-error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="examples">
          <span>Or begin with</span>
          {EXAMPLES.map((example) => (
            <button key={example.url} type="button" onClick={() => submit(example.url)}>
              {example.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

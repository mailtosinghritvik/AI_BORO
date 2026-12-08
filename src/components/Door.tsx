import { useEffect, useRef, useState } from 'react'
import { EXAMPLES, readCompany, type Company } from '../lib/company'
import { OroplaHeadline } from './OroplaHeadline'

export function Door({
  started,
  line,
  onShow,
  onPause,
  onBegin,
}: {
  started: boolean
  line: number
  onShow: (next: number) => void
  onPause: (paused: boolean) => void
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
    <section
      className={started ? 'door is-started' : 'door'}
      aria-labelledby={started ? undefined : 'door-title'}
      aria-label={started ? 'Company URL' : undefined}
    >
      <div className="door-inner">
        {started ? null : (
          <OroplaHeadline index={line} onShow={onShow} onPause={onPause} />
        )}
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

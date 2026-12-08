import { useEffect, useRef, useState } from 'react'

export const LINES = [
  {
    name: 'Proprietary Learning Algorithm',
    clause: 'Built in-house and owned by us, and it gets smarter with every campaign.',
  },
  {
    name: 'Predictive Learning Architecture',
    clause: 'Which spots what will work before you spend on it.',
  },
  {
    name: 'Performance Learning Algorithm',
    clause: "Which measures every result and moves your budget to what's winning.",
  },
  {
    name: 'Perpetual Learning Automation',
    clause: 'Where our automations talk to each other and never stop improving.',
  },
  {
    name: 'Personalized Learning Automation',
    clause: "Which is tuned to each client's business, customers and goals.",
  },
]

const HOLD_MS = 3800

export function useOroplaSwap() {
  const [index, setIndex] = useState(0)
  const indexRef = useRef(0)
  const pausedRef = useRef(false)

  function show(next: number) {
    if (next === indexRef.current) return
    indexRef.current = next
    setIndex(next)
  }

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => {
      if (pausedRef.current) return
      show((indexRef.current + 1) % LINES.length)
    }, HOLD_MS)
    return () => window.clearInterval(id)
  }, [])

  return {
    index,
    show,
    setPaused: (paused: boolean) => {
      pausedRef.current = paused
    },
  }
}

export function useLeavingPhrase(index: number) {
  const [leaving, setLeaving] = useState<number | null>(null)
  const previous = useRef(index)

  useEffect(() => {
    if (previous.current === index) return
    setLeaving(previous.current)
    previous.current = index
    const id = window.setTimeout(() => setLeaving(null), 620)
    return () => window.clearTimeout(id)
  }, [index])

  return leaving
}

export function OroplaHeadline({
  index,
  onShow,
  onPause,
}: {
  index: number
  onShow: (next: number) => void
  onPause: (paused: boolean) => void
}) {
  const leaving = useLeavingPhrase(index)
  const line = LINES[index]

  return (
    <div
      className="oropla"
      onMouseEnter={() => onPause(true)}
      onMouseLeave={() => onPause(false)}
      onFocus={() => onPause(true)}
      onBlur={() => onPause(false)}
    >
      <h1 id="door-title" className="display oropla-title">
        <span className="oropla-name">Oropla,</span>
        <span className="oropla-lead">powered by our</span>
        <span className="oropla-swap">
          {leaving !== null && leaving !== index ? (
            <span className="oropla-phrase is-out" aria-hidden="true">
              {LINES[leaving].name}
            </span>
          ) : null}
          <span className="oropla-phrase" key={line.name}>
            {line.name}
          </span>
        </span>
      </h1>
      <p className="lede oropla-clause" aria-live="polite">
        {leaving !== null && leaving !== index ? (
          <span className="oropla-clause-line is-out" aria-hidden="true">
            {LINES[leaving].clause}
          </span>
        ) : null}
        <span className="oropla-clause-line" key={line.clause}>
          {line.clause}
        </span>
      </p>
      <div className="oropla-ticks">
        {LINES.map((item, itemIndex) => (
          <button
            key={item.name}
            type="button"
            className={itemIndex === index ? 'is-on' : undefined}
            aria-current={itemIndex === index ? 'true' : undefined}
            aria-label={item.name}
            onClick={() => onShow(itemIndex)}
          />
        ))}
      </div>
    </div>
  )
}

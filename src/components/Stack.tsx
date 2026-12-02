type IconName = 'radar' | 'join' | 'learn' | 'rise' | 'inbox' | 'truck' | 'schedule'

export type StackCard = {
  n: string
  total: string
  pill: string
  title: string
  line: string
  tone: string
  icon: IconName
}

function Icon({ name }: { name: IconName }) {
  const common = {
    viewBox: '0 0 120 120',
    fill: 'none',
    stroke: '#141414',
    strokeWidth: 2.4,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }
  if (name === 'radar') {
    return (
      <svg {...common}>
        <circle cx="60" cy="60" r="34" />
        <circle cx="60" cy="60" r="18" />
        <path d="M60 60 L88 36" />
        <circle cx="60" cy="60" r="3" fill="#141414" />
      </svg>
    )
  }
  if (name === 'join') {
    return (
      <svg {...common}>
        <circle cx="30" cy="36" r="10" />
        <circle cx="90" cy="30" r="10" />
        <circle cx="78" cy="88" r="10" />
        <path d="M38 42 L80 34 M38 44 L70 82 M84 40 L80 78" />
      </svg>
    )
  }
  if (name === 'learn') {
    return (
      <svg {...common}>
        <path d="M28 46 C28 30 92 30 92 46" />
        <path d="M28 60 C28 44 92 44 92 60" />
        <path d="M28 74 C28 58 92 58 92 74" />
      </svg>
    )
  }
  if (name === 'rise') {
    return (
      <svg {...common}>
        <path d="M22 86 C40 84 48 70 62 62 C76 54 84 40 98 28" />
        <path d="M74 28 H98 V52" />
      </svg>
    )
  }
  if (name === 'inbox') {
    return (
      <svg {...common}>
        <path d="M24 48 H96 V88 H24 Z" />
        <path d="M24 48 L60 70 L96 48" />
        <path d="M40 28 H80" />
      </svg>
    )
  }
  if (name === 'truck') {
    return (
      <svg {...common}>
        <path d="M18 70 V42 H68 V70" />
        <path d="M68 50 H88 L100 66 V70 H68" />
        <circle cx="36" cy="78" r="8" />
        <circle cx="82" cy="78" r="8" />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <path d="M28 30 H92" />
      <path d="M28 50 H78" />
      <path d="M28 70 H86" />
      <path d="M28 90 H64" />
    </svg>
  )
}

export function Stack({
  id,
  kicker,
  cards,
}: {
  id: string
  kicker: string
  cards: StackCard[]
}) {
  return (
    <section className="stack-section" id={id} aria-labelledby={`${id}-title`}>
      <p className="kicker" id={`${id}-title`}>
        {kicker}
      </p>
      <div className="stack">
        {cards.map((card, index) => (
          <article
            key={card.n}
            className="stack-card"
            style={{ backgroundColor: card.tone, top: 96 + index * 58, zIndex: index + 1 }}
          >
            <div className="stack-top">
              <span className="stack-pill">{card.pill}</span>
              <span className="stack-index">
                {card.n} / {card.total}
              </span>
            </div>
            <Icon name={card.icon} />
            <div className="stack-copy">
              <h3>{card.title}</h3>
              <p>{card.line}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

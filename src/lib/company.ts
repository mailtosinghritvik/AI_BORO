export type AuditArea = {
  id: string
  title: string
  body: string
  figure: string
}

export type Company = {
  host: string
  name: string
  trade: string
  line: string
  initials: string
  areas: AuditArea[]
}

export const EXAMPLES = [
  { label: 'A plumber', url: 'harper-and-sons-plumbing.com' },
  { label: 'A steel builder', url: 'field-and-iron-steel.com' },
  { label: 'A fleet', url: 'northline-freight.com' },
  { label: 'An electrician', url: 'lumen-electric.com' },
] as const

const SMALL = new Set(['and', 'of', 'the', 'for', 'a'])

type Trade = {
  id: string
  match: (host: string) => boolean
  trade: string
  line: string
  areas: (name: string) => AuditArea[]
}

function area(id: string, title: string, body: string, figure: string): AuditArea {
  return { id, title, body, figure }
}

const TRADES: Trade[] = [
  {
    id: 'plumber',
    match: (host) => host.includes('plumb'),
    trade: 'plumbing',
    line: 'You do the plumbing. Everything else is on us.',
    areas: (name) => [
      area(
        'search',
        'Search',
        `We will see who owns the first page when someone needs a plumber, and which pages of ${name} are doing that work.`,
        'Where you stand',
      ),
      area(
        'paid',
        'Paid',
        'We will separate the calls the ads actually buy from the spend that never becomes a job.',
        'What the spend buys',
      ),
      area(
        'chat',
        'Chat models',
        'We will ask the chat models for a plumber nearby and write down whether your name is in the answer.',
        'Whether you are named',
      ),
      area(
        'links',
        'Connections',
        'The site, the ads, the booking, and the books get read as one picture. If a tool has no door, we build the door.',
        'What is still apart',
      ),
    ],
  },
  {
    id: 'steel',
    match: (host) => host.includes('steel'),
    trade: 'steel buildings',
    line: 'You raise the buildings. Everything else is on us.',
    areas: (name) => [
      area(
        'search',
        'Search',
        `We will see how ${name} stands when someone looks for a steel building, a kit, or the company that can put one up.`,
        'Where you stand',
      ),
      area(
        'paid',
        'Paid',
        'We will read the ads the way a buyer reads them: which terms bring a real project, and which bring a tire-kicker.',
        'What the spend buys',
      ),
      area(
        'chat',
        'Chat models',
        'We will ask the chat models who builds steel buildings, and whether you are named.',
        'Whether you are named',
      ),
      area(
        'links',
        'Connections',
        'Drawings, quotes, the site, and the ads rarely share a record. We connect them, even when the software is old.',
        'What is still apart',
      ),
    ],
  },
  {
    id: 'fleet',
    match: (host) => /freight|fleet|logistic|trucking|haul/.test(host),
    trade: 'fleet and freight',
    line: 'You move the work. Everything else is on us.',
    areas: (name) => [
      area(
        'search',
        'Search',
        `We will see how ${name} shows up when a shipper looks for a carrier, and where the bigger names are simply louder.`,
        'Where you stand',
      ),
      area(
        'paid',
        'Paid',
        'We will trace the spend to the lanes and the leads, and leave the rest of the money where it is visible.',
        'What the spend buys',
      ),
      area(
        'chat',
        'Chat models',
        'We will ask the chat models for a carrier and see if your name comes back.',
        'Whether you are named',
      ),
      area(
        'links',
        'Connections',
        'A fleet tracker often has no interface a program can call. We still read it, the way a dispatcher would, and the reports come out in one place.',
        'What is still apart',
      ),
    ],
  },
  {
    id: 'electric',
    match: (host) => host.includes('electric'),
    trade: 'electrical',
    line: 'You do the electrical. Everything else is on us.',
    areas: (name) => [
      area(
        'search',
        'Search',
        `We will see who appears when a builder looks for an electrical contractor, and which jobs of ${name} the search can actually find.`,
        'Where you stand',
      ),
      area(
        'paid',
        'Paid',
        'We will tell the ads that buy a project from the ads that buy a click.',
        'What the spend buys',
      ),
      area(
        'chat',
        'Chat models',
        'We will ask the chat models for an electrical contractor and record whether you are in the reply.',
        'Whether you are named',
      ),
      area(
        'links',
        'Connections',
        'Parts lists arrive rough, from the field. We read them, ask when a line is unclear, and keep the answer for the next time.',
        'What is still apart',
      ),
    ],
  },
]

function hostOf(input: string): string | null {
  const raw = input.trim()
  if (!raw) return null
  const withProto = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`
  let host: string
  try {
    host = new URL(withProto).hostname
  } catch {
    return null
  }
  host = host.replace(/^www\./i, '').toLowerCase()
  if (!/^[a-z0-9.-]+$/.test(host) || !host.includes('.')) return null
  const tld = host.split('.').pop() ?? ''
  if (!/^[a-z]{2,}$/.test(tld)) return null
  return host
}

function labelOf(host: string): string {
  const parts = host.split('.')
  const last = parts[parts.length - 1] ?? ''
  const second = parts[parts.length - 2] ?? ''
  if (parts.length >= 3 && last.length === 2 && second.length <= 3) {
    return parts[parts.length - 3] ?? host
  }
  return parts.length >= 2 ? (parts[parts.length - 2] ?? host) : host
}

function loosen(label: string): string {
  if (label.includes('-') || label.includes('_')) return label
  const keywords = ['plumbing', 'plumber', 'steel', 'freight', 'logistics', 'electrical', 'electric', 'trucking', 'fleet', 'depot']
  for (const keyword of keywords) {
    if (label.toLowerCase().endsWith(keyword) && label.length > keyword.length) {
      return `${label.slice(0, -keyword.length)}-${keyword}`
    }
  }
  return label
}

function titleLabel(label: string): string {
  const words = loosen(label).split(/[-_]+/).filter(Boolean)
  if (words.length === 0) return label
  return words
    .map((word, index) => {
      const lower = word.toLowerCase()
      if (index > 0 && SMALL.has(lower)) return lower
      return lower.charAt(0).toUpperCase() + lower.slice(1)
    })
    .join(' ')
}

const BARE: Record<string, string> = {
  plumbing: 'Your plumbing company',
  plumber: 'Your plumbing company',
  plumbers: 'Your plumbing company',
  steel: 'Your steel company',
  freight: 'Your freight company',
  logistics: 'Your logistics company',
  fleet: 'Your fleet',
  electric: 'Your electrical company',
  electrical: 'Your electrical company',
  trucking: 'Your trucking company',
}

function displayName(label: string): string {
  const bare = label.toLowerCase().replace(/[-_]/g, '')
  return BARE[bare] ?? titleLabel(label)
}

function initials(name: string): string {
  const skip = new Set(['and', 'of', 'the', 'for', 'a', '&'])
  const parts = name.split(/\s+/).filter((word) => word && !skip.has(word.toLowerCase()))
  const letters = parts.map((word) => word[0]?.toUpperCase() ?? '').filter(Boolean)
  if (letters.length >= 2) return letters.slice(0, 3).join('')
  const compact = name.replace(/[^a-zA-Z]/g, '')
  return (compact.slice(0, 2) || 'AB').toUpperCase()
}

function fallbackAreas(name: string): AuditArea[] {
  return [
    area(
      'search',
      'Search',
      `We will see who owns the first page around ${name}, and where you stand against them.`,
      'Where you stand',
    ),
    area(
      'paid',
      'Paid',
      'We will separate the spend that turns into work from the spend that only turns into traffic.',
      'What the spend buys',
    ),
    area(
      'chat',
      'Chat models',
      `We will ask the chat models for a firm like ${name} and write down whether they name you.`,
      'Whether you are named',
    ),
    area(
      'links',
      'Connections',
      'The site, the ads, and the tools you already run get read together. If a system has no door, we build one.',
      'What is still apart',
    ),
  ]
}

export function readCompany(input: string): Company | null {
  const host = hostOf(input)
  if (!host) return null
  const label = labelOf(host)
  const name = displayName(label)
  const trade = TRADES.find((item) => item.match(host))
  if (!trade) {
    return {
      host,
      name,
      trade: 'the work',
      line: `You run ${name}. Everything else is on us.`,
      initials: initials(name),
      areas: fallbackAreas(name),
    }
  }
  return {
    host,
    name,
    trade: trade.trade,
    line: trade.line,
    initials: initials(name),
    areas: trade.areas(name),
  }
}

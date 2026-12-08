import { useEffect, useRef, useState } from 'react'
import type { Company } from '../lib/company'
import { LINES, useLeavingPhrase } from './OroplaHeadline'

type LinkItem = { title: string; line: string; href: string }

type Group = {
  id: string
  label: string
  href?: string
  items?: LinkItem[]
  more?: { label: string; href: string }
}

const GROUPS: Group[] = [
  {
    id: 'marketing',
    label: 'Marketing',
    items: [
      {
        title: 'Search',
        line: 'Who owns the first page when someone needs you.',
        href: '#audit',
      },
      {
        title: 'Chat models',
        line: 'Whether your name is in the answer.',
        href: '#audit',
      },
      {
        title: 'Paid',
        line: 'The calls the spend actually buys.',
        href: '#audit',
      },
      {
        title: 'The field',
        line: 'Search, the ads, and the tools, read as one picture.',
        href: '#network',
      },
    ],
    more: { label: 'See the audit', href: '#audit' },
  },
  {
    id: 'connections',
    label: 'Connections',
    items: [
      {
        title: 'The tools already running',
        line: 'The site, the books, and the booking, joined up.',
        href: '#network',
      },
      {
        title: 'A door, or we build one',
        line: 'Connected even when the old software has no interface.',
        href: '#loop',
      },
      {
        title: 'The books',
        line: 'From the inbox into the ledger. A person accepts the match.',
        href: '#proof',
      },
    ],
    more: { label: 'See the field', href: '#network' },
  },
  {
    id: 'automation',
    label: 'Automation',
    items: [
      {
        title: 'The loop',
        line: 'Read, connect, learn, and come back further on.',
        href: '#loop',
      },
      {
        title: 'The inbox',
        line: 'Invoices read, then accepted before they become a bill.',
        href: '#proof',
      },
      {
        title: 'The fleet',
        line: 'Reports pulled from a tracker with no interface.',
        href: '#proof',
      },
      {
        title: 'The schedule',
        line: 'Eleven hundred tasks, solved as someone types.',
        href: '#proof',
      },
    ],
    more: { label: "See what's already running", href: '#proof' },
  },
  { id: 'about', label: 'About', href: '#meeting' },
]

function visit(href: string) {
  const node = document.getElementById(href.slice(1))
  if (node) {
    node.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }
  document.getElementById('top')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  window.setTimeout(() => {
    document.querySelector<HTMLInputElement>('.url-field input')?.focus()
  }, 350)
}

export function Header({
  company,
  index,
  onPause,
}: {
  company: Company | null
  index: number
  onPause: (paused: boolean) => void
}) {
  const leaving = useLeavingPhrase(index)
  const line = LINES[index]
  const [open, setOpen] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const closeTimer = useRef<number | null>(null)
  const headerRef = useRef<HTMLElement>(null)
  const hoverOpened = useRef<string | null>(null)

  function cancelClose() {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current)
    closeTimer.current = null
  }

  function armClose() {
    cancelClose()
    closeTimer.current = window.setTimeout(() => setOpen(null), 180)
  }

  function go(href: string) {
    setOpen(null)
    setMenuOpen(false)
    visit(href)
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(null)
        setMenuOpen(false)
      }
    }
    function onPointer(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) {
        setOpen(null)
        setMenuOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPointer)
      cancelClose()
    }
  }, [])

  return (
    <header
      className="site-header"
      ref={headerRef}
      onMouseEnter={() => onPause(true)}
      onMouseLeave={() => onPause(false)}
    >
      <a className="wordmark" href="#top">
        Oropla
        {company ? <span className="header-host">{company.host}</span> : null}
      </a>
      <button
        className="nav-toggle"
        type="button"
        aria-expanded={menuOpen}
        onClick={() => {
          setMenuOpen((value) => !value)
          setOpen(null)
        }}
      >
        Menu
      </button>
      <nav className={menuOpen ? 'nav is-open' : 'nav'} aria-label="Primary">
        {GROUPS.map((group) =>
          group.items ? (
            <div
              className="nav-item"
              key={group.id}
              onMouseEnter={() => {
                cancelClose()
                hoverOpened.current = group.id
                setOpen(group.id)
              }}
              onMouseLeave={() => {
                hoverOpened.current = null
                armClose()
              }}
            >
              <button
                className="nav-trigger"
                type="button"
                aria-expanded={open === group.id}
                aria-controls={`${group.id}-menu`}
                onClick={() => {
                  if (hoverOpened.current === group.id) {
                    hoverOpened.current = null
                    setOpen(group.id)
                    return
                  }
                  setOpen((current) => (current === group.id ? null : group.id))
                }}
              >
                {group.label}
                <span className="chevron" aria-hidden="true" />
              </button>
              <div
                className={open === group.id ? 'nav-panel is-open' : 'nav-panel'}
                id={`${group.id}-menu`}
              >
                {group.items.map((item) => (
                  <a
                    key={item.title}
                    href={item.href}
                    onClick={(event) => {
                      event.preventDefault()
                      go(item.href)
                    }}
                  >
                    {item.title}
                    <span>{item.line}</span>
                  </a>
                ))}
                {group.more ? (
                  <a
                    className="nav-more"
                    href={group.more.href}
                    onClick={(event) => {
                      event.preventDefault()
                      go(group.more!.href)
                    }}
                  >
                    {group.more.label}
                    <span aria-hidden="true"> ›</span>
                  </a>
                ) : null}
              </div>
            </div>
          ) : (
            <a
              key={group.id}
              className="nav-trigger"
              href={group.href}
              onClick={(event) => {
                event.preventDefault()
                if (group.href) go(group.href)
              }}
            >
              {group.label}
            </a>
          ),
        )}
      </nav>
      <p className="header-line" aria-hidden="true">
        <span className="header-line-lead">powered by our</span>
        <span className="header-swap">
          {leaving !== null && leaving !== index ? (
            <span className="header-phrase is-out">{LINES[leaving].name}</span>
          ) : null}
          <span className="header-phrase" key={line.name}>
            {line.name}
          </span>
        </span>
      </p>
      <a
        className="talk"
        href="#meeting"
        onClick={(event) => {
          event.preventDefault()
          go('#meeting')
        }}
      >
        Talk to a person
      </a>
    </header>
  )
}

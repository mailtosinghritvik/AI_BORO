import { useEffect, useRef, useState } from 'react'
import { Audit } from './components/Audit'
import { Close } from './components/Close'
import { Door } from './components/Door'
import { FilmSlot } from './components/FilmSlot'
import { Header } from './components/Header'
import { Loop } from './components/Loop'
import { Network } from './components/Network'
import { Pitch } from './components/Pitch'
import { Proof } from './components/Proof'
import { Sky } from './components/Sky'
import { useOroplaSwap } from './components/OroplaHeadline'
import type { Company } from './lib/company'
import { loadLead, saveLead, type Lead } from './lib/lead'

export function App() {
  const [company, setCompany] = useState<Company | null>(null)
  const [saved, setSaved] = useState<Lead | null>(null)
  const [openHost, setOpenHost] = useState<string | null>(null)
  const storyRef = useRef<HTMLDivElement>(null)
  const oropla = useOroplaSwap()

  useEffect(() => {
    setSaved(loadLead())
  }, [])

  useEffect(() => {
    if (!company) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    storyRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  }, [company])

  useEffect(() => {
    document.title = company ? `Oropla — ${company.name}` : 'Oropla'
  }, [company])

  return (
    <>
      <a className="skip" href="#top">
        Skip to content
      </a>
      <Sky />
      <div className="vignette" aria-hidden="true" />
      <Header company={company} index={oropla.index} onPause={oropla.setPaused} />
      <main id="top">
        <Door
          started={company !== null}
          line={oropla.index}
          onShow={oropla.show}
          onPause={oropla.setPaused}
          onBegin={setCompany}
        />
        {company ? (
          <div className="story" ref={storyRef}>
            <FilmSlot />
            <Pitch company={company} />
            <Audit
              company={company}
              saved={saved}
              open={openHost === company.host}
              onOpen={(lead) => {
                saveLead(lead)
                setSaved(lead)
                setOpenHost(company.host)
              }}
            />
            <Network company={company} />
            <Loop />
            <Proof />
          </div>
        ) : null}
        <Close company={company} lead={company && openHost === company.host ? saved : null} />
      </main>
    </>
  )
}

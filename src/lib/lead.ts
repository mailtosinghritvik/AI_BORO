export type Lead = {
  name: string
  phone: string
  email: string
  host: string
  company: string
  trade: string
  at: string
}

const KEY = 'ai-boro-lead'

export function loadLead(): Lead | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<Lead>
    if (!parsed.name || !parsed.phone || !parsed.email) return null
    return {
      name: parsed.name,
      phone: parsed.phone,
      email: parsed.email,
      host: parsed.host ?? '',
      company: parsed.company ?? '',
      trade: parsed.trade ?? '',
      at: parsed.at ?? '',
    }
  } catch {
    return null
  }
}

export function saveLead(lead: Lead): void {
  // CRM hook: POST this same payload when an endpoint exists.
  localStorage.setItem(KEY, JSON.stringify(lead))
}

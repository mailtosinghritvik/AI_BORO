import { useEffect, useRef, useState } from 'react'
import { EXAMPLES, type Company } from '../lib/company'
import { FIELD, logoUrl } from '../lib/field'

const DEMO_HOSTS = new Set<string>(EXAMPLES.map((example) => example.url))

type Point = { x: number; y: number; r: number }

type Star = { x: number; y: number; parent: number }

function damp(current: number, target: number, rate: number, snap: boolean) {
  if (snap) return target
  const next = current + (target - current) * rate
  return Math.abs(target - next) < 0.0015 ? target : next
}

function mulberry32(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function visualDistance(x: number, y: number) {
  return Math.hypot(x, y * 0.62)
}

function buildStars(count: number): Star[] {
  const rand = mulberry32(20261130)
  const cols = Math.ceil(Math.sqrt(count * 1.7)) + 1
  const rows = Math.ceil((count * 1.45) / cols)
  const cells: { x: number; y: number }[] = []
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const x = ((col + 0.5 + (rand() - 0.5) * 0.92) / cols) * 2 - 1
      const y = ((row + 0.5 + (rand() - 0.5) * 0.92) / rows) * 2 - 1
      if (Math.abs(x) > 1 || Math.abs(y) > 1) continue
      if (visualDistance(x, y) < 0.28) continue
      cells.push({ x, y })
    }
  }
  for (let index = cells.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(rand() * (index + 1))
    const current = cells[index]
    cells[index] = cells[swap]
    cells[swap] = current
  }
  const placed = cells.slice(0, count)
  const minGap = 0.105
  for (let pass = 0; pass < 10; pass += 1) {
    for (let i = 0; i < placed.length; i += 1) {
      for (let j = i + 1; j < placed.length; j += 1) {
        const dx = placed[i].x - placed[j].x
        const dy = (placed[i].y - placed[j].y) * 0.62
        const dist = Math.hypot(dx, dy) || 0.0001
        if (dist >= minGap) continue
        const push = (minGap - dist) / 2
        const ux = dx / dist
        const uy = dy / dist
        placed[i].x += ux * push
        placed[i].y += (uy * push) / 0.62
        placed[j].x -= ux * push
        placed[j].y -= (uy * push) / 0.62
      }
    }
    for (const point of placed) {
      point.x = Math.max(-0.98, Math.min(0.98, point.x))
      point.y = Math.max(-0.98, Math.min(0.98, point.y))
      const dist = visualDistance(point.x, point.y)
      if (dist < 0.3 && dist > 0) {
        point.x *= 0.3 / dist
        point.y *= 0.3 / dist
      }
    }
  }
  placed.sort((a, b) => visualDistance(a.x, a.y) - visualDistance(b.x, b.y))
  const stars: Star[] = placed.map((point) => ({ x: point.x, y: point.y, parent: -1 }))
  const order = stars.map((_, index) => index)
  order.forEach((index, nth) => {
    if (nth < 7) return
    let best = -1
    let bestDist = Infinity
    for (let earlier = 0; earlier < nth; earlier += 1) {
      const other = order[earlier]
      const dist = visualDistance(stars[index].x - stars[other].x, stars[index].y - stars[other].y)
      if (dist < bestDist) {
        bestDist = dist
        best = other
      }
    }
    stars[index].parent = best
  })
  return stars
}

function routeHome(stars: Star[], start: number) {
  const path: number[] = []
  const seen = new Set<number>()
  let cursor = start
  while (cursor >= 0 && !seen.has(cursor)) {
    seen.add(cursor)
    path.push(cursor)
    cursor = stars[cursor].parent
  }
  return path
}

const STARS = buildStars(FIELD.length)

export function Network({ company }: { company: Company }) {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const inwardRef = useRef(false)
  const flowRef = useRef(0)
  const hoverRef = useRef<number | null>(null)
  const pointsRef = useRef<Point[]>([])
  const viewRef = useRef({ cx: 0, cy: 0 })
  const [inward, setInward] = useState(false)
  const [hover, setHover] = useState<number | null>(null)
  const [logoOk, setLogoOk] = useState(true)
  const [arrived, setArrived] = useState(0)
  const arrivedRef = useRef(0)

  useEffect(() => {
    inwardRef.current = inward
  }, [inward])

  useEffect(() => {
    setLogoOk(true)
    setInward(false)
    inwardRef.current = false
    flowRef.current = 0
    arrivedRef.current = 0
    setArrived(0)
  }, [company.host])

  useEffect(() => {
    const canvas = canvasRef.current
    const section = sectionRef.current
    if (!canvas || !section) return
    const context = canvas.getContext('2d')
    if (!context) return
    const ctx = context
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const count = FIELD.length
    const images: (HTMLImageElement | null)[] = Array.from({ length: count }, () => null)
    for (let i = 0; i < count; i += 1) {
      const img = new Image()
      const index = i
      img.onload = () => {
        images[index] = img
      }
      img.src = logoUrl(FIELD[index].domain)
    }

    const appear = Array.from({ length: count }, () => 0)
    let seenFor = 0
    let lastTick: number | null = null
    let lastAnnounce = 0

    const visibleAt = (elapsed: number) => {
      if (elapsed < 1600) return 0
      if (elapsed < 2600) return 1
      if (elapsed < 3600) return 2
      if (elapsed < 4400) return 3
      const t = (elapsed - 4400) / 1000
      return Math.min(count, 3 + Math.floor(t * t * 8))
    }

    let raf = 0
    let width = 0
    let height = 0

    const resize = () => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (now: number) => {
      flowRef.current = damp(flowRef.current, inwardRef.current ? 1 : 0, 0.055, reduced)
      const flow = flowRef.current
      const box = section.getBoundingClientRect()
      const inView = box.top < window.innerHeight * 0.82 && box.bottom > 120
      if (reduced) {
        for (let index = 0; index < count; index += 1) appear[index] = 1
        if (arrivedRef.current !== count) {
          arrivedRef.current = count
          setArrived(count)
        }
      } else {
        if (inView) {
          if (lastTick !== null) seenFor += now - lastTick
          lastTick = now
        } else {
          lastTick = null
        }
        const goal = visibleAt(seenFor)
        for (let index = 0; index < count; index += 1) {
          appear[index] = damp(appear[index], index < goal ? 1 : 0, index < 6 ? 0.035 : 0.07, false)
        }
        if (goal !== arrivedRef.current && (goal <= 6 || goal >= count || now - lastAnnounce > 140)) {
          arrivedRef.current = goal
          lastAnnounce = now
          setArrived(goal)
        }
      }

      ctx.clearRect(0, 0, width, height)
      const cx = width / 2
      const cy = height * 0.43
      viewRef.current = { cx, cy }
      const reachX = Math.min(width * 0.46, height * 0.7)
      const reachY = Math.min(height * 0.33, width * 0.3)
      let minGap = Infinity
      const raw: { x: number; y: number }[] = []
      for (let index = 0; index < count; index += 1) {
        raw.push({ x: STARS[index].x * reachX, y: STARS[index].y * reachY })
      }
      for (let i = 0; i < count; i += 1) {
        for (let j = i + 1; j < count; j += 1) {
          minGap = Math.min(minGap, Math.hypot(raw[i].x - raw[j].x, raw[i].y - raw[j].y))
        }
      }
      const nodeR = Math.max(11, Math.min(16, minGap * 0.34))
      const points: Point[] = raw.map((point, index) => {
        const grown = appear[index]
        const dist = Math.hypot(point.x, point.y) || 1
        const clear = 74 + nodeR
        const scale = dist < clear ? clear / dist : 1
        return {
          x: point.x * scale * grown,
          y: point.y * scale * grown,
          r: nodeR,
        }
      })
      pointsRef.current = points

      const focus = hoverRef.current
      const home = focus === null ? [] : routeHome(STARS, focus)
      const onRoute = new Set(home)

      ctx.save()
      ctx.translate(cx, cy)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      const quiet = focus === null ? 0.3 + flow * 0.28 : 0.12
      for (let index = 0; index < count; index += 1) {
        if (appear[index] < 0.82 || onRoute.has(index)) continue
        const parent = STARS[index].parent
        if (parent >= 0 && appear[parent] < 0.82) continue
        ctx.beginPath()
        ctx.moveTo(points[index].x, points[index].y)
        if (parent < 0) ctx.lineTo(0, 0)
        else ctx.lineTo(points[parent].x, points[parent].y)
        ctx.lineWidth = 1.05
        ctx.strokeStyle = `rgba(243, 239, 230, ${quiet})`
        ctx.stroke()
      }

      for (let index = 0; index < count; index += 1) {
        const grown = appear[index]
        if (grown < 0.04) continue
        const point = points[index]
        const node = FIELD[index]
        const radius = point.r * (0.55 + 0.45 * grown)
        ctx.beginPath()
        ctx.fillStyle = node.hue
        ctx.arc(point.x, point.y, radius, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.fillStyle = 'rgba(255, 255, 255, 0.96)'
        ctx.arc(point.x, point.y, radius * 0.64, 0, Math.PI * 2)
        ctx.fill()
        const img = images[index]
        const logo = radius * 0.96
        if (img) {
          ctx.drawImage(img, point.x - logo / 2, point.y - logo / 2, logo, logo)
        } else {
          ctx.fillStyle = '#141414'
          ctx.font = `600 ${Math.round(radius * 0.72)}px "Instrument Sans", sans-serif`
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(node.name.slice(0, 1), point.x, point.y + 1)
        }
        if (onRoute.has(index)) {
          ctx.beginPath()
          ctx.lineWidth = 2
          ctx.strokeStyle = 'rgba(243, 239, 230, 0.95)'
          ctx.arc(point.x, point.y, radius + 3.5, 0, Math.PI * 2)
          ctx.stroke()
        }
      }

      if (home.length > 0 && appear[home[0]] > 0.82) {
        ctx.beginPath()
        ctx.moveTo(points[home[0]].x, points[home[0]].y)
        for (let step = 1; step < home.length; step += 1) {
          ctx.lineTo(points[home[step]].x, points[home[step]].y)
        }
        ctx.lineTo(0, 0)
        ctx.lineWidth = 2.6
        ctx.strokeStyle = 'rgba(243, 239, 230, 0.96)'
        ctx.stroke()
      }

      ctx.restore()
    }

    const loop = (now: number) => {
      if (canvas.clientWidth !== width || canvas.clientHeight !== height) resize()
      draw(now)
      raf = requestAnimationFrame(loop)
    }

    resize()
    raf = requestAnimationFrame(loop)
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [company.host])

  function pickNode(clientX: number, clientY: number) {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    const x = clientX - rect.left - viewRef.current.cx
    const y = clientY - rect.top - viewRef.current.cy
    let best = -1
    let bestD = Infinity
    pointsRef.current.forEach((point, index) => {
      const dist = Math.hypot(point.x - x, point.y - y)
      if (dist < point.r + 12 && dist < bestD) {
        bestD = dist
        best = index
      }
    })
    return best >= 0 ? best : null
  }

  function setHoverIfChanged(next: number | null) {
    if (hoverRef.current === next) return
    hoverRef.current = next
    setHover(next)
  }

  const hovered = hover === null ? null : FIELD[hover]
  const connecting = arrived > 0 && arrived < FIELD.length ? FIELD[arrived - 1] : null
  const caption =
    arrived < FIELD.length
      ? arrived === 0
        ? `${company.name} sits in the center.`
        : `${connecting?.name} connects.`
      : inward
        ? `Everything runs into ${company.name}.`
        : hovered
          ? hovered.name
          : `${FIELD.length} connections around ${company.name}.`

  return (
    <section className="network" id="network" ref={sectionRef} aria-labelledby="network-title">
      <div className="network-sticky">
        <canvas
          ref={canvasRef}
          className="network-canvas"
          onPointerMove={(event) => {
            setHoverIfChanged(pickNode(event.clientX, event.clientY))
          }}
          onPointerLeave={() => setHoverIfChanged(null)}
          onClick={(event) => {
            const hit = pickNode(event.clientX, event.clientY)
            if (hit === null) return
            setHoverIfChanged(hit)
            setInward(true)
          }}
        />
        <button
          className="mark"
          type="button"
          data-phase={inward ? '2' : '1'}
          onClick={() => setInward((value) => !value)}
          aria-label={
            inward
              ? `Let the field around ${company.name} move again`
              : `Draw every connection into ${company.name}`
          }
        >
          {logoOk && !DEMO_HOSTS.has(company.host) ? (
            <img
              src={logoUrl(company.host, 128)}
              alt=""
              onError={() => setLogoOk(false)}
            />
          ) : (
            <span>{company.initials}</span>
          )}
        </button>
        <div className="network-copy">
          <p className="kicker" id="network-title">
            The field
          </p>
          <p className="caption" aria-live="polite">
            {caption}
          </p>
        </div>
      </div>
    </section>
  )
}

import { useEffect, useRef, useState } from 'react'
import { EXAMPLES, type Company } from '../lib/company'
import { FIELD, logoUrl } from '../lib/field'

const DEMO_HOSTS = new Set<string>(EXAMPLES.map((example) => example.url))

const GOLDEN = Math.PI * (3 - Math.sqrt(5))

type Point = { x: number; y: number; r: number }

type Particle = {
  kind: 'spoke' | 'mesh'
  i: number
  j: number
  t: number
  speed: number
  dir: 1 | -1
}

function damp(current: number, target: number, rate: number, snap: boolean) {
  if (snap) return target
  const next = current + (target - current) * rate
  return Math.abs(target - next) < 0.0015 ? target : next
}

function rgb(hex: string) {
  const h = hex.replace('#', '')
  const n = Number.parseInt(h, 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

function polygon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  sides: number,
  spin: number,
) {
  ctx.beginPath()
  for (let i = 0; i < sides; i += 1) {
    const angle = spin + (i / sides) * Math.PI * 2 - Math.PI / 2
    const px = x + Math.cos(angle) * radius
    const py = y + Math.sin(angle) * radius
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
}

function drawShape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  kind: number,
  spin: number,
) {
  ctx.beginPath()
  if (kind === 0) {
    ctx.arc(x, y, radius, 0, Math.PI * 2)
  } else if (kind === 1) {
    const side = radius * 1.75
    ctx.roundRect(x - side / 2, y - side / 2, side, side, radius * 0.48)
  } else if (kind === 2) {
    polygon(ctx, x, y, radius, 6, spin)
  } else if (kind === 3) {
    polygon(ctx, x, y, radius * 1.05, 5, spin)
  } else {
    const steps = 11
    for (let i = 0; i <= steps; i += 1) {
      const angle = (i / steps) * Math.PI * 2
      const wobble = 0.78 + 0.22 * Math.sin(angle * 3 + spin * 4)
      const px = x + Math.cos(angle) * radius * wobble
      const py = y + Math.sin(angle) * radius * wobble
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.closePath()
  }
}

function layoutUnit(index: number, count: number) {
  const t = (index + 0.5) / count
  return {
    x: Math.cos(index * GOLDEN) * Math.sqrt(t),
    y: Math.sin(index * GOLDEN) * Math.sqrt(t),
  }
}

function buildMesh(count: number) {
  const pts = Array.from({ length: count }, (_, index) => layoutUnit(index, count))
  const pairs: [number, number][] = []
  const seen = new Set<string>()
  for (let i = 0; i < count; i += 1) {
    const near: { j: number; d: number }[] = []
    for (let j = 0; j < count; j += 1) {
      if (i === j) continue
      near.push({
        j,
        d: Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y),
      })
    }
    near.sort((a, b) => a.d - b.d)
    for (const pick of near.slice(0, 2)) {
      const a = Math.min(i, pick.j)
      const b = Math.max(i, pick.j)
      const key = `${a}-${b}`
      if (seen.has(key)) continue
      seen.add(key)
      pairs.push([a, b])
    }
  }
  return pairs
}

const MESH = buildMesh(FIELD.length)

export function Network({ company }: { company: Company }) {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const inwardRef = useRef(false)
  const flowRef = useRef(0)
  const progressRef = useRef(0)
  const hoverRef = useRef<number | null>(null)
  const pointsRef = useRef<Point[]>([])
  const viewRef = useRef({ cx: 0, cy: 0, rot: 0, zoom: 1, yScale: 1 })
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

    const particles: Particle[] = []
    for (let i = 0; i < count; i += 1) {
      const speed = 0.00045 + Math.random() * 0.00035
      particles.push({ kind: 'spoke', i, j: -1, t: Math.random(), speed, dir: 1 })
      particles.push({ kind: 'spoke', i, j: -1, t: Math.random(), speed: speed * 0.85, dir: -1 })
    }
    for (const [a, b] of MESH) {
      const speed = 0.0003 + Math.random() * 0.00025
      particles.push({ kind: 'mesh', i: a, j: b, t: Math.random(), speed, dir: 1 })
      particles.push({ kind: 'mesh', i: a, j: b, t: Math.random(), speed: speed * 0.85, dir: -1 })
    }

    let raf = 0
    let width = 0
    let height = 0

    const onScroll = () => {
      const rect = section.getBoundingClientRect()
      const total = rect.height - window.innerHeight
      progressRef.current = total <= 0 ? 0 : Math.min(1, Math.max(0, -rect.top / total))
    }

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
      const progress = progressRef.current

      for (const particle of particles) {
        particle.t += particle.dir * particle.speed
        if (particle.t > 1) particle.t -= 1
        if (particle.t < 0) particle.t += 1
      }

      ctx.clearRect(0, 0, width, height)
      const cx = width / 2
      const cy = height * 0.46
      const rot = (progress - 0.35) * 0.42 + (reduced ? 0 : now / 18000)
      const zoom = 0.92 + progress * 0.16
      const yScale = 0.86 + progress * 0.1
      viewRef.current = { cx, cy, rot, zoom, yScale }

      const unit = Math.min(width, height)
      const inner = Math.max(72, unit * 0.13)
      const outer = unit * (width < 700 ? 0.52 : 0.62)
      const nodeR = Math.max(14, Math.min(28, outer / 15))
      const points: Point[] = []
      for (let index = 0; index < count; index += 1) {
        const spot = layoutUnit(index, count)
        const span = Math.hypot(spot.x, spot.y) || 1
        const dist = inner + (outer - inner) * span
        points.push({
          x: (spot.x / span) * dist,
          y: (spot.y / span) * dist,
          r: nodeR,
        })
      }
      pointsRef.current = points

      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(rot)
      ctx.scale(zoom, zoom * yScale)

      const focus = hoverRef.current
      ctx.setLineDash([1.5, 7])
      ctx.lineWidth = 1
      for (let index = 0; index < count; index += 1) {
        const grown = appear[index]
        if (grown < 0.04) continue
        const point = points[index]
        const color = rgb(FIELD[index].hue)
        const hot = focus === index
        ctx.beginPath()
        ctx.setLineDash(hot ? [] : [1.5, 7])
        ctx.lineWidth = hot ? 2.4 : 1
        ctx.strokeStyle = hot
          ? `rgba(243, 239, 230, ${0.95 * grown})`
          : `rgba(${color.r}, ${color.g}, ${color.b}, ${(focus === null ? 0.22 : 0.08) * grown})`
        ctx.moveTo(0, 0)
        ctx.lineTo(point.x * grown, point.y * grown)
        ctx.stroke()
      }
      for (const [a, b] of MESH) {
        if (appear[a] < 0.82 || appear[b] < 0.82) continue
        const hot = focus === a || focus === b
        if (focus !== null && !hot) continue
        const color = rgb(FIELD[a].hue)
        ctx.beginPath()
        ctx.setLineDash(hot ? [] : [1.5, 7])
        ctx.lineWidth = hot ? 1.6 : 1
        ctx.strokeStyle = hot
          ? 'rgba(243, 239, 230, 0.55)'
          : `rgba(${color.r}, ${color.g}, ${color.b}, 0.28)`
        ctx.moveTo(points[a].x, points[a].y)
        ctx.lineTo(points[b].x, points[b].y)
        ctx.stroke()
      }
      ctx.setLineDash([])
      ctx.lineWidth = 1

      for (const particle of particles) {
        if (appear[particle.i] < 0.72) continue
        if (particle.kind === 'mesh' && appear[particle.j] < 0.72) continue
        const related = focus === null || focus === particle.i || focus === particle.j
        if (focus !== null && particle.kind === 'mesh' && !related) continue
        const from = points[particle.i]
        const to = particle.kind === 'spoke' ? { x: 0, y: 0 } : points[particle.j]
        if (!from || !to) continue
        const hot = focus !== null && related
        const passes = hot ? [0, 0.5] : [0]
        for (const shift of passes) {
          for (let trail = 0; trail < 4; trail += 1) {
            const t = (((particle.t + shift - particle.dir * trail * 0.02) % 1) + 1) % 1
            const x = to.x + (from.x - to.x) * t
            const y = to.y + (from.y - to.y) * t
            const alpha = (hot ? 1 : focus === null ? 0.72 : 0.16) * (1 - trail / 4)
            ctx.beginPath()
            ctx.fillStyle = `rgba(243, 239, 230, ${alpha})`
            ctx.arc(x, y, hot ? (trail === 0 ? 3.1 : 1.6) : trail === 0 ? 2.1 : 1.05, 0, Math.PI * 2)
            ctx.fill()
          }
        }
      }

      for (let index = 0; index < count; index += 1) {
        const grown = appear[index]
        if (grown < 0.04) continue
        const point = points[index]
        const node = FIELD[index]
        const x = point.x * grown
        const y = point.y * grown
        const radius = point.r * (0.45 + 0.55 * grown)
        ctx.fillStyle = node.hue
        drawShape(ctx, x, y, radius, 0, index)
        ctx.fill()
        ctx.beginPath()
        ctx.fillStyle = 'rgba(255, 255, 255, 0.94)'
        ctx.arc(x, y, radius * 0.62, 0, Math.PI * 2)
        ctx.fill()
        const img = images[index]
        const logo = radius * 0.92
        if (img) {
          ctx.drawImage(img, x - logo / 2, y - logo / 2, logo, logo)
        } else {
          ctx.fillStyle = '#141414'
          ctx.font = `600 ${Math.round(radius * 0.7)}px "Instrument Sans", sans-serif`
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(node.name.slice(0, 1), x, y + 1)
        }
      }

      ctx.restore()

      const glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, 120 + flow * 50)
      glow.addColorStop(0, `rgba(214, 173, 242, ${0.2 + flow * 0.35})`)
      glow.addColorStop(0.45, `rgba(116, 185, 255, ${0.08 + flow * 0.12})`)
      glow.addColorStop(1, 'rgba(116, 185, 255, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(cx, cy, 140 + flow * 40, 0, Math.PI * 2)
      ctx.fill()
    }

    const loop = (now: number) => {
      onScroll()
      if (canvas.clientWidth !== width || canvas.clientHeight !== height) resize()
      draw(now)
      raf = requestAnimationFrame(loop)
    }

    resize()
    onScroll()
    raf = requestAnimationFrame(loop)
    window.addEventListener('resize', resize)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', onScroll)
    }
  }, [company.host])

  function worldFrom(clientX: number, clientY: number) {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    const { cx, cy, rot, zoom, yScale } = viewRef.current
    const sx = clientX - rect.left - cx
    const sy = clientY - rect.top - cy
    const c = Math.cos(-rot)
    const s = Math.sin(-rot)
    const rx = sx * c - sy * s
    const ry = sx * s + sy * c
    return { x: rx / zoom, y: ry / (zoom * yScale) }
  }

  function pickNode(clientX: number, clientY: number) {
    const world = worldFrom(clientX, clientY)
    if (!world) return null
    let best = -1
    let bestD = 34
    pointsRef.current.forEach((point, index) => {
      const d = Math.hypot(point.x - world.x, point.y - world.y)
      if (d < bestD) {
        bestD = d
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

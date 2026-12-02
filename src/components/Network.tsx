import { useEffect, useRef, useState } from 'react'
import { EXAMPLES, type Company } from '../lib/company'
import { FIELD, logoUrl } from '../lib/field'

const DEMO_HOSTS = new Set<string>(EXAMPLES.map((example) => example.url))

const TILT = 0.38

type Point = { x: number; y: number; z: number; r: number }

type Body = {
  ring: number
  slot: number
  slots: number
  phase: number
  speed: number
}

function damp(current: number, target: number, rate: number, snap: boolean) {
  if (snap) return target
  const next = current + (target - current) * rate
  return Math.abs(target - next) < 0.0015 ? target : next
}

function ringCounts(count: number) {
  const shares = [0.16, 0.24, 0.28, 0.32]
  const counts = shares.map((share) => Math.max(8, Math.round(count * share)))
  counts[counts.length - 1] += count - counts.reduce((sum, value) => sum + value, 0)
  return counts
}

function buildOrbits(count: number) {
  const counts = ringCounts(count)
  const groups: number[][] = []
  const bodies: Body[] = new Array(count)
  const links: [number, number][] = []
  let index = 0
  counts.forEach((slots, ring) => {
    const members: number[] = []
    for (let slot = 0; slot < slots; slot += 1) {
      bodies[index] = {
        ring,
        slot,
        slots,
        phase: (slot / slots) * Math.PI * 2 + (ring % 2) * (Math.PI / slots),
        speed: (Math.PI * 2) / (64000 + ring * 26000),
      }
      members.push(index)
      index += 1
    }
    groups.push(members)
  })
  groups.forEach((members, ring) => {
    members.forEach((id, slot) => {
      links.push([id, members[(slot + 1) % members.length]])
      if (ring === 0 || slot % 4 !== 0) return
      const inner = groups[ring - 1]
      const partner = inner[Math.floor((slot * inner.length) / members.length) % inner.length]
      links.push([id, partner])
    })
  })
  return { bodies, links, groups }
}

function place(radius: number, theta: number, camera: number) {
  const x0 = Math.cos(theta) * radius
  const y0 = Math.sin(theta) * radius
  const y = y0 * Math.cos(TILT)
  const z = y0 * Math.sin(TILT)
  const persp = camera / (camera - z)
  return { x: x0 * persp, y: y * persp, z }
}

const ORBITS = buildOrbits(FIELD.length)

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
      ctx.clearRect(0, 0, width, height)
      const cx = width / 2
      const cy = height * 0.43
      viewRef.current = { cx, cy, rot: 0, zoom: 1, yScale: 1 }

      const outer = Math.min(width * 0.46, height * 0.4)
      const inner = Math.max(120, Math.min(outer * 0.42, 156))
      const ringCount = ORBITS.groups.length
      const radial = (outer - inner) / (ringCount - 1)
      const tightest = ORBITS.groups.reduce((min, members, ring) => {
        const radius = inner + (ring / (ringCount - 1)) * (outer - inner)
        const spacing = ((Math.PI * 2 * radius) / members.length) * Math.cos(TILT)
        return Math.min(min, spacing)
      }, 999)
      const nodeR = Math.max(10, Math.min(16, radial * Math.cos(TILT) * 0.3, tightest * 0.28))
      const camera = outer * 6.5
      const radiusFor = (ring: number) => inner + (ring / (ringCount - 1)) * (outer - inner)
      const points: Point[] = []
      for (let index = 0; index < count; index += 1) {
        const body = ORBITS.bodies[index]
        const radius = radiusFor(body.ring)
        const theta = reduced ? body.phase : body.phase + now * body.speed
        const placed = place(radius, theta, camera)
        const grown = appear[index]
        points.push({
          x: placed.x * grown,
          y: placed.y * grown,
          z: placed.z,
          r: nodeR,
        })
      }
      pointsRef.current = points

      ctx.save()
      ctx.translate(cx, cy)
      ctx.lineCap = 'round'

      for (let ring = 0; ring < ringCount; ring += 1) {
        const members = ORBITS.groups[ring]
        const ready =
          members.reduce((sum, index) => sum + appear[index], 0) / members.length
        if (ready < 0.08) continue
        const radius = radiusFor(ring)
        ctx.beginPath()
        for (let step = 0; step <= 120; step += 1) {
          const placed = place(radius, (step / 120) * Math.PI * 2, camera)
          if (step === 0) ctx.moveTo(placed.x, placed.y)
          else ctx.lineTo(placed.x, placed.y)
        }
        ctx.lineWidth = 1
        ctx.strokeStyle = `rgba(243, 239, 230, ${0.1 * ready})`
        ctx.stroke()
      }

      const focus = hoverRef.current
      const stroke = (hot: boolean) => {
        ctx.lineWidth = hot ? 2.15 : 1.15
        ctx.strokeStyle = `rgba(243, 239, 230, ${hot ? 0.95 : 0.34 + flow * 0.3})`
      }
      for (const index of ORBITS.groups[0]) {
        if (appear[index] < 0.82) continue
        stroke(focus === index)
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(points[index].x, points[index].y)
        ctx.stroke()
      }
      for (const [a, b] of ORBITS.links) {
        if (appear[a] < 0.82 || appear[b] < 0.82) continue
        stroke(focus === a || focus === b)
        ctx.beginPath()
        ctx.moveTo(points[a].x, points[a].y)
        ctx.lineTo(points[b].x, points[b].y)
        ctx.stroke()
      }

      const order = points.map((_, index) => index).sort((a, b) => points[a].z - points[b].z)
      for (const index of order) {
        const grown = appear[index]
        if (grown < 0.04) continue
        const point = points[index]
        const node = FIELD[index]
        const radius = point.r * (0.55 + 0.45 * grown)
        const depth = Math.max(0, Math.min(1, (point.z / outer + 1) / 2))
        ctx.globalAlpha = 0.9 + 0.1 * depth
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
          ctx.font = `600 ${Math.round(radius * 0.7)}px "Instrument Sans", sans-serif`
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(node.name.slice(0, 1), point.x, point.y + 1)
        }
        ctx.globalAlpha = 1
      }

      ctx.restore()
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

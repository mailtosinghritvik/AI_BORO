import { useEffect, useRef } from 'react'

type Star = {
  x: number
  y: number
  r: number
  a: number
  tw: number
}

type Shot = {
  x: number
  y: number
  vx: number
  vy: number
  life: number
}

export function Sky() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const stars: Star[] = Array.from({ length: 110 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.15 + 0.2,
      a: Math.random() * 0.55 + 0.12,
      tw: Math.random() * Math.PI * 2,
    }))
    let shot: Shot | null = null
    let raf = 0
    let width = 0
    let height = 0

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (now: number) => {
      ctx.clearRect(0, 0, width, height)
      const drift = reduced ? 0 : window.scrollY * 0.06
      for (const star of stars) {
        const twinkle = reduced ? 1 : 0.55 + Math.sin(now / 900 + star.tw) * 0.45
        ctx.beginPath()
        ctx.fillStyle = `rgba(243, 239, 230, ${star.a * twinkle})`
        ctx.arc(star.x * width, star.y * height * 1.2 - drift, star.r, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!reduced) {
        if (!shot && Math.random() < 0.004) {
          shot = {
            x: width * (0.15 + Math.random() * 0.5),
            y: height * (0.08 + Math.random() * 0.35),
            vx: 7 + Math.random() * 4,
            vy: 2.4 + Math.random() * 1.6,
            life: 1,
          }
        }
        if (shot) {
          ctx.strokeStyle = `rgba(230, 211, 168, ${shot.life * 0.85})`
          ctx.lineWidth = 1.2
          ctx.beginPath()
          ctx.moveTo(shot.x, shot.y)
          ctx.lineTo(shot.x - shot.vx * 7, shot.y - shot.vy * 7)
          ctx.stroke()
          shot.x += shot.vx
          shot.y += shot.vy
          shot.life -= 0.012
          if (shot.life <= 0) shot = null
        }
      }
    }

    const loop = (now: number) => {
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
  }, [])

  return <canvas ref={ref} className="sky" aria-hidden="true" />
}

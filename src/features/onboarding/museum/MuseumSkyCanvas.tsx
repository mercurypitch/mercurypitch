// ============================================================
// MuseumSkyCanvas — 60fps animated Day & Starry Night sky engine
// ============================================================
//
// Draws behind the transparent-sky white-marble cloister cutout so the sky
// is genuinely alive: multi-depth twinkling stars, Milky Way wisps, silk
// Mercury spectrum aurora ribbons, true alpha-masked crescent moon,
// occasional shooting stars, sunlit or moonlit drifting cumulus clouds,
// soft atmospheric skylight, and spring-damped pointer parallax.

import type { JSX } from 'solid-js'
import { createEffect, on, onCleanup, onMount } from 'solid-js'
import { prefersReducedMotion } from '@/components/room-kit/reduced-motion'
import type { ResolvedAtmosphere } from './museum-data'

export interface MuseumSkyCanvasProps {
  atmosphere: () => ResolvedAtmosphere
  /** Normalized pointer offset (-1..1) for subtle spring parallax. */
  parallax: () => { readonly x: number; readonly y: number }
  /** Pause animation frames while offscreen (e.g. embedded card scrolled away). */
  paused?: () => boolean
  /** How wide the sky is, px. A canvas wider than that shows the same sky once
   *  more beside it, for a card that pushes the canvas along (Home's). Without
   *  it the sky is as wide as the canvas. */
  skyWidth?: () => number
  class?: string
}

interface Star {
  x: number
  y: number
  r: number
  depth: number
  baseAlpha: number
  freq: number
  phase: number
  hue: string
  hero: boolean
}

interface CloudPuff {
  x: number
  y: number
  rx: number
  ry: number
  speed: number
  layer: number
  opacity: number
}

interface ShootingStar {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  len: number
}

interface DustMote {
  x: number
  y: number
  r: number
  vy: number
  vx: number
  phase: number
}

function makeRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 0xffffffff
  }
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function lerpRgb(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  t: number,
  alpha = 1,
): string {
  const r = Math.round(lerp(a[0], b[0], t))
  const g = Math.round(lerp(a[1], b[1], t))
  const bl = Math.round(lerp(a[2], b[2], t))
  return alpha >= 0.999
    ? `rgb(${r},${g},${bl})`
    : `rgba(${r},${g},${bl},${alpha.toFixed(3)})`
}

/** Build a true alpha-cutout crescent moon sprite (zero opaque dark disc). */
function makeCrescentSprite(radiusPx: number): HTMLCanvasElement {
  const size = Math.ceil(radiusPx * 3)
  const off = document.createElement('canvas')
  off.width = size
  off.height = size
  const octx = off.getContext('2d')
  if (octx === null) return off
  const cx = size / 2
  const cy = size / 2

  // Luminous ivory-silver lunar disc with subtle limb shading
  const grad = octx.createRadialGradient(
    cx + radiusPx * 0.25,
    cy + radiusPx * 0.15,
    radiusPx * 0.1,
    cx,
    cy,
    radiusPx,
  )
  grad.addColorStop(0, '#ffffff')
  grad.addColorStop(0.7, '#eaf2ff')
  grad.addColorStop(1, '#c5dcf7')
  octx.fillStyle = grad
  octx.beginPath()
  octx.arc(cx, cy, radiusPx, 0, Math.PI * 2)
  octx.fill()

  // Carve the shadow side with real alpha transparency (destination-out)
  octx.globalCompositeOperation = 'destination-out'
  octx.fillStyle = '#000000'
  octx.beginPath()
  octx.arc(
    cx - radiusPx * 0.42,
    cy - radiusPx * 0.24,
    radiusPx * 0.88,
    0,
    Math.PI * 2,
  )
  octx.fill()
  octx.globalCompositeOperation = 'source-over'
  return off
}

export function MuseumSkyCanvas(props: MuseumSkyCanvasProps): JSX.Element {
  let canvas: HTMLCanvasElement | undefined
  let paused = false
  let controller: {
    readonly redrawIfReduced: () => void
    readonly refit: () => void
    readonly syncPaused: (nextPaused: boolean) => void
  } | null = null

  createEffect(
    on(
      () => props.atmosphere(),
      () => {
        controller?.redrawIfReduced()
      },
      { defer: true },
    ),
  )

  createEffect(
    on(
      () => props.skyWidth?.(),
      () => controller?.refit(),
      { defer: true },
    ),
  )

  createEffect(() => {
    paused = props.paused?.() === true
    controller?.syncPaused(paused)
  })

  onMount(() => {
    const el = canvas
    if (el === undefined) return
    const ctx = el.getContext('2d')
    if (ctx === null) return

    const reduced = prefersReducedMotion()
    const rng = makeRng(20261231)

    const starTints = [
      '255,255,255',
      '214,235,255',
      '190,222,255',
      '255,241,218',
      '196,246,242',
    ]

    // 290 stars across three depth tiers + Milky Way diagonal cluster boost
    const stars: Star[] = Array.from({ length: 290 }, (_, i) => {
      const hero = i < 18
      const inBand = i >= 18 && i < 120
      let x = rng()
      let y = Math.pow(rng(), 1.24) * 0.78
      if (inBand) {
        const t = rng()
        x = Math.min(0.98, Math.max(0.01, t * 0.78 + (rng() - 0.5) * 0.16))
        y = Math.min(
          0.66,
          Math.max(0.01, 0.46 - t * 0.42 + (rng() - 0.5) * 0.14),
        )
      }
      const depth = hero ? 0.96 : 0.22 + rng() * 0.78
      return {
        x,
        y,
        r: hero ? 1.45 + rng() * 0.85 : 0.45 + rng() * 1.15,
        depth,
        baseAlpha: hero ? 0.84 + rng() * 0.16 : 0.28 + rng() * 0.62,
        freq: 0.5 + rng() * 1.55,
        phase: rng() * Math.PI * 2,
        hue: starTints[Math.floor(rng() * starTints.length)],
        hero,
      }
    })

    // Layered sculpted cloud puffs drifting behind the marble balustrade & spindle gaps
    const clouds: CloudPuff[] = Array.from({ length: 30 }, (_, i) => {
      const layer = i < 13 ? 0 : 1
      return {
        x: rng() * 1.4 - 0.2,
        y: layer === 0 ? 0.43 + rng() * 0.18 : 0.54 + rng() * 0.2,
        rx: layer === 0 ? 0.11 + rng() * 0.11 : 0.13 + rng() * 0.14,
        ry: layer === 0 ? 0.042 + rng() * 0.032 : 0.052 + rng() * 0.044,
        speed: (layer === 0 ? 0.0022 : 0.0044) * (0.72 + rng() * 0.55),
        layer,
        opacity: layer === 0 ? 0.42 + rng() * 0.24 : 0.54 + rng() * 0.3,
      }
    })

    const motes: DustMote[] = Array.from({ length: 38 }, () => ({
      x: rng() * 0.64,
      y: rng() * 0.76,
      r: 0.85 + rng() * 1.65,
      vy: -(0.004 + rng() * 0.008),
      vx: 0.002 + rng() * 0.0045,
      phase: rng() * Math.PI * 2,
    }))

    const crescentSprite = makeCrescentSprite(34)

    let shooter: ShootingStar | null = null
    let nextShooterAt = 2.6

    let nightK = props.atmosphere() === 'night' ? 1 : 0
    let smoothPx = 0
    let smoothPy = 0
    // The canvas, and the sky that is drawn in it once or side by side.
    let canvasW = 0
    let w = 0
    let h = 0
    let dpr = 1
    let raf = 0
    let lastNow = performance.now()
    let elapsed = 0

    const resize = (): void => {
      const rect = el.getBoundingClientRect()
      dpr = Math.min(1.5, window.devicePixelRatio || 1)
      canvasW = Math.max(1, Math.round(rect.width))
      const asked = Math.round(props.skyWidth?.() ?? 0)
      w = asked > 0 ? asked : canvasW
      h = Math.max(1, Math.round(rect.height))
      el.width = Math.round(canvasW * dpr)
      el.height = Math.round(h * dpr)
    }

    const drawFrame = (dt: number): void => {
      elapsed += dt
      const targetNight = props.atmosphere() === 'night' ? 1 : 0
      const blendRate = reduced ? 1 : Math.min(1, dt * 3.1)
      nightK += (targetNight - nightK) * blendRate

      const p = props.parallax()
      const springRate = reduced ? 1 : Math.min(1, dt * 5.2)
      smoothPx += (p.x - smoothPx) * springRate
      smoothPy += (p.y - smoothPy) * springRate

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // 1. Base Sky Atmospheric Gradient (Glassworks Daylight <-> Celestial Night)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.86)
      skyGrad.addColorStop(0.0, lerpRgb([34, 108, 194], [5, 10, 25], nightK))
      skyGrad.addColorStop(0.36, lerpRgb([80, 154, 224], [12, 23, 52], nightK))
      skyGrad.addColorStop(0.66, lerpRgb([174, 212, 234], [24, 39, 74], nightK))
      skyGrad.addColorStop(1.0, lerpRgb([249, 222, 184], [32, 48, 82], nightK))
      ctx.fillStyle = skyGrad
      ctx.fillRect(0, 0, canvasW, h)

      drawSky(0, dt)
      if (w < canvasW) drawSky(w, dt)
    }

    /** All that stands in the sky, `at` px from the canvas's left. The second
     *  sky shows what the first one moved. */
    const drawSky = (at: number, dt: number): void => {
      ctx.setTransform(dpr, 0, 0, dpr, at * dpr, 0)
      const first = at === 0
      const dayK = 1 - nightK

      // 2. Daylight Warm Golden Skylight Halo (soft organic radiance, no harsh edges)
      if (dayK > 0.01) {
        ctx.save()
        const sunX = w * 0.16 + smoothPx * 14
        const sunY = h * 0.24 + smoothPy * 8
        const breath = 0.92 + 0.08 * Math.sin(elapsed * 0.4)
        const sunGlow = ctx.createRadialGradient(
          sunX,
          sunY,
          0,
          sunX,
          sunY,
          w * 0.62,
        )
        sunGlow.addColorStop(
          0,
          `rgba(255, 250, 230, ${(0.38 * dayK * breath).toFixed(3)})`,
        )
        sunGlow.addColorStop(
          0.35,
          `rgba(255, 234, 192, ${(0.18 * dayK * breath).toFixed(3)})`,
        )
        sunGlow.addColorStop(1, 'rgba(255, 234, 192, 0)')
        ctx.fillStyle = sunGlow
        ctx.fillRect(-at, 0, canvasW, h)

        // Warm apricot horizon haze right behind the left marble balustrade
        const horizon = ctx.createRadialGradient(
          w * 0.22,
          h * 0.62,
          0,
          w * 0.22,
          h * 0.62,
          w * 0.48,
        )
        horizon.addColorStop(
          0,
          `rgba(255, 224, 178, ${(0.34 * dayK).toFixed(3)})`,
        )
        horizon.addColorStop(1, 'rgba(255, 224, 178, 0)')
        ctx.fillStyle = horizon
        ctx.fillRect(-at, 0, canvasW, h * 0.85)
        ctx.restore()
      }

      // 3. Night Milky Way Nebula & Ethereal Silk Aurora Pitch Ribbon
      if (nightK > 0.01) {
        ctx.save()
        ctx.globalCompositeOperation = 'screen'

        const mwBreath = 0.88 + 0.12 * Math.sin(elapsed * 0.3)
        const mwSpots: readonly [number, number, number, string][] = [
          [
            0.16,
            0.26,
            0.3,
            `rgba(116, 128, 228, ${(0.22 * nightK * mwBreath).toFixed(3)})`,
          ],
          [
            0.29,
            0.17,
            0.26,
            `rgba(88, 166, 255, ${(0.2 * nightK * mwBreath).toFixed(3)})`,
          ],
          [
            0.08,
            0.36,
            0.24,
            `rgba(176, 126, 248, ${(0.16 * nightK * mwBreath).toFixed(3)})`,
          ],
          [
            0.44,
            0.1,
            0.24,
            `rgba(45, 212, 191, ${(0.14 * nightK * mwBreath).toFixed(3)})`,
          ],
        ]
        for (const [cx, cy, rad, color] of mwSpots) {
          const px = cx * w + smoothPx * 10
          const py = cy * h + smoothPy * 7
          const g = ctx.createRadialGradient(px, py, 0, px, py, rad * w)
          g.addColorStop(0, color)
          g.addColorStop(1, 'rgba(0,0,0,0)')
          ctx.fillStyle = g
          ctx.fillRect(-at, 0, canvasW, h * 0.78)
        }

        // Ethereal multi-thread silk aurora wave (soft blurred veil + delicate harmonic thread)
        const waveY = (
          t: number,
          phaseOffset: number,
          ampScale: number,
        ): number =>
          h * (0.31 - 0.21 * t) +
          Math.sin(t * 5.2 - elapsed * 0.45 + phaseOffset) *
            h *
            0.026 *
            ampScale +
          Math.cos(t * 2.7 + elapsed * 0.26 - phaseOffset * 0.6) *
            h *
            0.015 *
            ampScale +
          smoothPy * 11

        const drawSilkVeil = (
          lineWidth: number,
          alphaScale: number,
          phaseOffset: number,
          ampScale: number,
        ): void => {
          const grad = ctx.createLinearGradient(
            w * 0.02,
            h * 0.3,
            w * 0.58,
            h * 0.06,
          )
          grad.addColorStop(0, 'rgba(188, 140, 255, 0)')
          grad.addColorStop(
            0.2,
            `rgba(188, 140, 255, ${(0.28 * nightK * alphaScale).toFixed(3)})`,
          )
          grad.addColorStop(
            0.52,
            `rgba(88, 166, 255, ${(0.4 * nightK * alphaScale).toFixed(3)})`,
          )
          grad.addColorStop(
            0.8,
            `rgba(45, 212, 191, ${(0.32 * nightK * alphaScale).toFixed(3)})`,
          )
          grad.addColorStop(1, 'rgba(45, 212, 191, 0)')
          ctx.strokeStyle = grad
          ctx.lineWidth = lineWidth
          ctx.lineCap = 'round'
          ctx.beginPath()
          const steps = 48
          for (let i = 0; i <= steps; i++) {
            const t = i / steps
            const x = w * (0.01 + t * 0.58) + smoothPx * 14
            const y = waveY(t, phaseOffset, ampScale)
            if (i === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }
          ctx.stroke()
        }

        drawSilkVeil(54, 0.2, 0.0, 1.0)
        drawSilkVeil(24, 0.34, 0.35, 0.85)
        drawSilkVeil(2.4, 0.72, 0.0, 1.0)
        drawSilkVeil(1.3, 0.45, 1.1, 0.78)
        ctx.restore()
      }

      // 4. Twinkling Multi-Depth Starfield & True-Alpha Crescent Moon (Night)
      if (nightK > 0.02) {
        ctx.save()
        for (const s of stars) {
          const twinkle = reduced
            ? 0.9
            : 0.58 +
              0.26 * Math.sin(elapsed * s.freq + s.phase) +
              0.16 * Math.cos(elapsed * s.freq * 1.73 + s.phase * 0.6)
          const a = s.baseAlpha * twinkle * nightK
          if (a < 0.02) continue
          const sx = s.x * w + smoothPx * (6 + s.depth * 14)
          const sy = s.y * h + smoothPy * (4 + s.depth * 9)

          if (s.hero) {
            const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, s.r * 5.6)
            halo.addColorStop(0, `rgba(${s.hue},${(a * 0.62).toFixed(3)})`)
            halo.addColorStop(1, `rgba(${s.hue},0)`)
            ctx.fillStyle = halo
            ctx.beginPath()
            ctx.arc(sx, sy, s.r * 5.6, 0, Math.PI * 2)
            ctx.fill()

            const spike = s.r * (3.2 + 1.5 * twinkle)
            ctx.strokeStyle = `rgba(${s.hue},${(a * 0.76).toFixed(3)})`
            ctx.lineWidth = 0.85
            ctx.beginPath()
            ctx.moveTo(sx - spike, sy)
            ctx.lineTo(sx + spike, sy)
            ctx.moveTo(sx, sy - spike)
            ctx.lineTo(sx, sy + spike)
            ctx.stroke()
          }

          ctx.fillStyle = `rgba(${s.hue},${a.toFixed(3)})`
          ctx.beginPath()
          ctx.arc(sx, sy, s.r, 0, Math.PI * 2)
          ctx.fill()
        }

        // True alpha-cutout luminous crescent moon (only on wide screens so mobile text stays clear)
        if (w >= 640) {
          const moonX = w * 0.365 + smoothPx * 9
          const moonY = h * 0.145 + smoothPy * 6 + (1 - nightK) * 26
          const moonR = Math.max(13, Math.min(20, w * 0.013))
          const moonHalo = ctx.createRadialGradient(
            moonX,
            moonY,
            moonR * 0.2,
            moonX,
            moonY,
            moonR * 4.2,
          )
          moonHalo.addColorStop(
            0,
            `rgba(214, 234, 255, ${(0.24 * nightK).toFixed(3)})`,
          )
          moonHalo.addColorStop(
            0.5,
            `rgba(140, 192, 255, ${(0.08 * nightK).toFixed(3)})`,
          )
          moonHalo.addColorStop(1, 'rgba(140, 192, 255, 0)')
          ctx.fillStyle = moonHalo
          ctx.beginPath()
          ctx.arc(moonX, moonY, moonR * 4.2, 0, Math.PI * 2)
          ctx.fill()

          ctx.globalAlpha = 0.96 * nightK
          const drawSize = moonR * 3
          ctx.drawImage(
            crescentSprite,
            moonX - drawSize / 2,
            moonY - drawSize / 2,
            drawSize,
            drawSize,
          )
          ctx.globalAlpha = 1
        }

        // Occasional shooting star across upper-left cosmos
        if (!reduced && nightK > 0.65 && first) {
          if (shooter === null && elapsed >= nextShooterAt) {
            shooter = {
              x: w * (0.16 + Math.random() * 0.3),
              y: h * (0.04 + Math.random() * 0.15),
              vx: -w * (0.28 + Math.random() * 0.14),
              vy: h * (0.14 + Math.random() * 0.09),
              life: 0,
              maxLife: 0.72 + Math.random() * 0.35,
              len: 80 + Math.random() * 65,
            }
            nextShooterAt = elapsed + 6.0 + Math.random() * 5.0
          }
          if (shooter !== null) {
            shooter.life += dt
            shooter.x += shooter.vx * dt
            shooter.y += shooter.vy * dt
            const pLife = shooter.life / shooter.maxLife
            if (pLife >= 1) {
              shooter = null
            } else {
              const fade = Math.sin(pLife * Math.PI) * nightK
              const mag = Math.hypot(shooter.vx, shooter.vy) || 1
              const tx = shooter.x - (shooter.vx / mag) * shooter.len
              const ty = shooter.y - (shooter.vy / mag) * shooter.len
              const sg = ctx.createLinearGradient(shooter.x, shooter.y, tx, ty)
              sg.addColorStop(
                0,
                `rgba(248, 253, 255, ${(0.95 * fade).toFixed(3)})`,
              )
              sg.addColorStop(
                0.35,
                `rgba(128, 212, 255, ${(0.52 * fade).toFixed(3)})`,
              )
              sg.addColorStop(1, 'rgba(128, 212, 255, 0)')
              ctx.strokeStyle = sg
              ctx.lineWidth = 1.9
              ctx.lineCap = 'round'
              ctx.beginPath()
              ctx.moveTo(shooter.x, shooter.y)
              ctx.lineTo(tx, ty)
              ctx.stroke()
            }
          }
        }
        ctx.restore()
      }

      // 5. Drifting Sculpted Cloud Banks behind left marble balustrade & spindle gaps
      ctx.save()
      for (const c of clouds) {
        if (!reduced && first) {
          c.x += c.speed * dt
          if (c.x - c.rx > 1.18) c.x = -0.24 - c.rx
        }
        const px = c.x * w + smoothPx * (c.layer === 0 ? 12 : 22)
        const py = c.y * h + smoothPy * (c.layer === 0 ? 6 : 11)
        const radX = c.rx * w
        const radY = c.ry * h

        ctx.save()
        ctx.translate(px, py)
        ctx.scale(1, radY / radX)
        const cg = ctx.createRadialGradient(
          0,
          -radX * 0.16,
          radX * 0.08,
          0,
          0,
          radX,
        )
        const topColor = lerpRgb(
          [255, 251, 240],
          [116, 144, 198],
          nightK,
          c.opacity * lerp(0.96, 0.46, nightK),
        )
        const midColor = lerpRgb(
          [242, 224, 206],
          [56, 78, 128],
          nightK,
          c.opacity * lerp(0.68, 0.34, nightK),
        )
        cg.addColorStop(0, topColor)
        cg.addColorStop(0.55, midColor)
        cg.addColorStop(1, 'rgba(40,56,92,0)')
        ctx.fillStyle = cg
        ctx.beginPath()
        ctx.arc(0, 0, radX, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
      ctx.restore()

      // 6. Floating Atmospheric Motes (Golden Daylight Sparkles / Cool Starlight Dust)
      ctx.save()
      ctx.globalCompositeOperation = 'screen'
      for (const m of motes) {
        if (!reduced && first) {
          m.y += m.vy * dt
          m.x += (m.vx + Math.sin(elapsed * 0.7 + m.phase) * 0.002) * dt
          if (m.y < -0.02) {
            m.y = 0.78
            m.x = (m.x + 0.37) % 0.62
          }
          if (m.x > 0.65) m.x = 0.01
        }
        const shimmer = 0.45 + 0.55 * Math.sin(elapsed * 1.45 + m.phase)
        const alpha = shimmer * lerp(0.48, 0.3, nightK)
        ctx.fillStyle = lerpRgb([255, 246, 218], [148, 224, 255], nightK, alpha)
        ctx.beginPath()
        ctx.arc(
          m.x * w + smoothPx * 18,
          m.y * h + smoothPy * 10,
          m.r,
          0,
          Math.PI * 2,
        )
        ctx.fill()
      }
      ctx.restore()
    }

    resize()
    drawFrame(0)

    const onResize = (): void => {
      resize()
      if (reduced) drawFrame(0)
    }
    window.addEventListener('resize', onResize)

    const isCanvasVisible = (): boolean => {
      if (document.hidden || el.clientWidth === 0 || el.clientHeight === 0) {
        return false
      }
      if (typeof el.checkVisibility === 'function') {
        return el.checkVisibility({ checkVisibilityCSS: true })
      }
      return true
    }

    let frameCheckCounter = 0
    let cachedVisible = true

    const loop = (now: number): void => {
      if (paused) {
        raf = 0
        return
      }
      raf = requestAnimationFrame(loop)
      if (document.hidden) {
        lastNow = now
        return
      }
      // Check CSS visibility periodically without forcing layout every frame.
      if (frameCheckCounter++ % 20 === 0) {
        cachedVisible = isCanvasVisible()
      }
      if (!cachedVisible) {
        lastNow = now
        return
      }
      // Full 60fps during interactive parallax or Day/Night transitions;
      // cruise cleanly at ~30fps at rest to save GPU/CPU battery.
      const p = props.parallax()
      const targetNight = props.atmosphere() === 'night' ? 1 : 0
      const interactive =
        Math.abs(p.x - smoothPx) > 0.002 ||
        Math.abs(p.y - smoothPy) > 0.002 ||
        Math.abs(targetNight - nightK) > 0.002
      if (!interactive && now - lastNow < 30) return

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000))
      lastNow = now
      drawFrame(dt)
    }

    const startLoop = (): void => {
      if (reduced || raf !== 0 || paused) return
      lastNow = performance.now()
      raf = requestAnimationFrame(loop)
    }

    const stopLoop = (): void => {
      if (raf !== 0) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    }

    controller = {
      redrawIfReduced() {
        if (reduced) drawFrame(0)
      },
      refit() {
        resize()
        drawFrame(0)
      },
      syncPaused(nextPaused: boolean) {
        if (nextPaused) {
          stopLoop()
        } else if (reduced) {
          drawFrame(0)
        } else {
          startLoop()
        }
      },
    }

    const onVisibilityChange = (): void => {
      cachedVisible = isCanvasVisible()
      lastNow = performance.now()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    if (!reduced && !paused) {
      startLoop()
    }

    onCleanup(() => {
      controller = null
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      stopLoop()
    })
  })

  return <canvas ref={canvas} class={props.class} aria-hidden="true" />
}

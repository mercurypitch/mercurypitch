// ============================================================
// Party sky glows — the light a shell throws on the sky about it
// ============================================================
//
// Each is one small picture. A TV only stretches it and fades it, which its
// graphics chip does for nothing.

import type { Rgb } from './fireworks'
import { cameTo, ease, LIGHT, softLight } from './fireworks'
import type { PlannedShell } from './score-show'
import type { Layer, OrbPlace } from './sky-layers'
import { addCanvas, putAt, takeDown } from './sky-layers'

/** What the plum ground gives back of red, green and blue. */
const GROUND: Rgb = [0.62, 0.36, 0.9]
/** How much of its own colour a light keeps on it: with none, gold turns red.
 */
const OWN = 0.8

/** A light as this ground shows it. */
function onGround(color: Rgb): Rgb {
  const back = color.map((part, n) => part * GROUND[n])
  const most = Math.max(...back)
  const [r, g, b] = back.map((part, n) =>
    Math.round(OWN * color[n] + ((1 - OWN) * part * 255) / most),
  )
  return [r, g, b]
}

/** How long one shines, and how strong. */
const GLOW_SEC = 1.2
/** A shell lights the air it opens in. The largest light up all of the sky:
 * there that would be a blink, if it came from one frame to the next. */
const airShine = (age: number): number =>
  0.32 *
  ease(0, 0.13, age) *
  Math.exp(-age * 2.2) *
  (1 - ease(0.5, GLOW_SEC, age))
/** And so do the stars of a voice when they let go, all round the orb. */
const voiceShine = (age: number): number =>
  0.8 * ease(0, 0.06, age) * Math.exp(-age * 4) * (1 - ease(0.7, GLOW_SEC, age))

interface Glow {
  from: number
  x: number
  y: number
  radius: number
  color: Rgb
  shine(age: number): number
}

/** A voice that lets go of its stars, round the orb. */
interface Release {
  from: number
  color: Rgb
}

/** When there is anything to see of a shell: one that opens right behind the
 * orb has to pass its rim first. */
function seenAt(
  { opensAt, shell }: PlannedShell,
  orb: OrbPlace | null,
): number {
  if (orb === null || shell.x !== orb.x || shell.y !== orb.y) return opensAt
  return opensAt + cameTo(shell.kind, orb.width / 2 / shell.size)
}

/** The light of the shells, and of the voice. */
export function hangGlows(
  host: HTMLElement,
  shells: readonly PlannedShell[],
  { orb, releases }: { orb: OrbPlace | null; releases: readonly Release[] },
  tall: number,
): Layer {
  const glows: Glow[] = shells.map((planned) => ({
    from: seenAt(planned, orb),
    x: planned.shell.x,
    y: planned.shell.y,
    radius: planned.shell.size * 1.9,
    color: planned.shell.groups[0].color,
    shine: airShine,
  }))
  if (orb !== null)
    for (const { from, color } of releases) {
      const { x, y, width } = orb
      const round = { from, x, y, shine: voiceShine }
      glows.push(
        { ...round, radius: width * 2.1, color },
        { ...round, radius: width * 1.3, color: LIGHT.white },
      )
    }
  const layers = glows.map(({ x, y, radius, color }) => {
    const soft = softLight(onGround(color))
    const layer = addCanvas(host, 'sky-glow', soft.width, soft.height)
    layer.getContext('2d')?.drawImage(soft, 0, 0)
    const side = 2 * radius * tall
    putAt(layer, { x: x * tall, y: y * tall, width: side, height: side })
    return layer
  })
  return {
    draw(now) {
      glows.forEach(({ from, shine }, n) => {
        const age = now - from
        const isOn = age >= 0 && age <= GLOW_SEC
        layers[n].style.display = isOn ? 'block' : 'none'
        if (isOn) layers[n].style.opacity = shine(age).toFixed(3)
      })
    },
    end: () => takeDown(layers),
  }
}

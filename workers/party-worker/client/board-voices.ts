// ============================================================
// Party scoreboard voices — the ring of a voice round every bubble
// ============================================================
//
// The same ring as on the end card (voice-corona.ts), from what this TV heard.
// In a row it is small and in the singer's own colour. After a reload the TV
// knows no voice any more, and the bubble stands without a ring.

import type { Rgb } from './fireworks'
import { BRUSH } from './fireworks'
import { lightOf } from './guest-light'
import type { CoronaStar } from './voice-corona'
import { CORONA_REACH, coronaStars, HIT, paintWholeRing } from './voice-corona'
import type { VoicePrint } from './voice-print'

type Look = CoronaStar['light']

const mix = (from: Rgb, to: Rgb, share: number): Rgb => [
  Math.round(from[0] + (to[0] - from[0]) * share),
  Math.round(from[1] + (to[1] - from[1]) * share),
  Math.round(from[2] + (to[2] - from[2]) * share),
]

/** The two lights of a ring in one singer's colour: on the note, and off. */
function looksIn(own: Rgb): { hit: Look; miss: Look } {
  const warm = mix(own, [255, 240, 210], 0.24)
  const cool = mix(own, [142, 184, 255], 0.38)
  return {
    hit: {
      color: warm,
      later: warm,
      bright: 1,
      line: warm.join(','),
      glow: own,
      core: `rgb(${mix(own, [255, 253, 246], 0.84).join(',')})`,
      ray: 0.4,
      shine: 1.15,
    },
    miss: {
      color: cool,
      later: cool,
      bright: 0.85,
      line: cool.join(','),
      glow: cool,
      core: `rgb(${mix(cool, [246, 250, 255], 0.78).join(',')})`,
      ray: 0.28,
      shine: 0.86,
    },
  }
}

/** Draws one ring, `across` of the page's pixels wide. */
export function paintVoice(
  canvas: HTMLCanvasElement,
  across: number,
  print: VoicePrint | null,
  isGold: boolean,
  own: string | null,
): void {
  const points = print === null ? [] : print.points
  const side = Math.round(
    points.length === 0
      ? 0
      : across * 2 * CORONA_REACH * Math.min(2, window.devicePixelRatio || 1),
  )
  canvas.width = canvas.height = side
  const ctx = side === 0 ? null : canvas.getContext('2d')
  if (ctx === null) return
  let stars = coronaStars(points, isGold)
  if (own !== null) {
    const { hit, miss } = looksIn(lightOf(own))
    stars = stars.map((star) => ({
      ...star,
      light: star.light === HIT ? hit : miss,
    }))
  }
  ctx.translate(side / 2, side / 2)
  ctx.globalCompositeOperation = 'lighter'
  const scale = side / (2 * CORONA_REACH)
  const sky = { ctx, scale, detail: 1, grain: 1, brush: BRUSH }
  paintWholeRing(sky, stars, 0, stars.length)
}

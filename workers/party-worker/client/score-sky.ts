// ============================================================
// Party score sky — what happens around a score
// ============================================================
//
// The singer's voice draws itself round the orb while the number counts up
// (voice-corona.ts). When it lands, the voice lets go of its stars. They light
// up portraits from the app's voiceprints on both sides (sky-faces.ts), and
// fireworks open behind them (sky-sparks.ts): the better the score, the more
// of both (score-show.ts).

import { movesLess, onceDrawn } from './common'
import type { Sky, StarLight } from './fireworks'
import { BRUSH, lifeOf, LIGHT, paintShell, scatterShell } from './fireworks'
import type { PlannedFace, PlannedShell, Programme, Scene, ShowPlan, Spot, } from './score-show'
import { COUNT_SEC, GOLD_FROM, planShow, programmeFor, roundAfter, spotsFor, VOICE_FROM, } from './score-show'
import type { Standing } from './sky-faces'
import { hangFaces, passFaces, standFaces, turnFaces } from './sky-faces'
import { hangGlows } from './sky-glows'
import type { Layer, OrbPlace, Stencil } from './sky-layers'
import { addCanvas, createStencil, placeOf, putAt, takeDown, times, } from './sky-layers'
import { createSparks } from './sky-sparks'
import type { CoronaStar, PaintStars } from './voice-corona'
import { arcStars, CORONA_REACH, coronaStars, HIT, paintRing, paintSweep, paintUntil, paintWholeRing, } from './voice-corona'
import type { VoicePrint } from './voice-print'

export interface SkyShow {
  scene: Scene
  /** The orb the voice goes round, if there is one. */
  orb: HTMLElement | null
  score: number
  /** The voice, and whose portraits go with it; null where nobody heard it. */
  print: VoicePrint | null
  /** Words that sparks may not get in the way of. */
  quiet: readonly HTMLElement[]
  /** Seconds the count-up and ring sweep take (defaults to COUNT_SEC). */
  countSec?: number
  /** Called once the show finishes (or immediately with reduced motion). */
  onDone?: () => void
}

export interface ScoreSky {
  /** Plays a show once for each `key`: drawing the page again mustn't start it
   * over. */
  play(key: string, show: SkyShow): void
  clear(): void
}

// ── The stage ────────────────────────────────────────────────

/** A show, worked out for the page as it stands. */
interface Stage {
  show: SkyShow
  box: ClientRect
  /** How wide the sky is, in its heights. */
  wide: number
  orb: OrbPlace | null
  spots: readonly [left: Spot, right: Spot]
  programme: Programme
  plan: ShowPlan
  /** The voice round the orb, and over a portrait. */
  stars: readonly CoronaStar[]
  arc: readonly CoronaStar[]
  countSec: number
  seed: number
}

function setStage(
  host: HTMLElement,
  show: SkyShow,
  seed: number,
): Stage | null {
  const box = host.getBoundingClientRect()
  if (box.height === 0) return null
  const { scene, score, print } = show
  const countSec = show.countSec ?? COUNT_SEC
  const wide = box.width / box.height
  const orb = show.orb === null ? null : placeOf(show.orb, box)
  const points = print === null ? [] : print.points
  const faces = print === null ? null : print.faces
  const programme = programmeFor(scene, score)
  const spots = spotsFor(scene, { orb, wide, reach: CORONA_REACH })
  return {
    show,
    box,
    wide,
    orb,
    spots,
    programme,
    plan: planShow(spots, programme, { faces, score, seed, countSec }),
    stars: orb === null ? [] : coronaStars(points, score >= GOLD_FROM),
    arc: arcStars(points),
    countSec,
    seed,
  }
}

/** The portraits that stand where nothing moves: the first in each place. */
const standingOf = ({ plan: { faces } }: Stage): PlannedFace[] =>
  faces.filter(
    ({ spot }, n) => faces.findIndex((face) => face.spot === spot) === n,
  )

// ── The voice round the orb ──────────────────────────────────

/** A canvas of its own, its middle the orb's. */
function ringSky(host: HTMLElement, { orb, box }: Stage): Sky | null {
  if (orb === null) return null
  const side = orb.width * 2 * CORONA_REACH * box.height
  const ratio = Math.min(window.devicePixelRatio || 1, 2)
  const canvas = addCanvas(host, 'sky-corona', side * ratio, side * ratio)
  const [x, y] = [orb.x * box.height, orb.y * box.height]
  putAt(canvas, { x, y, width: side, height: side })
  const ctx = canvas.getContext('2d')
  if (ctx === null) return null
  ctx.translate(canvas.width / 2, canvas.height / 2)
  ctx.globalCompositeOperation = 'lighter'
  const scale = orb.width * box.height * ratio
  return { ctx, scale, detail: 1, grain: 1, brush: BRUSH }
}

/** How a ring is drawn: after all the notes without a gap. */
const ringOf = ({ show }: Stage): PaintStars =>
  show.score === 100 ? paintWholeRing : paintRing

/** The ring draws itself, and stays when everything else is over. */
function hangRing(host: HTMLElement, stage: Stage): Layer[] {
  const ring = ringSky(host, stage)
  if (ring === null) return []
  let lit = 0
  return [
    {
      draw(now) {
        lit = paintUntil(
          ring,
          stage.stars,
          lit,
          now,
          ringOf(stage),
          stage.countSec,
        )
      },
      end: () => undefined,
    },
  ]
}

/** The light that draws it, on the canvas of the sparks. */
function paintPen(
  sky: Sky,
  { orb, stars, countSec }: Stage,
  now: number,
): void {
  if (orb === null) return
  const { ctx, scale } = sky
  ctx.save()
  ctx.translate(orb.x * scale, orb.y * scale)
  paintSweep({ ...sky, scale: orb.width * scale }, stars, now, countSec)
  ctx.restore()
}

/** The ring is the singer's own: what burns beside it is gone at its edge. In
 * widths of the orb, from its middle: nothing up to here, and all from there. */
const RING_FROM = 0.68
const RING_TO = 0.98

/** Pixels across the picture of that: enough for a soft edge. */
const RING_SIDE = 256

function ringStencil(): Stencil {
  const picture = document.createElement('canvas')
  picture.width = picture.height = RING_SIDE
  const ctx = picture.getContext('2d')
  if (ctx !== null) {
    const half = RING_SIDE / 2
    const edge = ctx.createRadialGradient(half, half, 0, half, half, half)
    edge.addColorStop(RING_FROM / RING_TO, 'rgba(0,0,0,1)')
    edge.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = edge
    ctx.fillRect(0, 0, RING_SIDE, RING_SIDE)
  }
  return createStencil(picture)
}

function clearRing(
  { ctx, scale }: Sky,
  ring: Stencil,
  { x, y, width }: OrbPlace,
): void {
  const side = 2 * width * RING_TO
  ctx.globalCompositeOperation = 'destination-out'
  ring.cut(ctx, times({ x, y, width: side, height: side }, scale))
  ctx.globalCompositeOperation = 'lighter'
}

/** How much further the stars get when they fly again. */
const FURTHER = 1.25
/** Their light then: silver right behind the gold, and blue when that has had
 * its turn. */
const SILVER: StarLight = { color: LIGHT.white, later: LIGHT.cream, bright: 1 }
const WHITE: StarLight = { color: LIGHT.white, later: LIGHT.blue, bright: 1 }
/** Until then, in seconds after the number lands, the sky is gold. */
const GOLD_SEC = 2

/** The voice lets go of its stars when the number lands, and after all the
 * notes some more times. */
function releasesOf({
  show,
  orb,
  programme,
  stars,
  countSec,
  seed,
}: Stage): PlannedShell[] {
  if (orb === null || show.score < VOICE_FROM) return []
  const first = scatterShell({ ...orb, size: orb.width }, stars, seed)
  const size = orb.width * FURTHER
  const again = (programme.again ?? []).map((at, n) => {
    const flying = stars.map(({ x, y }) => ({
      x: x / FURTHER,
      y: y / FURTHER,
      light: at < GOLD_SEC ? SILVER : WHITE,
    }))
    const shell = scatterShell({ ...orb, size }, flying, seed / (n + 2))
    return { opensAt: countSec + at, shell }
  })
  return [{ opensAt: countSec, shell: first }, ...again]
}

// ── The show ─────────────────────────────────────────────────

/** Paints the shells that burn now, and says whether there are any. */
function burn(sky: Sky, shells: readonly PlannedShell[], now: number): boolean {
  const lit = shells.filter(
    ({ opensAt, shell }) => now > opensAt && now < opensAt + lifeOf(shell),
  )
  for (const { opensAt, shell } of lit) paintShell(sky, shell, now - opensAt)
  return lit.length > 0
}

/** Everything that moves, when the last of it is over, and who stays. */
function raise(
  host: HTMLElement,
  stage: Stage,
): { layers: Layer[]; ends: number; standing: readonly Standing[] } {
  const { show, box, wide, orb, plan } = stage
  const tall = box.height
  const releases = releasesOf(stage)
  /** A shell right behind the orb lights up the ring as well. */
  const isBehind = ({ shell }: PlannedShell): boolean =>
    orb !== null && shell.x === orb.x && shell.y === orb.y
  const beside = plan.shells.filter((shell) => !isBehind(shell))
  const around = releases.concat(plan.shells.filter(isBehind))
  const isGold = stage.stars.some(({ light }) => light === HIT)
  const voice = releases.map(({ opensAt }) => ({
    from: opensAt,
    color:
      isGold && opensAt < stage.countSec + GOLD_SEC ? LIGHT.gold : LIGHT.blue,
  }))
  // From the back to the front.
  const ring = hangRing(host, stage)
  const inRing = ringStencil()
  const glows = hangGlows(host, plan.shells, { orb, releases: voice }, tall)
  const faces = hangFaces(host, plan.faces, stage.arc, { tall, wide })
  const sparks = createSparks(host, box, {
    isPhone: show.scene === 'card' || show.scene === 'best',
    quiet: show.quiet,
    paint(sky, now) {
      if (burn(sky, beside, now) && orb !== null) clearRing(sky, inRing, orb)
      paintPen(sky, stage, now)
      burn(sky, around, now)
    },
    cut: faces.cut,
  })
  const ends = Math.max(
    stage.countSec + 2,
    ...releases
      .concat(plan.shells)
      .map(({ opensAt, shell }) => opensAt + lifeOf(shell)),
    ...plan.faces.map(({ from, lasts }) => from + lasts),
  )
  const shape: Layer = { draw: () => undefined, end: inRing.end }
  const layers = [...ring, glows, faces, sparks, shape]
  return { layers, ends, standing: faces.standing }
}

/** Everything in its place, and nothing moves. */
function stand(
  host: HTMLElement,
  stage: Stage,
  faces: readonly PlannedFace[],
): Standing[] {
  const { box, wide, stars, arc } = stage
  const standing = standFaces(host, faces, arc, { tall: box.height, wide })
  const ring = ringSky(host, stage)
  if (ring !== null) ringOf(stage)(ring, stars, 0, stars.length)
  return standing
}

/** More than this, in pixels, and the orb is somewhere else. */
const MOVED = 2

function hasMoved({ show, orb, box }: Stage, host: HTMLElement): boolean {
  const is = host.getBoundingClientRect()
  if (show.orb === null || orb === null || is.height === 0) return false
  const now = placeOf(show.orb, is)
  return (['x', 'y', 'width'] as const).some(
    (side) => Math.abs(now[side] * is.height - orb[side] * box.height) > MOVED,
  )
}

export function createScoreSky(host: HTMLElement): ScoreSky {
  let playing: string | null = null
  /** Counts the shows, so that the frames of an old one know they are over. */
  let run = 0
  let stage: Stage | null = null
  /** Ends what goes on: the show, or what comes after it. */
  let stop = (): void => undefined

  const takeAllDown = (): void => {
    run += 1
    stop()
    stop = () => undefined
    takeDown(Array.from(host.children) as HTMLElement[])
  }

  /** On the TV it goes on. Those beside a score take turns, and at the end of
   * the night somebody passes by now and then. */
  function rest(
    { show, plan, spots, box }: Stage,
    standing: readonly Standing[],
  ): void {
    const tall = box.height
    if (show.scene === 'night')
      stop = passFaces(host, spots[1], plan.left, tall).end
    if (show.scene !== 'score') return
    const names = roundAfter(plan, show.score)
    stop = turnFaces(host, standing, names, tall).end
  }

  /** A page can move its orb: a phone on its side, one more line above it. The
   * voice goes along. The sparks don't come a second time. Asked four times a
   * second while the next singer waits, so it looks before it plans. */
  function follow(): void {
    if (stage === null || !hasMoved(stage, host)) return
    const now = setStage(host, stage.show, stage.seed)
    if (now === null) return
    stage = now
    takeAllDown()
    if (movesLess()) {
      stand(host, now, standingOf(now))
      return
    }
    const staying = now.plan.faces.filter(({ stays }) => stays)
    rest(now, stand(host, now, staying))
  }
  window.addEventListener('resize', follow)

  function start(show: SkyShow): void {
    const now = setStage(host, show, Math.random())
    if (now === null) {
      show.onDone?.()
      return
    }
    stage = now
    if (movesLess()) {
      stand(host, now, standingOf(now))
      show.onDone?.()
      return
    }
    const mine = run
    const { layers, ends, standing } = raise(host, now)
    stop = () => {
      for (const layer of layers) layer.end()
    }
    let began = 0
    const frame = (): void => {
      if (run !== mine) return
      if (began === 0) began = Date.now()
      // The last moment is always drawn. A page that was hidden comes back to
      // what stays, and not to half of it.
      const time = Math.min(ends, (Date.now() - began) / 1000)
      for (const layer of layers) layer.draw(time)
      if (time < ends) {
        window.requestAnimationFrame(frame)
        return
      }
      stop()
      stop = () => undefined
      show.onDone?.()
      rest(now, standing)
    }
    // With the number in the orb (score-orb.ts), which waits for this too.
    onceDrawn(frame)
  }

  const clear = (): void => {
    playing = null
    stage = null
    takeAllDown()
  }
  return {
    play(key, show) {
      if (key === playing) {
        follow()
        return
      }
      clear()
      playing = key
      start(show)
    },
    clear() {
      if (playing !== null) clear()
    },
  }
}

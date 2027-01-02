// ============================================================
// TV stage lane — the phone's zen ribbon, drawn for a TV
// ============================================================
//
// The pitch lane above the lyrics, made to look like the ribbon over the
// phone's lyrics (ZenPitchRibbon.tsx) and to read from a sofa: a rounded
// panel of softly lit glass, the notes at their real pitch in yellow glass,
// flowing left through a beam of light, the now marker, with the singer's
// pitch riding them as one smooth glowing curve that ends in a dot.
//
// It shows what the ribbon shows (lane-band.ts): the same notes, the same
// window of 1.5 s behind the marker and 5.5 s ahead, the same eased band of
// pitch, the same judgement of the singer (lane-judge.ts). On the note the
// curve is green, the note lights up where it was sung and flares where the
// singer meets it; off it, rose; with no note sounding, violet. Behind the
// marker the curve fades, a note gone by unsung is an empty tube of glass,
// and at both ends of the panel the glass fogs over what runs off it. The
// dot is the curve's end while somebody sings, and waits on the marker at
// the height of the next note while nobody does (singer-dot.ts).
//
// Note names only where they help reading: a line and a label at each C in
// the band, so a height can be read as a pitch, and the name of the note
// under the marker in a chip at its top, all at the lyrics' 32 px floor.
// Never twelve labelled rows.
//
// Everything but the text is a sprite painted once per size (lane-paint.ts),
// stamped with drawImage; nothing is blurred in a frame. The panel itself
// is part of the stage's backdrop, one opaque sprite a frame starts from.
// All of it lies inside the panel, which lies inside the overscan margin.
//
// Tests: src/lib/tv-stage/lane.test.ts, lane-dot.test.ts.

import { DOT_HOLD_SEC, glided, waitingMidi } from '../singer-dot'
import type { LaneBand, SortedNotes } from './lane-band'
import { BAND_MIN_SPAN, LANE_AHEAD_SEC, LANE_BEHIND_SEC, LANE_NOW_RATIO, laneBand, noteAt, noteBand, notesAround, notesInView, sortedNotes, } from './lane-band'
import type { TrailPoint, Verdict } from './lane-judge'
import { litSpans, strokesOf, trailPoints } from './lane-judge'
import { chipSprite, dotSprite, flareSprite, fogSprite, glowSprite, longNoteSprite, markerSprite, panelSprite, VERDICT_COLORS, } from './lane-paint'
import type { TvStageBox, TvStageLayout } from './layout'
import { stageFont } from './layout'
import type { TvStageState } from './model'
import { openEnds, openStage } from './open-lane'
import type { TvStageNote, TvStageReading } from './protocol'
import { remembered } from './remembered'
import type { Sprite, SpriteCache } from './sprites'
import { horizontalGradient, stampInside, stampLongCapsule } from './sprites'
import type { StillBox } from './stills'
import { drawStillText } from './stills'
import type { Knot } from './trail-spline'
import { catmullRom, smoothStroke } from './trail-spline'

/** Room inside the panel above the band, for the chip, and below it, in units. */
const BAND_TOP = 84
const BAND_BOTTOM = 42
const BIG_LYRICS_BAND_BOTTOM = 26

/** How much of the dot is left while it waits for a singer. */
const DOT_REST_ALPHA = 0.6

/** How far in from the panel's ends the glass fogs over, in units. */
const EDGE_FOG = 110
/** Wider solid left fog in big-lyrics so C4 never sits over a passing note. */
const BIG_LYRICS_LEFT_FOG = 165
const BIG_LYRICS_LEFT_SOLID = 0.52
const WIDE_LEFT = { units: BIG_LYRICS_LEFT_FOG, solid: BIG_LYRICS_LEFT_SOLID }

/** Where the lane's things go on this screen. */
export interface LaneGeometry {
  readonly panel: TvStageBox
  /** The now marker's x. */
  readonly nowX: number
  readonly pxPerSec: number
  /** The band's top and bottom edges: where its high and low notes sit. */
  readonly top: number
  readonly bottom: number
  readonly unit: number
  /**
   * What is stamped on the lane is cut to this, one by one: whole pixels
   * inside the panel's edge. A clip for all of it costs a frame three more
   * orders, and cuts little. Nothing reaches the rounded corners, which lie
   * outside the band, and the ends' fog covers what runs off the sides.
   */
  readonly cut: StillBox
}

export function laneGeometry(layout: TvStageLayout): LaneGeometry {
  const panel = layout.lane
  const unit = layout.unit
  const bandBottom =
    layout.mode === 'big-lyrics' ? BIG_LYRICS_BAND_BOTTOM : BAND_BOTTOM
  const edge = Math.ceil(2 * unit)
  const x = Math.round(panel.x) + edge
  const y = Math.round(panel.y) + edge
  return {
    panel,
    nowX: panel.x + panel.w * LANE_NOW_RATIO,
    pxPerSec: panel.w / (LANE_BEHIND_SEC + LANE_AHEAD_SEC),
    top: panel.y + BAND_TOP * unit,
    bottom: panel.y + panel.h - bandBottom * unit,
    unit,
    cut: {
      x,
      y,
      w: Math.round(panel.x + panel.w) - edge - x,
      h: Math.round(panel.y + panel.h) - edge - y,
    },
  }
}

const laneOf = remembered(laneGeometry)

/** The x of a moment in the song, with the song at `position`. */
export function timeX(
  lane: LaneGeometry,
  time: number,
  position: number,
): number {
  return lane.nowX + (time - position) * lane.pxPerSec
}

/** The y of a pitch in the band, kept to the band's edges. */
export function pitchY(
  lane: LaneGeometry,
  band: LaneBand,
  midi: number,
): number {
  const share = (midi - band.low) / (band.high - band.low)
  const kept = Math.min(1, Math.max(0, share))
  return lane.bottom - kept * (lane.bottom - lane.top)
}

const NOTE_NAMES = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
]

/** A MIDI number's name, 'A3' for 57. */
export function noteName(midi: number): string {
  const nearest = Math.round(midi)
  const pc = ((nearest % 12) + 12) % 12
  return `${NOTE_NAMES[pc]}${String(Math.floor(nearest / 12) - 1)}`
}

/**
 * The band with no notes to go by: around the singer's last readings, or
 * middle C's octave. A song whose notes are still being read still has a lane.
 */
function bandWithoutNotes(
  trail: readonly TvStageReading[],
  position: number,
): LaneBand {
  const recent = trail
    .filter(([time]) => time > position - LANE_BEHIND_SEC && time <= position)
    .map(([time, midi]) => ({ t0: time, t1: time, midi }))
  return (
    noteBand(recent) ?? {
      low: 60 - BAND_MIN_SPAN / 2,
      high: 60 + BAND_MIN_SPAN / 2,
    }
  )
}

/** One frame of the lane: what the song is doing at `position`. */
export interface LaneFrame {
  readonly sorted: SortedNotes
  readonly band: LaneBand
  readonly points: readonly TrailPoint[]
  readonly position: number
}

/** What the lane shows at `position`: its notes, its band, the singer judged. */
export function laneFrame(state: TvStageState, position: number): LaneFrame {
  const notes = state.song?.notes ?? []
  const sorted = sortedNotes(notes)
  const band =
    laneBand(notes, position) ?? bandWithoutNotes(state.trail, position)
  const from = position - LANE_BEHIND_SEC - 0.25
  return {
    sorted,
    band,
    points: trailPoints(sorted, state.trail, { from, position }),
    position,
  }
}

/** The moment a lane is drawn for. */
export interface LaneMoment {
  /** Where the song is on the lane. */
  readonly position: number
  /** How long the singer has been silent, in seconds. */
  readonly silentFor: number
}

/**
 * The lane at a moment: the notes, the marker, the singer's curve and dot,
 * the fog at the ends and the names. Its glass panel is already there, in
 * the stage's backdrop (drawStageBackdrop).
 */
export function drawLane(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  state: TvStageState,
  moment: LaneMoment,
  sprites: SpriteCache,
  drawn?: (part: 'lane' | 'curve') => void,
): void {
  const lane = laneOf(layout)
  const frame = laneFrame(state, moment.position)
  const band = frame.band
  const wideLeft = layout.mode !== 'both'
  const pieces = piecesOf(sprites, layout)
  drawGuideLines(ctx, lane, band)
  drawNotes(ctx, lane, frame, pieces)
  const { marker } = pieces
  if (marker !== null) ctx.drawImage(marker.image, marker.x, marker.y)
  drawn?.('lane')
  // The curve keeps to the band, and has faded out where the panel ends.
  const end = drawTrail(ctx, lane, frame)
  const dot = singerDot(lane, frame, { end, silentFor: moment.silentFor })
  if (dot !== null) drawDot(ctx, lane, dot, pieces)
  drawn?.('curve')
  // Not cut to the panel: the fog is the panel's own glass, edge and all,
  // and laid whole over its ends it leaves no sliver of a note at the cut.
  for (const fog of pieces.fogs) ctx.drawImage(fog.image, fog.x, fog.y)
  drawChip(ctx, lane, { frame, chip: pieces.chip }, sprites)
  drawGuideNames(ctx, lane, { band, clampInside: wideLeft }, sprites)
}

/** A sprite that stays where it is: its corner, in whole pixels. */
export interface PlacedSprite {
  readonly image: CanvasImageSource
  readonly x: number
  readonly y: number
}

/** All the lane stamps, found once per screen and not in every frame. */
type LanePieces = ReturnType<typeof lanePieces>

function lanePieces(sprites: SpriteCache, layout: TvStageLayout) {
  const lane = laneOf(layout)
  const { unit, panel, cut } = lane
  const wideLeft = layout.mode !== 'both'
  const inset = 10 * unit
  const marker = markerSprite(sprites, panel.h - inset * 2, unit)
  return {
    glass: longNoteSprite(sprites, 'glass', unit, cut.w),
    past: longNoteSprite(sprites, 'past', unit, cut.w),
    lit: longNoteSprite(sprites, 'lit', unit, cut.w),
    marker: marker && {
      image: marker.image,
      x: Math.round(lane.nowX - marker.width / 2),
      y: Math.round(panel.y + inset),
    },
    flare: flareSprite(sprites, unit),
    dots: {
      hit: dotSprite(sprites, 'hit', unit),
      off: dotSprite(sprites, 'off', unit),
      free: dotSprite(sprites, 'free', unit),
    },
    fogs:
      layout.ground === undefined
        ? placedFogs(sprites, lane, wideLeft)
        : openEnds(sprites, layout, maxFog(lane), wideLeft && WIDE_LEFT),
    chip: chipSprite(sprites, unit),
  }
}

const piecesOf = remembered(lanePieces)

/**
 * The stage behind everything that moves, painted once per screen size: the
 * background, the soft light around the lane, and the lane's glass panel
 * with its shadow. Without a lane there is neither light nor panel. Opaque,
 * so a frame begins by stamping it as a plain copy rather than filling the
 * screen and blending the light and the glass over it, which at 4K is
 * millions of pixels a frame. False where no sprite can be made: the caller
 * then fills the screen with the background.
 */
export function drawStageBackdrop(
  ctx: CanvasRenderingContext2D,
  layout: TvStageLayout,
  sprites: SpriteCache,
  background: string,
): boolean {
  const backdrop = backdropOf(layout, sprites, background)
  if (backdrop === null) return false
  ctx.drawImage(backdrop.image, 0, 0)
  return true
}

const backdropOf = remembered(stageBackdrop)

function stageBackdrop(
  layout: TvStageLayout,
  sprites: SpriteCache,
  background: string,
): Sprite | null {
  const lane = laneOf(layout)
  const { width, height, safe } = layout
  if (layout.ground !== undefined) return openStage(sprites, layout)
  const key = `backdrop:${String(width)}x${String(height)}:${layout.mode}:${String(Math.round(safe.x))}:${String(Math.round(safe.y))}:${String(Math.round(lane.panel.y))}:${String(Math.round(lane.panel.h))}:${layout.unit.toFixed(3)}:${background}`
  return sprites.get(key, { width, height, opaque: true }, (paint) => {
    paint.fillStyle = background
    paint.fillRect(0, 0, width, height)
    if (layout.noLane === true) return
    const glow = glowSprite(
      sprites,
      { w: safe.w, h: safe.h },
      { x: lane.nowX - safe.x, y: lane.panel.y + lane.panel.h / 2 - safe.y },
    )
    if (glow !== null) {
      paint.drawImage(glow.image, Math.round(safe.x), Math.round(safe.y))
    }
    const panel = panelSprite(
      sprites,
      { w: lane.panel.w, h: lane.panel.h, unit: lane.unit },
      LANE_NOW_RATIO,
    )
    if (panel !== null) {
      paint.drawImage(
        panel.image,
        Math.round(lane.panel.x),
        Math.round(lane.panel.y),
      )
    }
  })
}

/** The C's in the band, from the lowest up. */
function cs(band: LaneBand): number[] {
  const found: number[] = []
  for (let c = Math.ceil(band.low / 12) * 12; c <= band.high; c += 12)
    found.push(c)
  return found
}

/** A faint line at each C in the band, under the notes: a height read as a pitch. */
function drawGuideLines(
  ctx: CanvasRenderingContext2D,
  lane: LaneGeometry,
  band: LaneBand,
): void {
  const { cut, unit } = lane
  ctx.fillStyle = 'rgba(238, 228, 255, 0.075)'
  for (const c of cs(band)) {
    const y = Math.round(pitchY(lane, band, c))
    ctx.fillRect(cut.x, y, cut.w, Math.max(1, unit))
  }
}

/** Each C line's name, at the panel's left end, over the glass's fog there. */
function drawGuideNames(
  ctx: CanvasRenderingContext2D,
  lane: LaneGeometry,
  of: { readonly band: LaneBand; readonly clampInside: boolean },
  sprites: SpriteCache,
): void {
  const unit = lane.unit
  const minY = lane.panel.y + 44 * unit
  const maxY = lane.panel.y + lane.panel.h - 10 * unit
  for (const c of cs(of.band)) {
    const rawY = pitchY(lane, of.band, c) - 6 * unit
    const name = noteName(c)
    drawStillText(ctx, sprites.stills, {
      slot: `guide:${name}`,
      text: name,
      font: stageFont(600, 32 * unit),
      px: 32 * unit,
      color: 'rgba(238, 228, 255, 0.52)',
      align: 'left',
      from: 'bottom',
      x: lane.panel.x + 30 * unit,
      y: of.clampInside ? Math.min(maxY, Math.max(minY, rawY)) : rawY,
    })
  }
}

/** Where a note goes on the lane, how it looks, and where it is lit. */
export interface NoteBox {
  readonly note: TvStageNote
  readonly x0: number
  readonly x1: number
  readonly y: number
  /** Gone by: it has ended. */
  readonly past: boolean
  /** The stretches sung on pitch, as x from and to. */
  readonly lit: ReadonlyArray<readonly [number, number]>
}

/** The notes in view, placed: at their real pitch, in the band, in time. */
export function noteBoxes(lane: LaneGeometry, frame: LaneFrame): NoteBox[] {
  const x = (time: number): number => timeX(lane, time, frame.position)
  return notesInView(frame.sorted, frame.position).map((note) => ({
    note,
    x0: x(note.t0),
    x1: x(note.t1),
    y: pitchY(lane, frame.band, note.midi),
    past: note.t1 <= frame.position,
    lit:
      note.t0 < frame.position
        ? litSpans(note, frame.points, frame.position).map(
            ([from, to]) => [x(from), x(to)] as const,
          )
        : [],
  }))
}

function drawNotes(
  ctx: CanvasRenderingContext2D,
  lane: LaneGeometry,
  frame: LaneFrame,
  { glass, past, lit }: LanePieces,
): void {
  if (glass === null || past === null || lit === null) return
  const { cut } = lane
  for (const box of noteBoxes(lane, frame)) {
    stampLongCapsule(ctx, box.past ? past : glass, box, cut)
    // Where it was sung on pitch, it lights up.
    for (const [x0, x1] of box.lit)
      stampLongCapsule(ctx, lit, { x0, x1, y: box.y }, cut)
  }
}

/** A stretch of the singer's curve that went one way: where it starts, and its pieces. */
interface TrailRun {
  readonly verdict: Verdict
  readonly from: Knot
  readonly pieces: ReturnType<typeof catmullRom>
}

/** Where the singer's dot is, what color it has and how far it is at rest. */
interface Dot {
  readonly verdict: Verdict
  readonly at: Knot
  /** From 0, on their line, to 1, waiting for them. */
  readonly rest: number
}

/** Where the singer's curve ends. */
interface TrailEnd {
  readonly verdict: Verdict
  readonly at: Knot
  /** Seconds from there to the newest reading, drawn or not. */
  readonly before: number
}

/** The singer's curve as runs of one verdict each, and its end, where there is one. */
function trailRuns(
  lane: LaneGeometry,
  frame: LaneFrame,
): { readonly runs: TrailRun[]; readonly end: TrailEnd | null } {
  const runs: TrailRun[] = []
  const newest = frame.points.at(-1)?.time ?? 0
  let end: TrailEnd | null = null
  for (const stroke of strokesOf(frame.points)) {
    const smooth = smoothStroke(stroke)
    const knots = smooth.map((point) => ({
      x: timeX(lane, point.time, frame.position),
      y: pitchY(lane, frame.band, point.midi),
    }))
    const pieces = catmullRom(knots)
    let run: {
      verdict: Verdict
      from: Knot
      pieces: TrailRun['pieces']
    } | null = null
    for (let index = 0; index < pieces.length; index += 1) {
      const verdict = smooth[index + 1].verdict
      if (run === null || run.verdict !== verdict) {
        run = { verdict, from: knots[index], pieces: [] }
        runs.push(run)
      }
      run.pieces.push(pieces[index])
    }
    // A reading on its own draws no line, so it has no end for the dot.
    if (pieces.length > 0) {
      const last = smooth[smooth.length - 1]
      end = {
        verdict: last.verdict,
        at: knots[knots.length - 1],
        before: newest - last.time,
      }
    }
  }
  return { runs, end }
}

/** Draws the singer's curve, fading behind the marker; says where it ends. */
function drawTrail(
  ctx: CanvasRenderingContext2D,
  lane: LaneGeometry,
  frame: LaneFrame,
): TrailEnd | null {
  const { runs, end } = trailRuns(lane, frame)
  const unit = lane.unit
  const layers = layersOf(ctx, lane)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const verdict of ['free', 'off', 'hit'] as const) {
    const mine = runs.filter((run) => run.verdict === verdict)
    if (mine.length === 0) continue
    ctx.beginPath()
    for (const run of mine) {
      ctx.moveTo(run.from.x, run.from.y)
      for (const piece of run.pieces) {
        ctx.bezierCurveTo(
          piece.c1.x,
          piece.c1.y,
          piece.c2.x,
          piece.c2.y,
          piece.to.x,
          piece.to.y,
        )
      }
    }
    for (const [style, width, alpha] of layers[verdict]) {
      ctx.strokeStyle = style
      ctx.globalAlpha = alpha
      ctx.lineWidth = width * unit
      ctx.stroke()
    }
  }
  ctx.globalAlpha = 1
  return end
}

type Fade = readonly (readonly [at: number, alpha: number])[]
/** From nothing at the lane's left end to all of it at the marker. */
const SLOW_FADE: Fade = [
  [0, 0],
  [0.55, 0.45],
  [1, 1],
]
const LATE_FADE: Fade = [
  [0, 0],
  [0.12, 1],
  [1, 1],
]

type TrailLayer = readonly [style: CanvasGradient, width: number, alpha: number]

/**
 * The strokes the curve is drawn with. On a note, a solid line in the dot's
 * colour with a firm dark edge: the lit note under it is near white, and stays
 * lit to the lane's end. Elsewhere a soft glow, a dark edge and the bright
 * core. One glow, not two: the widest stroke is the costliest thing in the
 * frame (measured at 4K, 3 ms of a 9 ms frame in headless Chromium for a
 * 28-unit one).
 */
function trailLayers(
  ctx: CanvasRenderingContext2D,
  lane: LaneGeometry,
): Record<Verdict, readonly TrailLayer[]> {
  const soft = (verdict: 'off' | 'free'): readonly TrailLayer[] => [
    [fadeBehind(ctx, lane, VERDICT_COLORS[verdict].glow), 18, 0.28],
    [fadeBehind(ctx, lane, '10, 6, 22'), 8.5, 0.32],
    [fadeBehind(ctx, lane, VERDICT_COLORS[verdict].core), 5.5, 1],
  ]
  return {
    free: soft('free'),
    off: soft('off'),
    hit: [
      [fadeBehind(ctx, lane, '22, 12, 48', LATE_FADE), 9.5, 0.9],
      [fadeBehind(ctx, lane, VERDICT_COLORS.hit.glow, LATE_FADE), 5.5, 1],
    ],
  }
}

const layersOf = remembered(trailLayers)

/** A colour that fades out toward the lane's left end, behind the marker. */
function fadeBehind(
  ctx: CanvasRenderingContext2D,
  lane: LaneGeometry,
  rgb: string,
  fade: Fade = SLOW_FADE,
): CanvasGradient {
  return horizontalGradient(
    ctx,
    lane.panel.x,
    lane.nowX,
    fade.map(([at, alpha]) => [at, `rgba(${rgb}, ${String(alpha)})`] as const),
  )
}

/** On the left it stays clear of the marker. */
const maxFog = ({ nowX, panel }: LaneGeometry): number =>
  (nowX - panel.x) * 0.52

/** The glass fogging over at both ends of the panel, over what runs off them. */
function placedFogs(
  sprites: SpriteCache,
  lane: LaneGeometry,
  wideLeft: boolean,
): PlacedSprite[] {
  const fogs: PlacedSprite[] = []
  const panel = panelSprite(
    sprites,
    { w: lane.panel.w, h: lane.panel.h, unit: lane.unit },
    LANE_NOW_RATIO,
  )
  if (panel === null) return fogs
  const height = Math.round(lane.panel.h)
  const left = Math.round(lane.panel.x)
  const top = Math.round(lane.panel.y)
  const maxLeft = maxFog(lane)
  for (const side of ['left', 'right'] as const) {
    const useWideLeft = wideLeft && side === 'left'
    const wanted = (useWideLeft ? BIG_LYRICS_LEFT_FOG : EDGE_FOG) * lane.unit
    const width = side === 'left' ? Math.min(wanted, maxLeft) : wanted
    const fog = fogSprite(
      sprites,
      panel,
      useWideLeft
        ? { side, width, height, solidShare: BIG_LYRICS_LEFT_SOLID }
        : { side, width, height },
    )
    if (fog === null) continue
    const x = side === 'left' ? left : left + panel.width - fog.width
    fogs.push({ image: fog.image, x, y: top })
  }
  return fogs
}

/**
 * The singer's dot: the end of their curve while they sing, then on its way
 * to the marker and the next note's height, where it waits for them. Null
 * where nobody sings and there is no note to wait for.
 */
function singerDot(
  lane: LaneGeometry,
  frame: LaneFrame,
  singer: { readonly end: TrailEnd | null; readonly silentFor: number },
): Dot | null {
  const { end } = singer
  const rest =
    end === null ? 1 : glided(singer.silentFor + end.before - DOT_HOLD_SEC)
  if (end !== null && rest === 0) return { ...end, rest }
  const midi = waitingMidi(
    notesAround(frame.sorted, frame.position),
    frame.position,
  )
  if (midi === null) return null
  const waits = { x: lane.nowX, y: pitchY(lane, frame.band, midi) }
  const from = end?.at ?? waits
  return {
    verdict: 'free',
    at: {
      x: from.x + (waits.x - from.x) * rest,
      y: from.y + (waits.y - from.y) * rest,
    },
    rest,
  }
}

function drawDot(
  ctx: CanvasRenderingContext2D,
  lane: LaneGeometry,
  { verdict, at, rest }: Dot,
  { flare, dots }: LanePieces,
): void {
  // On the note, it flares where the singer meets it.
  if (verdict === 'hit') stampRound(ctx, flare, at, lane.cut)
  ctx.globalAlpha = 1 - rest * (1 - DOT_REST_ALPHA)
  stampRound(ctx, dots[verdict], at, lane.cut)
  ctx.globalAlpha = 1
}

/** Stamps a sprite with its middle at `at`. */
function stampRound(
  ctx: CanvasRenderingContext2D,
  sprite: Sprite | null,
  at: Knot,
  cut: StillBox,
): void {
  if (sprite === null) return
  const x = Math.round(at.x - sprite.width / 2)
  const y = Math.round(at.y - sprite.height / 2)
  stampInside(ctx, sprite, { x, y }, cut)
}

/** The name of the note under the marker, in a chip at the marker's top. */
function drawChip(
  ctx: CanvasRenderingContext2D,
  lane: LaneGeometry,
  { frame, chip }: { readonly frame: LaneFrame; readonly chip: Sprite | null },
  sprites: SpriteCache,
): void {
  const note = noteAt(frame.sorted, frame.position)
  if (note === null || chip === null) return
  const edge = 0.12
  const share = Math.min(
    1,
    (frame.position - note.t0) / edge,
    (note.t1 - frame.position) / edge,
  )
  const y = lane.panel.y + 42 * lane.unit
  ctx.globalAlpha = Math.max(0, share)
  ctx.drawImage(
    chip.image,
    Math.round(lane.nowX - chip.width / 2),
    Math.round(y - chip.height / 2),
  )
  const name = noteName(note.midi)
  drawStillText(ctx, sprites.stills, {
    slot: `chip:${name}`,
    text: name,
    font: stageFont(700, 32 * lane.unit),
    px: 32 * lane.unit,
    color: '#ffe7a8',
    align: 'center',
    x: lane.nowX,
    y: y + 1 * lane.unit,
  })
  ctx.globalAlpha = 1
}

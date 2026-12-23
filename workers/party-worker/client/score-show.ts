// ============================================================
// Party score show — what opens in the sky, where and when
// ============================================================
//
// The programme score-sky.ts plays after a song and at the end of the night:
// fireworks to either side of the orb, and a portrait that each of the main
// ones lights up. The better the score, the more of them. All of it is worked
// out before it starts.
//
// Lengths are in heights of the sky, times in seconds after the number starts
// to count up.

import type { Rgb, Shell } from './fireworks'
import { ballShell, createDice, LIGHT } from './fireworks'

/** How long the number counts up (score-orb.ts). */
export const COUNT_SEC = 1.9
/** From this score on the voice lets go of its stars when it lands. */
export const VOICE_FROM = 50

/** How long a score stands on the TV before the next singer is called up. */
export function scoreMs(score: number): number {
  return score >= 90 ? 10_000 : 7000
}

/** Portraits (public/legends) for when there is nobody's voice to go by. */
export const ANYONE = [
  'freddie',
  'aretha-franklin',
  'david-bowie',
  'whitney-houston',
  'elvis',
  'adele',
]

/** After a song and at the end of the night on the TV, and the singer's own
 * phone at the same two moments. */
export type Scene = 'score' | 'night' | 'card' | 'best'

/** A place for shells and portraits. */
export interface Spot {
  x: number
  y: number
  /** How tall a portrait is, 0 for none, and how far a shell gets. */
  size: number
  opens: number
  /** How much of a portrait's light there is, where words stand on it. */
  light: number
}

/** The orb, and how wide the sky is. */
export interface Ground {
  orb: { x: number; y: number; width: number } | null
  wide: number
  /** How far the voice goes round the orb, in orbs from its middle. */
  reach: number
}

/** To the left and to the right. */
export function spotsFor(
  scene: Scene,
  { orb, wide, reach }: Ground,
): [left: Spot, right: Spot] {
  if (scene === 'night')
    // Over the orb, and large and faint behind the songs.
    return [
      { x: 0.32, y: 0.24, size: 0, opens: 0.27, light: 0 },
      { x: wide - 0.46, y: 0.44, size: 0.94, opens: 0.36, light: 0.5 },
    ]
  if (scene === 'best') {
    // The two upper corners of a phone held upright.
    const corner = { y: 0.16, size: 0, opens: 0.13, light: 0 }
    return [
      { ...corner, x: wide * 0.24 },
      { ...corner, x: wide * 0.76 },
    ]
  }
  if (scene === 'card') {
    // The orb stands on the left of the card, and this is what is beside it.
    const from = orb === null ? 0 : orb.x + orb.width * reach
    const beside = { y: 0.38, size: 0.8, opens: 0.3, light: 1 }
    const x = Math.min(wide - 0.2, (from + wide) / 2)
    return [
      { ...beside, x },
      { ...beside, x },
    ]
  }
  const free = orb === null ? wide / 2 : orb.x - orb.width * reach
  const aside = Math.max(0.26, free / 2 + 0.01)
  const spot = { size: 0.64, opens: 0.345, light: 1 }
  return [
    { ...spot, x: aside, y: 0.45 },
    { ...spot, x: wide - aside, y: 0.42 },
  ]
}

// ── The programmes ───────────────────────────────────────────

const LEFT = 0
const RIGHT = 1

/** One shell: when it opens after the number landed, on which side, and
 * whether it is a gold one. `lights` a portrait. */
export interface Cue {
  at: number
  side: 0 | 1
  gold?: boolean
  lights?: boolean
}
/** Programmes, the one for the best score first. */
type Programme = readonly { from: number; cues: readonly Cue[] }[]

const SCORE: Programme = [
  {
    from: 100,
    cues: [
      { at: 0.8, side: LEFT, lights: true },
      { at: 1.4, side: RIGHT, lights: true },
      { at: 2.6, side: LEFT },
      { at: 3.1, side: RIGHT },
      { at: 3.9, side: LEFT, gold: true, lights: true },
      { at: 4.4, side: RIGHT, gold: true, lights: true },
      { at: 4.9, side: LEFT },
      { at: 5.1, side: RIGHT },
      { at: 5.45, side: LEFT },
      { at: 5.6, side: RIGHT },
      { at: 5.8, side: RIGHT },
      { at: 5.9, side: LEFT },
    ],
  },
  {
    from: 90,
    cues: [
      { at: 0.8, side: LEFT, lights: true },
      { at: 1.5, side: RIGHT, lights: true },
      { at: 3.9, side: LEFT, gold: true, lights: true },
      { at: 4.6, side: RIGHT, gold: true, lights: true },
      { at: 5.4, side: LEFT },
      { at: 5.8, side: RIGHT },
    ],
  },
  {
    from: 80,
    cues: [
      { at: 0.7, side: LEFT, lights: true },
      { at: 1.2, side: RIGHT, gold: true, lights: true },
      { at: 2.2, side: LEFT },
      { at: 2.8, side: RIGHT },
    ],
  },
  {
    from: 70,
    cues: [
      { at: 0.8, side: LEFT, lights: true },
      { at: 1.7, side: RIGHT, lights: true },
    ],
  },
  { from: 50, cues: [{ at: 0.8, side: LEFT, lights: true }] },
  { from: 0, cues: [] },
]

/** The night's last fireworks, whatever its best score was. */
const NIGHT: Programme = [
  {
    from: 0,
    cues: [
      { at: 0.4, side: RIGHT, lights: true },
      { at: 1.3, side: LEFT },
      { at: 2.3, side: RIGHT },
      { at: 3.1, side: LEFT, gold: true },
      { at: 3.8, side: RIGHT, gold: true, lights: true },
      { at: 5.2, side: LEFT },
      { at: 5.8, side: RIGHT },
      { at: 7.2, side: RIGHT, gold: true, lights: true },
      { at: 7.4, side: LEFT, gold: true },
      { at: 8.4, side: LEFT },
      { at: 8.6, side: RIGHT },
      { at: 8.9, side: LEFT },
      { at: 9.1, side: RIGHT },
    ],
  },
]

/** On a phone there is room for one thing at a time. */
const CARD: Programme = [
  {
    from: 90,
    cues: [
      { at: 0.7, side: LEFT, lights: true },
      { at: 2.3, side: LEFT },
      { at: 4.1, side: LEFT, gold: true, lights: true },
      { at: 5.6, side: LEFT },
    ],
  },
  {
    from: 70,
    cues: [
      { at: 0.7, side: LEFT, lights: true },
      { at: 2.3, side: LEFT },
    ],
  },
  { from: 50, cues: [{ at: 0.7, side: LEFT, lights: true }] },
  { from: 0, cues: [] },
]
const BEST: Programme = [
  {
    from: 0,
    cues: [
      { at: 0.4, side: LEFT },
      { at: 1.0, side: RIGHT },
      { at: 2.4, side: LEFT, gold: true },
      { at: 2.9, side: RIGHT, gold: true },
    ],
  },
]

const PROGRAMMES: Record<Scene, Programme> = {
  score: SCORE,
  night: NIGHT,
  card: CARD,
  best: BEST,
}

export function cuesFor(scene: Scene, score: number): readonly Cue[] {
  return PROGRAMMES[scene].find(({ from }) => score >= from)?.cues ?? []
}

// ── The plan ─────────────────────────────────────────────────

export interface PlannedShell {
  opensAt: number
  shell: Shell
}
export interface PlannedFace {
  /** The portrait's name in public/legends. */
  name: string
  from: number
  lasts: number
  spot: Spot
  /** A shell lights it, in a flash, and not a soft light of its own. */
  flash: boolean
}
export interface ShowPlan {
  shells: PlannedShell[]
  faces: PlannedFace[]
}

interface Place {
  x: number
  y: number
  size: number
}

/** A ball, what its colour turns into, and the ball inside it. */
const FLOWERS: readonly (readonly [Rgb, Rgb, Rgb])[] = [
  [LIGHT.blue, LIGHT.violet, LIGHT.gold],
  [LIGHT.pink, LIGHT.violet, LIGHT.cream],
  [LIGHT.teal, LIGHT.blue, LIGHT.cream],
  [LIGHT.violet, LIGHT.pink, LIGHT.gold],
]

function flower(at: Place, which: number, seed: number): Shell {
  const [color, later, heart] = FLOWERS[which % FLOWERS.length]
  return ballShell(
    'flower',
    at,
    [
      { count: 120, color, later },
      { count: 34, color: heart, reach: 0.42, life: 0.8, width: 1.1 },
    ],
    seed,
  )
}

function willow(at: Place, seed: number): Shell {
  return ballShell(
    'willow',
    { ...at, size: at.size * 1.2 },
    [
      { count: 120, color: LIGHT.gold },
      { count: 50, color: LIGHT.cream, reach: 0.6, life: 0.85, bright: 0.8 },
    ],
    seed,
  )
}

function shuffled(names: readonly string[], dice: () => number): string[] {
  return names
    .map((name) => ({ name, place: dice() }))
    .sort((a, b) => a.place - b.place)
    .map(({ name }) => name)
}

/** How far over a portrait's middle the shell that lights it opens, against its
 * height: at the hair, and clear of the eyes (scripts/melt-faces.mjs). */
const OVER = 0.29
/** How long a shell's light stays on a portrait. */
const FACE_SEC = 3
/** How long one stands in a light of its own. */
const SOFT_SEC = 3.6

/** The whole show. `faces` are the portraits to light up, the first ones
 * first, or null for any. */
export function planShow(
  spots: readonly [left: Spot, right: Spot],
  cues: readonly Cue[],
  { faces, seed }: { faces: readonly string[] | null; seed: number },
): ShowPlan {
  const dice = createDice(seed)
  const wanted = faces ?? shuffled(ANYONE, dice)
  // Never the same face twice.
  const waiting = wanted.filter((name, n) => wanted.indexOf(name) === n)
  const plan: ShowPlan = { shells: [], faces: [] }
  const lightUp = (side: 0 | 1, from: number, flash: boolean): void => {
    const spot = spots[side]
    if (spot.size === 0) return
    const name = waiting.shift()
    if (name === undefined) return
    const lasts = flash ? FACE_SEC : SOFT_SEC
    plan.faces.push({ name, from, lasts, spot, flash })
  }
  cues.forEach(({ at, side, gold = false, lights = false }, n) => {
    const { x, y, size, opens } = spots[side]
    // The one that lights a face opens right over it, the others about there.
    const stray = opens * (lights ? 0.15 : 1.1)
    const place = {
      x: x + (dice() - 0.5) * stray,
      y: y - size * OVER + (dice() - 0.5) * stray * 0.6,
      size: opens * (lights ? 1 : 0.63 + 0.2 * dice()),
    }
    const opensAt = COUNT_SEC + at
    const shell = gold ? willow(place, dice()) : flower(place, n, dice())
    plan.shells.push({ opensAt, shell })
    if (lights) lightUp(side, opensAt, true)
  })
  // Nobody's voice goes without company.
  if (cues.length === 0) lightUp(LEFT, COUNT_SEC + 0.3, false)
  if (cues.length <= 1 && spots[LEFT].x !== spots[RIGHT].x)
    lightUp(RIGHT, COUNT_SEC + 1.3, false)
  return plan
}

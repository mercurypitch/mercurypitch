// ============================================================
// Party score show — what opens in the sky, where and when
// ============================================================
//
// The programme score-sky.ts plays after a song and at the end of the night:
// fireworks to either side of the orb, and portraits that the main ones light
// up. The better the score, the more of them. All of it is worked out before it
// starts.
//
// Lengths are in heights of the sky, times in seconds after the number starts
// to count up.

import type { Rgb, Shell } from './fireworks'
import { ballShell, createDice, LIGHT } from './fireworks'

/** How long the number counts up (score-orb.ts). */
export const COUNT_SEC = 1.9
/** From this score on the voice lets go of its stars when it lands. */
export const VOICE_FROM = 50

/** From this one on the orb is gold, and so is a voice that only a phone
 * heard. */
export const GOLD_FROM = 90

/** How long a score stands on the TV before the next singer is called up. */
export function scoreMs(score: number): number {
  return score >= GOLD_FROM ? 10_500 : 7000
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
/** The portraits that smile at you. After a low score one of them comes first:
 * most of the others look on. */
const FRIENDLY = [
  'aretha-franklin',
  'ariana-grande',
  'barry-white',
  'celine-dion',
  'cher',
  'david-bowie',
  'dolly-parton',
  'elvis',
  'louis-armstrong',
  'mariah-carey',
  'michael-jackson',
  'miriam-makeba',
  'pavarotti',
  'sinatra',
  'whitney-houston',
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
  /** How far off its place a shell opens that lights no portrait, against how
   * far it gets. */
  strays: number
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

/** A place for a shell right behind the orb. It is so large that it lights up
 * all round the voice: a small one would only show short lines at the rim, as
 * if the orb had sprung a leak. */
function behind(orb: NonNullable<Ground['orb']>): Spot {
  const { x, y, width } = orb
  return { x, y, size: 0, opens: 3.2 * width, strays: 0, light: 0 }
}

/** To the left and to the right. */
export function spotsFor(
  scene: Scene,
  { orb, wide, reach }: Ground,
): [left: Spot, right: Spot] {
  if (scene === 'night') {
    // Behind the orb, and small in the corner that the songs leave free.
    const corner = { x: wide - 0.4, y: 0.215, size: 0.5, opens: 0.34 }
    const nobody = { x: 0.32, y: 0.24, size: 0, opens: 0.27 }
    return [
      orb === null ? { ...nobody, strays: 1.1, light: 0 } : behind(orb),
      { ...corner, strays: 0.8, light: 0.9 },
    ]
  }
  if (scene === 'best') {
    const middle = { x: wide / 2, y: 0.2, width: 0.1 }
    return [behind(orb ?? middle), behind(orb ?? middle)]
  }
  if (scene === 'card') {
    // The orb stands on the left of the card, and this is what is beside it.
    const from = orb === null ? 0 : orb.x + orb.width * reach
    const x = Math.min(wide - 0.2, (from + wide) / 2)
    const spot = { x, y: 0.42, size: 0.7, opens: 0.42, strays: 1, light: 1 }
    return [spot, spot]
  }
  const free = orb === null ? wide / 2 : orb.x - orb.width * reach
  const aside = Math.max(0.26, free / 2 + 0.01)
  const spot = { size: 0.64, opens: 0.345, strays: 1.1, light: 1 }
  return [
    { ...spot, x: aside, y: 0.45 },
    { ...spot, x: wide - aside, y: 0.42 },
  ]
}

// ── The programmes ───────────────────────────────────────────

const LEFT = 0
const RIGHT = 1

type FlowerColor = 'blue' | 'pink' | 'teal' | 'violet'

/** What happens a while after the number landed, and on which side. */
export interface Cue {
  at: number
  side: 0 | 1
  /** The shell that opens is a gold one, or has this colour. The others take
   * turns. */
  gold?: boolean
  color?: FlowerColor
  /** A portrait comes out of the dark with it. */
  lights?: boolean
  /** Which side of a portrait it opens on, -1 for the left. Without it, either
   * will do. */
  aside?: -1 | 1
  /** No shell: the portrait has a soft light of its own. */
  soft?: boolean
  /** The singer's voice goes over the portrait, too. */
  voice?: boolean
  /** The portrait is still there when the show is over. */
  stays?: boolean
}
export interface Programme {
  /** The lowest score it is for. */
  from: number
  cues: readonly Cue[]
  /** When the voice lets go of its stars once more, now all of them gold. */
  again?: number
}

/** The first two come as the stars of the voice fly by. */
const PAIR: readonly Cue[] = [
  { at: 0.72, side: LEFT, lights: true, voice: true },
  { at: 0.95, side: RIGHT, lights: true, voice: true },
]
const GOLD_PAIR: readonly Cue[] = [
  { at: 4.3, side: LEFT, gold: true, lights: true },
  { at: 4.55, side: RIGHT, gold: true, lights: true },
]

/** Each list has the programme for the best score first. */
const PROGRAMMES: Record<Scene, readonly Programme[]> = {
  score: [
    { from: 100, cues: [...PAIR, ...GOLD_PAIR], again: 5.4 },
    {
      from: 90,
      cues: [
        ...PAIR,
        ...GOLD_PAIR,
        { at: 5.7, side: LEFT },
        { at: 6, side: RIGHT },
      ],
    },
    {
      from: 80,
      cues: [
        PAIR[LEFT],
        { ...PAIR[RIGHT], gold: true },
        { at: 2.2, side: LEFT },
        { at: 2.7, side: RIGHT },
      ],
    },
    { from: 70, cues: PAIR },
    {
      from: 50,
      cues: [
        PAIR[LEFT],
        { at: 1.4, side: RIGHT, lights: true, soft: true, voice: true },
      ],
    },
    // Nobody's voice goes without company.
    {
      from: 0,
      cues: [
        { at: 0.3, side: LEFT, lights: true, soft: true, voice: true },
        { at: 1.3, side: RIGHT, lights: true, soft: true, voice: true },
      ],
    },
  ],
  // The last fireworks, whatever the night's best score was.
  night: [
    {
      from: 0,
      cues: [
        { at: 0.4, side: RIGHT, lights: true },
        { at: 2.5, side: RIGHT },
        { at: 4.2, side: RIGHT, gold: true, lights: true },
        { at: 6.4, side: RIGHT },
        { at: 8, side: RIGHT, gold: true, lights: true },
        { at: 8.8, side: LEFT, color: 'violet' },
        { at: 9.4, side: RIGHT },
      ],
    },
  ],
  // A phone has room for one portrait, the closest to the singer's voice. It
  // stays on the card, and every shell lights it up again. The gold one is the
  // largest, and opens towards the orb.
  card: [
    {
      from: 90,
      cues: [
        { at: 0.7, side: LEFT, lights: true, stays: true },
        { at: 2.5, side: LEFT, aside: 1 },
        { at: 4.7, side: LEFT, gold: true, aside: -1 },
        { at: 6.2, side: LEFT, aside: 1 },
      ],
    },
    {
      from: 70,
      cues: [
        { at: 0.7, side: LEFT, lights: true, stays: true },
        { at: 2.5, side: LEFT, aside: -1 },
      ],
    },
    { from: 50, cues: [{ at: 0.7, side: LEFT, lights: true, stays: true }] },
    {
      from: 0,
      cues: [{ at: 0.3, side: LEFT, lights: true, soft: true, stays: true }],
    },
  ],
  best: [{ from: 0, cues: [{ at: 0.8, side: LEFT, color: 'violet' }] }],
}

export function programmeFor(scene: Scene, score: number): Programme {
  const programmes = PROGRAMMES[scene]
  return (
    programmes.find(({ from }) => score >= from) ??
    programmes[programmes.length - 1]
  )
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
  soft: boolean
  voice: boolean
  stays: boolean
  /** When later shells light it up again. */
  again: number[]
}
export interface ShowPlan {
  shells: PlannedShell[]
  faces: PlannedFace[]
  /** The portraits that had no turn. */
  left: string[]
}

interface Place {
  x: number
  y: number
  size: number
}

/** A ball, what its colour turns into, and the ball inside it. */
const FLOWERS = {
  blue: [LIGHT.blue, LIGHT.violet, LIGHT.gold],
  pink: [LIGHT.pink, LIGHT.violet, LIGHT.cream],
  teal: [LIGHT.teal, LIGHT.blue, LIGHT.cream],
  violet: [LIGHT.violet, LIGHT.pink, LIGHT.gold],
} as const satisfies Record<FlowerColor, readonly [Rgb, Rgb, Rgb]>
const IN_TURN = ['blue', 'pink', 'teal', 'violet'] as const

function flower(at: Place, which: FlowerColor, seed: number): Shell {
  const [color, later, heart] = FLOWERS[which]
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
    at,
    [
      { count: 120, color: LIGHT.gold },
      { count: 50, color: LIGHT.cream, reach: 0.6, life: 0.85, bright: 0.8 },
    ],
    seed,
  )
}

function shuffled(names: readonly string[], dice: Dice): string[] {
  return names
    .map((name) => ({ name, place: dice() }))
    .sort((a, b) => a.place - b.place)
    .map(({ name }) => name)
}

/** How far over a portrait's middle the shell that lights it opens, against its
 * height: at the hair, and clear of the eyes (scripts/melt-faces.mjs). */
const OVER = 0.29
/** How long a shell's light stays on a portrait. */
const FACE_SEC = 3.9
/** How long one stands in a light of its own. */
const SOFT_SEC = 3.6

type Dice = () => number

/** Where the shell of a cue opens, and how far it gets. */
function placeOf(cue: Cue, spot: Spot, dice: Dice): Place {
  const { lights = false, gold = false } = cue
  const size = spot.opens * (lights || gold ? 1 : 0.63 + 0.2 * dice())
  const { x, y } = spot
  if (!lights && spot.strays === 0) return { x, y, size }
  const stray = spot.opens * (lights ? 0.15 : spot.strays)
  const hair = y - spot.size * OVER + (dice() - 0.5) * stray * 0.6
  // The one that lights a face opens right over it.
  if (lights) return { x: x + (dice() - 0.5) * stray, y: hair, size }
  // The others open beside it, and never close to the middle: from behind a
  // head only their tips would show, like studs in the hair. There is room for
  // most of each under the top edge.
  const aside = cue.aside ?? (dice() < 0.5 ? -1 : 1)
  const off = aside * (0.3 + 0.2 * dice()) * stray
  return { x: x + off, y: Math.max(hair, 0.6 * size), size }
}

/** The portraits in the order they come in: never the same one twice, and a
 * friendly one first after a score below VOICE_FROM. */
function inOrder(names: readonly string[], score: number): string[] {
  const once = names.filter((name, n) => names.indexOf(name) === n)
  if (score >= VOICE_FROM) return once
  const smiles = (name: string): boolean => FRIENDLY.indexOf(name) >= 0
  return once.filter(smiles).concat(once.filter((name) => !smiles(name)))
}

/** The whole show. `faces` are the portraits to light up, the closest to the
 * singer first, or null for any. */
export function planShow(
  spots: readonly [left: Spot, right: Spot],
  { cues }: Programme,
  {
    faces,
    score,
    seed,
  }: { faces: readonly string[] | null; score: number; seed: number },
): ShowPlan {
  const dice = createDice(seed)
  const left = inOrder(faces ?? shuffled(ANYONE, dice), score)
  const plan: ShowPlan = { shells: [], faces: [], left }
  cues.forEach((cue, n) => {
    const { at, side, lights = false, soft = false, stays = false } = cue
    const from = COUNT_SEC + at
    const spot = spots[side]
    if (!soft) {
      const place = placeOf(cue, spot, dice)
      const { color = IN_TURN[n % IN_TURN.length] } = cue
      const shell =
        cue.gold === true ? willow(place, dice()) : flower(place, color, dice())
      plan.shells.push({ opensAt: from, shell })
      // Whoever is there is lit by it, too, unless it brings the next one.
      const isThere = (face: PlannedFace): boolean =>
        face.spot === spot && (face.stays || from < face.from + face.lasts)
      if (!lights)
        for (const face of plan.faces.filter(isThere)) face.again.push(from)
    }
    const name = lights && spot.size > 0 ? left.shift() : undefined
    if (name === undefined) return
    const lasts = soft ? SOFT_SEC : FACE_SEC
    const voice = cue.voice === true
    plan.faces.push({ name, from, lasts, spot, soft, voice, stays, again: [] })
  })
  return plan
}

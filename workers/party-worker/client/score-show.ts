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
/** The fireworks and portraits played when a guest was heard without a number:
 * star burst, one modest shell and two portraits, without gold. */
export const VOICE_SHOW = 50

/** How long a score stands on the TV before the next singer is called up. */
export function scoreMs(score: number): number {
  if (score === 100) return 13_000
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
/** The portraits that smile at you. Most of the others look on, or sing. The
 * tenor isn't one of them: beside a low score he would seem to laugh at it. */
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
  'sinatra',
  'whitney-houston',
]

const smiles = (name: string): boolean => FRIENDLY.indexOf(name) >= 0

/** These come only as the singer's own. Two scowl or shout into the room, where
 * somebody has just sung. And stage fireworks set Michael Jackson's hair on fire
 * in 1984. */
export const OWN_ONLY = ['bruce-dickinson', 'johnny-cash', 'michael-jackson']

/** Portraits come in pairs. The first of each is the closest one that smiles,
 * and the second any of those that are closest. `names` begins with these, `far`
 * says how far one is, and `taken` places are gone already. */
export function smilesFirst(
  names: readonly string[],
  far: (name: string) => number = () => 0,
  taken = 0,
): string[] {
  const left = names.slice()
  return names.map((_, n) => {
    const isFirst = (taken + n) % 2 === 0
    const [next = left[0]] = isFirst
      ? left.filter(smiles)
      : left.filter((name) => far(name) === far(left[0]) && !smiles(name))
    left.splice(left.indexOf(next), 1)
    return next
  })
}

/** After a song and at the end of the night on the TV, and the singer's own
 * phone at the same two moments. */
export type Scene = 'score' | 'night' | 'card' | 'best'

/** Where shells open, and how far the largest gets. */
interface Air {
  x: number
  y: number
  size: number
}

/** A place for portraits, and the free air by it that shells open in. */
export interface Spot {
  /** The middle of a portrait, and the line its hair begins at. */
  x: number
  hair: number
  /** How tall a portrait is, 0 for none. */
  size: number
  /** How much of its light there is, where words stand on it. */
  light: number
  air: Air
  /** How far to the side of that the small shells open. */
  aside: number
  /** Where the gold ones do. */
  gold: Gold
}
/** How far to the side of the others gold opens, and how high up. */
interface Gold {
  aside: number
  y: number
  size: number
}

/** The orb, and how wide the sky is. */
export interface Ground {
  orb: { x: number; y: number; width: number } | null
  wide: number
  /** How far the voice goes round the orb, in orbs from its middle. */
  reach: number
}

/** Nothing opens closer than this to anybody's hair, hat or hands: up close,
 * a shell goes off in their head. The light comes from above and from the side,
 * and only its last sparks sink behind them. */
export const CLEAR = 0.1
/** The middle of a shell over a portrait: it comes a little nearer at first
 * (sky-faces.ts), and its hair with it. */
const above = (hair: number): number => hair - CLEAR - 0.012

/** How far a shell gets above its middle, against its size. */
const RISES = 0.86

/** The trails of gold hang: right over somebody they would grow out of the hair
 * like a palm. So it opens beside the head, no larger than fits there, and as
 * high up as all of it can be seen. */
const goldBeside = (size: number): Gold => ({
  aside: 0.115,
  y: RISES * size + 0.015,
  size,
})
/** In free air it only is a little smaller than the others get. */
const goldIn = ({ y, size }: Air): Gold => ({
  aside: 0.018,
  y,
  size: 0.8 * size,
})

/** A place for a shell right behind the orb. It is so large that it lights up
 * all round the voice: a small one would only show short lines at the rim, as
 * if the orb had sprung a leak. */
function behind({ x, y, width }: NonNullable<Ground['orb']>): Spot {
  const air = { x, y, size: 3.2 * width }
  return { ...NOBODY, x, hair: y, air, aside: 0, gold: goldIn(air) }
}

/** What a place without a portrait has instead of one. */
const NOBODY = { size: 0, light: 0 }

/** To the left and to the right. */
export function spotsFor(
  scene: Scene,
  { orb, wide, reach }: Ground,
): [left: Spot, right: Spot] {
  if (scene === 'night') {
    // Behind the orb, and in the corner that the songs leave free: a small
    // portrait, and the shells to the right of it.
    const air = { x: wide - 0.2, y: 0.19, size: 0.19 }
    const corner = { x: wide - 0.51, hair: 0.155, size: 0.45, light: 0.9, air }
    const free = { x: 0.32, y: 0.24, size: 0.27 }
    const left =
      orb === null
        ? {
            ...NOBODY,
            x: free.x,
            hair: 0,
            air: free,
            aside: 0.1,
            gold: goldIn(free),
          }
        : behind(orb)
    return [left, { ...corner, aside: 0.03, gold: goldIn(air) }]
  }
  if (scene === 'best') {
    const middle = { x: wide / 2, y: 0.2, width: 0.1 }
    return [behind(orb ?? middle), behind(orb ?? middle)]
  }
  if (scene === 'card') {
    // The orb stands on the left of the card, and this is what is beside it.
    const from = orb === null ? 0 : orb.x + orb.width * reach
    const x = Math.min(wide - 0.2, (from + wide) / 2)
    const hair = 0.32
    const air = { x, y: above(hair), size: 0.225 }
    const gold = goldBeside(0.15)
    const spot = { x, hair, size: 0.56, light: 1, air, aside: 0.12, gold }
    return [spot, spot]
  }
  const free = orb === null ? wide / 2 : orb.x - orb.width * reach
  const middle = Math.max(0.26, free / 2 + 0.01)
  const at = (x: number): Spot => {
    const hair = 0.345
    const air = { x, y: above(hair), size: 0.28 }
    const gold = goldBeside(0.16)
    return { x, hair, size: 0.64, light: 1, air, aside: 0.12, gold }
  }
  return [at(middle), at(wide - middle)]
}

// ── The programmes ───────────────────────────────────────────

const LEFT = 0
const RIGHT = 1

type FlowerColor = 'blue' | 'pink' | 'teal' | 'violet'
/** To the left or to the right of a head. */
type Side = -1 | 1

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
  /** A gold one with a white heart. */
  heart?: boolean
  /** Which side of a portrait it opens on, -1 for the left. Without it, either
   * will do. */
  aside?: Side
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
  /** When the voice lets go of its stars once more. */
  again?: readonly number[]
}

/** The first two come as the stars of the voice fly by. */
const PAIR: readonly Cue[] = [
  { at: 0.72, side: LEFT, lights: true, voice: true },
  { at: 0.95, side: RIGHT, lights: true, voice: true },
]
/** After all the notes those stars fly twice, and nobody comes before the
 * second have gone by: they would end at somebody's lips. */
const LATE_SEC = 0.28
const later = (cue: Cue): Cue => ({ ...cue, at: cue.at + LATE_SEC })
/** The TV's card may stand for a long time after the fireworks: whoever comes
 * last on a side stays, and takes turns with the others then (sky-faces.ts). */
const LAST_PAIR: readonly Cue[] = PAIR.map((cue) => ({ ...cue, stays: true }))
/** Two small ones light them up again. */
const SMALL_PAIR: readonly Cue[] = [
  { at: 2.3, side: LEFT },
  { at: 2.65, side: RIGHT },
]
/** And then there are two more portraits. */
const NEXT_PAIR: readonly Cue[] = [
  { at: 3.7, side: LEFT, lights: true, stays: true },
  { at: 3.95, side: RIGHT, lights: true, stays: true },
]

/** Without a shell, and there to stay. */
const SOFT = { lights: true, soft: true, voice: true, stays: true }

const CARD_FIRST: Cue = { at: 0.72, side: LEFT, lights: true, stays: true }
const CARD_AGAIN: Cue = { at: 2.3, side: LEFT, aside: 1 }

/** Each list has the programme for the best score first. */
const PROGRAMMES: Record<Scene, readonly Programme[]> = {
  score: [
    // All the notes: the voice lets go twice as the number lands, and again when
    // the gold has gone out. After two more in colour both sides turn gold.
    {
      from: 100,
      cues: [
        ...PAIR.map(later),
        ...SMALL_PAIR,
        ...NEXT_PAIR.map((cue) => ({ ...cue, gold: true })),
        { at: 6.55, side: LEFT },
        { at: 6.8, side: RIGHT },
        { at: 7.6, side: LEFT, gold: true, heart: true },
        { at: 7.7, side: RIGHT, gold: true, heart: true },
      ],
      again: [0.4, 5.9],
    },
    // The gold comes last.
    {
      from: 90,
      cues: [
        ...PAIR,
        ...SMALL_PAIR,
        ...NEXT_PAIR,
        { at: 5, side: LEFT, gold: true },
        { at: 5.15, side: RIGHT, gold: true },
      ],
    },
    {
      from: 80,
      cues: [
        LAST_PAIR[LEFT],
        { ...LAST_PAIR[RIGHT], gold: true },
        ...SMALL_PAIR,
      ],
    },
    { from: 70, cues: [...LAST_PAIR, ...SMALL_PAIR] },
    {
      from: 50,
      cues: [LAST_PAIR[LEFT], { ...SOFT, at: 1.4, side: RIGHT }],
    },
    // Nobody's voice goes without company.
    {
      from: 0,
      cues: [
        { ...SOFT, at: 0.3, side: LEFT },
        { ...SOFT, at: 1.3, side: RIGHT },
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
  // A phone has room for one portrait. It stays on the card, and every shell
  // lights it up again, together with those on the TV.
  card: [
    {
      from: 100,
      cues: [
        later(CARD_FIRST),
        CARD_AGAIN,
        { at: 3.7, side: LEFT, gold: true },
        { at: 6.55, side: LEFT, aside: -1 },
        { at: 7.6, side: LEFT, gold: true, heart: true },
      ],
      again: [0.4, 5.9],
    },
    {
      from: 90,
      cues: [
        CARD_FIRST,
        CARD_AGAIN,
        { at: 3.7, side: LEFT, aside: -1 },
        { at: 5, side: LEFT, gold: true },
      ],
    },
    { from: 70, cues: [CARD_FIRST, CARD_AGAIN] },
    { from: 50, cues: [CARD_FIRST] },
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

/** A ball, what its colour turns into, and the ball inside it. */
const FLOWERS = {
  blue: [LIGHT.blue, LIGHT.violet, LIGHT.gold],
  pink: [LIGHT.pink, LIGHT.violet, LIGHT.cream],
  teal: [LIGHT.teal, LIGHT.blue, LIGHT.cream],
  violet: [LIGHT.violet, LIGHT.pink, LIGHT.gold],
} as const satisfies Record<FlowerColor, readonly [Rgb, Rgb, Rgb]>
const IN_TURN = ['blue', 'pink', 'teal', 'violet'] as const

function flower(at: Air, which: FlowerColor, seed: number): Shell {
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

const WHITE_HEART = {
  count: 44,
  color: LIGHT.white,
  later: LIGHT.blue,
  reach: 0.4,
  life: 0.6,
}

function willow(at: Air, hasHeart: boolean, seed: number): Shell {
  return ballShell(
    'willow',
    at,
    [
      { count: 120, color: LIGHT.gold },
      { count: 50, color: LIGHT.cream, reach: 0.6, life: 0.85, bright: 0.8 },
      ...(hasHeart ? [WHITE_HEART] : []),
    ],
    seed,
  )
}

/** Who takes turns once the fireworks are over: those who had none yet, and
 * then the others again. After a score below VOICE_FROM it is everybody who
 * smiles, the closest first: too few of them are close to one voice. */
export function roundAfter({ left, faces }: ShowPlan, score: number): string[] {
  const names = left.concat(faces.map(({ name }) => name))
  if (score >= VOICE_FROM) return names
  const close = names.filter(smiles)
  return close.concat(
    FRIENDLY.filter((name) => close.concat(OWN_ONLY).indexOf(name) < 0),
  )
}

type Dice = () => number

function shuffled(names: readonly string[], dice: Dice): string[] {
  return names
    .map((name) => ({ name, place: dice() }))
    .sort((a, b) => a.place - b.place)
    .map(({ name }) => name)
}

/** Who holds up a hand or a trumpet, and on which side of the head: the shells
 * open on the other. */
const HOLDS_UP: Record<string, Side | undefined> = {
  freddie: -1,
  'louis-armstrong': 1,
  'mariah-carey': 1,
  'michael-jackson': -1,
  'nusrat-fateh-ali-khan': -1,
  pavarotti: -1,
}

/** Where the shell of a cue opens, `who` standing under it, and how far it
 * gets. */
function placeOf(
  cue: Cue,
  { air, aside, gold }: Spot,
  who: string | undefined,
  dice: Dice,
): Air {
  if (aside === 0) return air
  const held = who === undefined ? undefined : HOLDS_UP[who]
  const either = cue.aside ?? (dice() < 0.5 ? -1 : 1)
  const side = held === undefined ? either : -held
  if (cue.gold === true)
    return { x: air.x + side * gold.aside, y: gold.y, size: gold.size }
  // The large ones open over a head, and the small ones to either side of that:
  // somewhere between there and as high as they get without being cut off.
  if (cue.lights === true)
    return { ...air, x: air.x + side * 0.2 * dice() * aside }
  const size = air.size * (0.58 + 0.14 * dice())
  const room = Math.max(0, air.y - RISES * size)
  return {
    x: air.x + side * (0.75 + 0.25 * dice()) * aside,
    y: air.y - room * dice(),
    size,
  }
}

/** How long a shell's light stays on a portrait, and at least how long after
 * the last one that lit it up again. */
const FACE_SEC = 3.9
const AGAIN_SEC = 2.4
/** How long one stands in a light of its own. */
const SOFT_SEC = 3.6

/** The portraits in the order they come in, never the same one twice. After a
 * score below VOICE_FROM those that smile come before the others, and only the
 * singer's own, or whoever is closest to them, before those. */
function inOrder(names: readonly string[], score: number): string[] {
  const once = names.filter((name, n) => names.indexOf(name) === n)
  if (score >= VOICE_FROM) return once
  const rest = once.slice(1)
  return once
    .slice(0, 1)
    .concat(rest.filter(smiles))
    .concat(rest.filter((name) => !smiles(name)))
}

type Spots = readonly [first: Spot, second: Spot]

/** Where people stand on both sides, half of the shows begin on the right. */
function eitherFirst([left, right]: Spots, dice: Dice): Spots {
  const isRight = dice() < 0.5 && left.size > 0 && right.size > 0
  return isRight ? [right, left] : [left, right]
}

/** The whole show. `faces` are the portraits to light up, the closest to the
 * singer first, or null for any. */
export function planShow(
  spots: Spots,
  { cues }: Programme,
  {
    faces,
    score,
    seed,
    countSec = COUNT_SEC,
  }: {
    faces: readonly string[] | null
    score: number
    seed: number
    countSec?: number
  },
): ShowPlan {
  const dice = createDice(seed)
  const left = inOrder(faces ?? smilesFirst(shuffled(ANYONE, dice)), score)
  const plan: ShowPlan = { shells: [], faces: [], left }
  // The tenth song of a night shouldn't look like the first: the colours take
  // turns from anywhere.
  let flowers = Math.floor(dice() * IN_TURN.length)
  const sides = eitherFirst(spots, dice)

  const open = (cue: Cue, from: number, who: string | undefined): void => {
    const place = placeOf(cue, sides[cue.side], who, dice)
    const { gold = false, heart = false } = cue
    const color = cue.color ?? IN_TURN[flowers % IN_TURN.length]
    if (!gold) flowers += 1
    const shell = gold
      ? willow(place, heart, dice())
      : flower(place, color, dice())
    plan.shells.push({ opensAt: from, shell })
  }

  for (const cue of cues) {
    const { side, lights = false, soft = false, stays = false } = cue
    const from = countSec + cue.at
    const spot = sides[side]
    const there = plan.faces.filter(
      (face) =>
        face.spot === spot && (face.stays || from < face.from + face.lasts),
    )[0] as PlannedFace | undefined
    const name = lights && spot.size > 0 ? left.shift() : undefined
    if (!soft) open(cue, from, name ?? there?.name)
    if (name !== undefined) {
      // One makes room for the next.
      if (there !== undefined) there.lasts = from - there.from
      const lasts = soft ? SOFT_SEC : FACE_SEC
      const voice = cue.voice === true
      plan.faces.push({
        name,
        from,
        lasts,
        spot,
        soft,
        voice,
        stays,
        again: [],
      })
    } else if (there !== undefined) {
      // Whoever is there is lit by it, too.
      there.again.push(from)
      there.lasts = Math.max(there.lasts, from - there.from + AGAIN_SEC)
    }
  }
  return plan
}

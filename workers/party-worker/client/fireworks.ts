// ============================================================
// Party fireworks — shells that open, hang in the air and fall
// ============================================================
//
// Where a spark is follows from its age alone: thrown from a point, slowed by
// the air, pulled down. Nothing is stepped, so a trail is the same sum a moment
// earlier, and a TV that skips frames shows the same fireworks as one that
// doesn't.
//
// Lengths are in heights of the sky, times in seconds. The sparks of a shell
// share their age, so a frame is a few long strokes and not a thousand short
// ones.

export type Rgb = readonly [number, number, number]

/** The party's colours (brand.css), as light. */
export const LIGHT = {
  gold: [255, 200, 97],
  cream: [255, 227, 160],
  blue: [88, 166, 255],
  teal: [45, 212, 191],
  violet: [188, 140, 255],
  pink: [255, 154, 213],
  white: [255, 250, 240],
} as const satisfies Record<string, Rgb>
/** What gold leaves behind when it goes out. */
const EMBER: Rgb = [214, 92, 34]

/** How the sparks of a shell fly and burn. */
interface Flight {
  /** How hard the air holds them. */
  air: number
  /** How fast they fall. In a kind that hangs that goes by its shell's size: a
   * small one is a large one further away. */
  fall: number
  life: number
  /** How long a trail each draws, and in how many pieces. */
  trail: number
  steps: number
  /** How fast the trail pales towards its end. */
  pales: number
  /** How wide it is against a spark: at its tip, a little behind that, and at
   * its end. Thin at both ends it is a streak of light, and else a stick. */
  tapers: readonly [tip: number, most: number, end: number]
  /** Over which share of its life a trail goes out, all of it at once. If it
   * drew in instead, it would end as a ball with a tail, and swim. */
  fades: readonly [number, number]
  /** And over which the glints come that are left of it, once it is gone. */
  glints: readonly [number, number]
  /** How far the arms of the largest glint reach. */
  arm: number
  /** Loose gold left hanging in the trails, for each spark. */
  dust: number
  /** Its lines last long enough to bend and hang. */
  hangs: boolean
}

const FLIGHTS = {
  /** Opens fast and round, and goes out as glitter when it begins to fall. */
  flower: {
    air: 2.5,
    fall: 0.15,
    life: 2.2,
    trail: 0.6,
    steps: 9,
    pales: 1.35,
    tapers: [0.3, 1.7, 0.25],
    fades: [0.16, 0.36],
    glints: [0.34, 0.46],
    arm: 0.0165,
    dust: 0,
    hangs: false,
  },
  /** Long gold trails that bend, hang there and go out. */
  willow: {
    air: 1.75,
    fall: 0.67,
    life: 3.4,
    trail: 1.35,
    steps: 10,
    pales: 0.55,
    tapers: [1, 1, 0.4],
    fades: [0.36, 0.66],
    glints: [0.61, 0.75],
    arm: 0.007,
    dust: 4,
    hangs: true,
  },
  /** The voiceprint letting go of its stars. */
  voice: {
    air: 2.3,
    fall: 0.09,
    life: 1.7,
    trail: 0.42,
    steps: 7,
    pales: 1.3,
    tapers: [0.3, 1.5, 0.3],
    fades: [0.15, 0.31],
    glints: [0.29, 0.42],
    arm: 0.0165,
    dust: 0,
    hangs: false,
  },
} as const satisfies Record<string, Flight>

export type ShellKind = keyof typeof FLIGHTS

/** Sparks of one colour. */
interface Group {
  from: number
  count: number
  color: Rgb
  /** What the colour turns into halfway. */
  later: Rgb
  /** Against the rest: how long they burn, how thick and how bright. */
  life: number
  width: number
  bright: number
  /** How long after the shell opened they set off, in seconds. */
  late: number
  /** Until when their glints burn, against the rest: `life`, if those come
   * right after their lines, and 0 for none. */
  glints: number
}

export interface Shell {
  kind: ShellKind
  x: number
  y: number
  /** How far its sparks get. */
  size: number
  /** Four numbers a spark: where it starts, seen from the shell's middle, and
   * where the air would stop it, in shares of `size`. */
  sparks: Float32Array
  groups: Group[]
  /** Its dice, for what flickers when. */
  seed: number
}

/** Dice that fall the same way for the same seed. */
export function createDice(seed: number): () => number {
  let state = Math.floor(seed * 2147483646) + 1
  return () => {
    state = (state * 48271) % 2147483647
    return state / 2147483647
  }
}

/** The share of its way a spark has come after `age` seconds. */
export function openAt(kind: ShellKind, age: number): number {
  return 1 - Math.exp(-FLIGHTS[kind].air * Math.max(0, age))
}

/** And after how many seconds it has come that share. */
export function cameTo(kind: ShellKind, share: number): number {
  return -Math.log(1 - share) / FLIGHTS[kind].air
}

/** How far a spark of a shell has fallen by then. */
export function fallenAt(
  { kind, size }: Pick<Shell, 'kind' | 'size'>,
  age: number,
): number {
  const { air, fall, hangs } = FLIGHTS[kind]
  const time = Math.max(0, age)
  const pull = hangs ? fall * size : fall
  return (pull / air) * (time - (1 - Math.exp(-air * time)) / air)
}

/** How strong the lines of a shell's sparks are, a share of their life in. */
export function lineLight(kind: ShellKind, share: number): number {
  const [from, to] = FLIGHTS[kind].fades
  return 1 - ease(from, to, share)
}

/** And how strong the glints that a line leaves. The two never burn together:
 * a line with a light at its end is not a firework any more. */
export function glintLight(kind: ShellKind, share: number): number {
  const [from, to] = FLIGHTS[kind].glints
  return ease(from, to, share) * (1 - ease(0.7, 1, share))
}

export function lifeOf(shell: Shell): number {
  return (
    FLIGHTS[shell.kind].life +
    shell.groups.reduce((last, { late }) => Math.max(last, late), 0)
  )
}

interface Ball {
  count: number
  color: Rgb
  later?: Rgb
  /** How far out it reaches, 1 for all the way. */
  reach?: number
  life?: number
  width?: number
  bright?: number
}

/** How long a spark burns in the middle of a shell that hangs, against the
 * others: it goes out before it falls. Most of those there fly towards you, and
 * would pile up to a white streak. What goes straight up burns a little longer,
 * but not until it comes down the same way, as a short hook. Only the few that
 * go all the way down stay: without them there would be a gap. */
const MIDDLE_LIFE = 0.5
const UP_LIFE = 0.68
/** All the way up or down, seen from the front. */
const ALL_THE_WAY = 0.7

/** Where the air stops a spark, in shares of its shell's size, and how far that
 * is from the middle. */
type Way = readonly [across: number, down: number, far: number]

/** Any way out of the middle of a ball, seen from the front. */
function wayOut(reach: number, dice: () => number): Way {
  const up = 2 * dice() - 1
  const round = Math.sqrt(1 - up * up)
  const turn = 2 * Math.PI * dice()
  // No two charges are packed alike.
  const far = reach * (0.86 + 0.17 * dice())
  const across = round * Math.cos(turn) * far
  const down = up * far
  return [across, down, Math.sqrt(across * across + down * down)]
}

/** Two lines closer than this, as the sine between them, are drawn as one, with
 * bright knots where their pieces lie over each other. */
const APART = 0.018
const TRIES = 6

/** So many ways out, hardly ever two right beside each other. */
function waysOut(count: number, reach: number, dice: () => number): Way[] {
  const ways: Way[] = []
  const isFree = ([x, y, far]: Way): boolean =>
    ways.every(
      ([toX, toY, other]) =>
        Math.abs(x * toY - y * toX) > APART * far * other ||
        // On the other side of the middle, or much further out.
        x * toX + y * toY < 0 ||
        Math.abs(far - other) > 0.3 * reach,
    )
  while (ways.length < count) {
    let way = wayOut(reach, dice)
    for (let n = 1; n < TRIES && !isFree(way); n += 1) way = wayOut(reach, dice)
    ways.push(way)
  }
  return ways
}

/** A ball with a shorter life than this is out before the shell glints. */
const EARLY = 0.8

/** Whether a spark goes straight up or down: it hardly gets to the side. The
 * further it flies, the less that matters. */
const isSteep = ([across, , far]: Way): boolean =>
  Math.abs(across) < 0.3 * (1.35 - far)

/** A shell that opens into balls of sparks, one inside the other. */
export function ballShell(
  kind: ShellKind,
  at: { x: number; y: number; size: number },
  balls: readonly Ball[],
  seed: number,
): Shell {
  const dice = createDice(seed)
  const sparks: number[] = []
  const groups: Group[] = []
  const add = (
    ways: readonly Way[],
    group: Omit<Group, 'from' | 'count' | 'late'>,
  ): void => {
    if (ways.length === 0) return
    const from = sparks.length / 4
    groups.push({ ...group, from, count: ways.length, late: 0 })
    for (const [across, down] of ways) sparks.push(0, 0, across, down)
  }
  for (const ball of balls) {
    const { count, color, reach = 1, life = 1, width = 1, bright = 1 } = ball
    const ways = waysOut(count, reach, dice)
    const steep = FLIGHTS[kind].hangs ? ways.filter(isSteep) : []
    const wide = ways.filter((way) => steep.indexOf(way) < 0)
    // The half of the ball that comes towards you burns brighter.
    const near = Math.ceil(wide.length * 0.55)
    const shared = { color, later: ball.later ?? color, width }
    add(wide.slice(0, near), { ...shared, life, glints: life, bright })
    add(wide.slice(near), {
      ...shared,
      life: life * 0.86,
      glints: life * 0.86,
      bright: bright * 0.5,
    })
    // The glints of these come with all the others. Before that they would drop
    // through the middle, one below the other, and without them it is empty. A
    // ball that goes out early leaves none: its own would come while the others
    // are still lines.
    const plain = { ...shared, bright, glints: life < EARLY ? 0 : life }
    const up = steep.filter(([, down]) => down < -ALL_THE_WAY)
    const down = steep.filter((way) => way[1] > ALL_THE_WAY)
    const middle = steep.filter((way) => Math.abs(way[1]) <= ALL_THE_WAY)
    add(up, { ...plain, life: life * UP_LIFE })
    add(down, { ...plain, life })
    add(middle, { ...plain, life: life * MIDDLE_LIFE })
  }
  return { ...at, kind, sparks: new Float32Array(sparks), groups, seed }
}

/** When the stars of a voiceprint let go, in seconds after the first. */
const LEAVES = [0, 0.05, 0.11, 0.18, 0.27]

/** The light of a star that lets go, and what it turns into. */
export interface StarLight {
  color: Rgb
  later: Rgb
  bright: number
}
interface Star {
  x: number
  y: number
  light: StarLight
}

/** A circle in so many parts, and the least number of stars for each. */
const PARTS = 24
const LEAST_STARS = 7

/** Stars all the way round. Where the voice took a breath there are none to let
 * go, and the burst would have a hole there: a few more leave from beside the
 * nearest ones, and in their light. */
function allRound(stars: readonly Star[], dice: () => number): Star[] {
  if (stars.length === 0) return []
  const round = 2 * Math.PI
  const turns = stars.map(({ x, y }) => (Math.atan2(y, x) + round) % round)
  const nearestTo = (turn: number): Star => {
    let closest = 0
    let least = round
    turns.forEach((other, n) => {
      const apart = Math.abs(other - turn)
      const gap = Math.min(apart, round - apart)
      if (gap >= least) return
      closest = n
      least = gap
    })
    return stars[closest]
  }
  const more: Star[] = []
  for (let part = 0; part < PARTS; part += 1) {
    const here = turns.filter(
      (turn) => Math.floor((turn * PARTS) / round) === part,
    )
    for (let n = here.length; n < LEAST_STARS; n += 1) {
      const turn = ((part + dice()) * round) / PARTS
      const { x, y, light } = nearestTo(turn)
      const out = Math.sqrt(x * x + y * y)
      more.push({ x: Math.cos(turn) * out, y: Math.sin(turn) * out, light })
    }
  }
  return stars.concat(more)
}

/** A shell whose sparks set off from places of their own, straight outwards:
 * the stars of a voiceprint. */
export function scatterShell(
  at: { x: number; y: number; size: number },
  voice: readonly Star[],
  seed: number,
): Shell {
  const dice = createDice(seed)
  // In no order, neither round the circle nor in time: a phone and a slow TV
  // take the first so many of each group.
  const stars = allRound(voice, dice)
    .map((star) => ({ star, place: dice() }))
    .sort((a, b) => a.place - b.place)
    .map(({ star }) => star)
  const leaves = stars.map(() => Math.floor(dice() * LEAVES.length))
  const lights = stars
    .map(({ light }) => light)
    .filter((light, n, all) => all.indexOf(light) === n)
  const sparks: number[] = []
  const groups: Group[] = []
  for (const mine of lights)
    LEAVES.forEach((late, turn) => {
      const from = sparks.length / 4
      stars.forEach(({ x, y, light }, n) => {
        if (light !== mine || leaves[n] !== turn) return
        const away = Math.sqrt(x * x + y * y) || 1
        const far = 0.3 + 0.95 * Math.pow(dice(), 0.8)
        sparks.push(x, y, (x / away) * far, (y / away) * far)
      })
      const { color, later, bright } = mine
      const count = sparks.length / 4 - from
      const rest = { life: 1, width: 1, late, glints: 1 }
      groups.push({ ...rest, from, count, color, later, bright })
    })
  return {
    ...at,
    kind: 'voice',
    sparks: new Float32Array(sparks),
    groups,
    seed,
  }
}

// ── Painting ─────────────────────────────────────────────────

export interface Sky {
  ctx: CanvasRenderingContext2D
  /** Pixels to one height of the sky. */
  scale: number
  /** 1 for all of it, less on a TV that can't keep up. */
  detail: number
  /** How thick a spark is drawn: 1 on a TV, more on a small sky. */
  grain: number
  /** How finely. */
  brush: Brush
}

/** How the line of a spark is made up. */
interface Brush {
  /** How many pieces it has, and how wide it is, against a TV's. */
  pieces: number
  width: number
  /** How far the arms of its glints reach, against a TV's: a phone shows each
   * of them, and large crosses in a heap are a sparkle emoji. */
  arms: number
  /** The glow round it, layer on layer: how much wider, and how strong. */
  glows: readonly (readonly [wider: number, strong: number])[]
}
export const BRUSH: Brush = {
  pieces: 1,
  width: 1,
  arms: 1,
  glows: [
    [8, 0.05],
    [3.4, 0.16],
  ],
}
/** For a phone, held so close that every piece and every layer would show. */
export const FINE_BRUSH: Brush = {
  pieces: 2.8,
  width: 0.68,
  arms: 0.56,
  glows: [
    [13, 0.018],
    [9, 0.03],
    [6, 0.045],
    [3.8, 0.07],
    [2.2, 0.11],
  ],
}

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
]
const paint = (color: Rgb, alpha: number): string =>
  `rgba(${Math.round(color[0])},${Math.round(color[1])},${Math.round(color[2])},${alpha.toFixed(3)})`
const clamp = (value: number): number => Math.min(1, Math.max(0, value))
/** 0 before `from`, 1 after `to`, and no corner on the way. */
export function ease(from: number, to: number, value: number): number {
  const t = clamp((value - from) / (to - from))
  return t * t * (3 - 2 * t)
}

/** White hot for a moment, then its own colour, and at last what that turns
 * into. */
function burn(group: Group, share: number, isGold: boolean): Rgb {
  if (share < 0.045)
    return mix(LIGHT.white, group.color, ease(0.01, 0.045, share))
  const turned = mix(group.color, group.later, ease(0.32, 0.6, share))
  return isGold ? mix(turned, EMBER, ease(0.55, 1, share)) : turned
}

/** Dice without a state, for what changes from moment to moment. */
function chance(n: number, seed: number): number {
  const s = Math.sin(n * 12.9898 + seed * 78.233) * 43758.5453
  return s - Math.floor(s)
}

/** Times a second a flickering spark changes its mind. */
const FLICKER = 20
/** A spark's own width. */
const SPARK = 0.0017
/** How bright the very tip of its line is, against the brightest part. */
const TIP = 0.5

const sprites: Record<string, HTMLCanvasElement> = {}
/** A soft light in one colour, drawn once. */
export function softLight(color: Rgb): HTMLCanvasElement {
  const key = color.join()
  if (sprites[key] !== undefined) return sprites[key]
  const side = 128
  const canvas = document.createElement('canvas')
  canvas.width = side
  canvas.height = side
  const ctx = canvas.getContext('2d')
  if (ctx !== null) {
    const half = side / 2
    const light = ctx.createRadialGradient(half, half, 0, half, half, half)
    // Falls off as light does, and ends in nothing.
    for (let n = 0; n <= 12; n += 1) {
      const out = n / 12
      const left = Math.pow(1 - out, 2) / (1 + 14 * out * out)
      light.addColorStop(out, paint(color, left))
    }
    ctx.fillStyle = light
    ctx.fillRect(0, 0, side, side)
  }
  sprites[key] = canvas
  return canvas
}

/** Draws a soft light, `radius` heights wide to each side. */
export function paintLight(
  sky: Sky,
  at: { x: number; y: number; radius: number },
  color: Rgb,
  alpha: number,
): void {
  if (alpha <= 0.004) return
  const { ctx, scale } = sky
  const side = at.radius * 2 * scale
  ctx.globalAlpha = Math.min(1, alpha)
  ctx.drawImage(
    softLight(color),
    (at.x - at.radius) * scale,
    (at.y - at.radius) * scale,
    side,
    side,
  )
  ctx.globalAlpha = 1
}

export function paintShell(sky: Sky, shell: Shell, age: number): void {
  const flight: Flight = FLIGHTS[shell.kind]
  if (age < 0 || age > lifeOf(shell)) return
  if (shell.kind !== 'voice') {
    const { x, y, size } = shell
    const heart = 0.6 * Math.exp(-age * 9)
    paintLight(sky, { x, y, radius: size * 0.45 }, LIGHT.white, heart)
  }
  for (const group of shell.groups) {
    const burnt = age - group.late
    if (burnt <= 0) continue
    paintGlitter(sky, shell, group, burnt)
    if (burnt >= flight.life * group.life) continue
    paintTrails(sky, shell, group, burnt)
    if (flight.dust > 0 && sky.detail > 0.5) paintDust(sky, shell, group, burnt)
  }
}

/** One piece of a trail: when the spark was at its two ends, how far along the
 * trail it is, and how bright. */
interface Piece {
  newer: number
  older: number
  along: number
  light: number
}

/** The middle of a shell stays lit only as long as this. All trails meet there:
 * when they left it, that light would go out from one frame to the next. */
const HEART_FADES = [0.2, 0.62] as const
/** What counts as its middle, in shares of its size. */
const HEART = [0.06, 0.42] as const

/** How far behind the tip a trail is at its widest. */
const WIDEST = 0.12

/** How wide a trail is, so far along it, against a spark. */
function widthAt([tip, most, end]: Flight['tapers'], along: number): number {
  return along < WIDEST
    ? tip + (most - tip) * ease(0, WIDEST, along)
    : most + ((end - most) * (along - WIDEST)) / (1 - WIDEST)
}

/** The trail of a spark in so many pieces, the shortest at the tip. That is
 * dimmer than what comes after, and all of it pales towards the end. */
function piecesOf(kind: ShellKind, age: number, steps: number): Piece[] {
  const { trail, pales } = FLIGHTS[kind]
  const [tip, end] = [openAt(kind, age), openAt(kind, age - trail)]
  const dark = ease(HEART_FADES[0], HEART_FADES[1], age)
  return Array.from({ length: steps }, (_, n) => {
    const [from, to] = [n, n + 1].map(
      (at) => tip + (end - tip) * Math.pow(at / steps, 1.5),
    )
    const middle = (from + to) / 2
    const along = Math.pow(clamp((age - cameTo(kind, middle)) / trail), 1 / 1.2)
    const heart = 1 - dark * (1 - ease(HEART[0], HEART[1], middle))
    const light =
      Math.pow(1 - along, pales) * (TIP + (1 - TIP) * ease(0, 0.24, along))
    return {
      newer: cameTo(kind, from),
      older: cameTo(kind, to),
      along,
      light: light * heart,
    }
  })
}

/** How far along a trail its glow goes. */
const GLOWS_TO = 0.42
/** That is soft, so it does with fewer pieces: one for so many of the trail's.
 */
const GLOW_JOINS = 3

/** The pieces of a trail's glow. */
function glowsOf(pieces: readonly Piece[]): Piece[] {
  const lit = pieces.filter(({ along }) => along < GLOWS_TO)
  return lit
    .filter((_, n) => n % GLOW_JOINS === 0)
    .map(({ newer }, n) => {
      const joined = lit.slice(n * GLOW_JOINS, (n + 1) * GLOW_JOINS)
      const mean = (what: 'along' | 'light'): number =>
        joined.reduce((sum, piece) => sum + piece[what], 0) / joined.length
      const { older } = joined[joined.length - 1]
      return { newer, older, along: mean('along'), light: mean('light') }
    })
}

/** The sparks and what they draw behind them. All of a group's are in one path
 * for each piece of the trail. */
function paintTrails(sky: Sky, shell: Shell, group: Group, age: number): void {
  const { ctx, scale, detail, grain, brush } = sky
  const { kind } = shell
  const flight: Flight = FLIGHTS[kind]
  const share = age / (flight.life * group.life)
  // The glow at the head of a line goes out before the line does.
  const fading = lineLight(kind, share)
  const strength = group.bright * fading
  if (strength <= 0) return
  const color = burn(group, share, kind === 'willow')
  const core = mix(color, LIGHT.white, 0.4 * (1 - share))
  // The far half of a ball is dim: a shorter sum does for it.
  const isNear = group.bright > 0.6
  const steps = Math.max(
    3,
    Math.round(flight.steps * brush.pieces * detail * (isNear ? 1 : 0.6)),
  )
  // Cut ends: a round one is a head, and round joints are knots in the line.
  ctx.lineCap = 'butt'
  const thick = SPARK * grain * brush.width * scale * group.width
  const pieces = piecesOf(kind, age, steps)
  const glows = isNear && detail > 0.5 ? glowsOf(pieces) : []
  for (const piece of glows) {
    trace(sky, shell, group, piece)
    for (const [wider, strong] of brush.glows) {
      ctx.lineWidth = thick * (1 - 0.6 * piece.along) * wider
      ctx.strokeStyle = paint(color, piece.light * strength * strong * fading)
      ctx.stroke()
    }
  }
  for (const piece of pieces) {
    const left = piece.light * strength
    if (left < 0.004) continue
    trace(sky, shell, group, piece)
    // A line thinner than a pixel is a paler one.
    const width = thick * widthAt(flight.tapers, piece.along)
    ctx.lineWidth = Math.max(0.8, width)
    ctx.strokeStyle = paint(core, left * Math.min(1, 0.4 + 0.75 * width))
    ctx.stroke()
  }
}

/** One piece of every trail in a group as a path. Those of gold hang long
 * enough to bend in it, and all by the same sum: only which way a spark flies
 * is its own. */
function trace(
  { ctx, scale, detail }: Sky,
  shell: Shell,
  group: Group,
  { newer, older }: Piece,
): void {
  const { kind, sparks, size, x, y } = shell
  const bends = FLIGHTS[kind].hangs
  const middle = (newer + older) / 2
  const [to, from, half] = [newer, older, middle].map(
    (at) => openAt(kind, at) * size,
  )
  const [toDown, fromDown, halfDown] = [newer, older, middle].map((at) =>
    fallenAt(shell, at),
  )
  const bend = 2 * half - (to + from) / 2
  const bendDown = 2 * halfDown - (toDown + fromDown) / 2
  const last = group.from + Math.ceil(group.count * detail)
  ctx.beginPath()
  for (let spark = group.from; spark < last; spark += 1) {
    const at = spark * 4
    const startX = x + sparks[at] * size
    const startY = y + sparks[at + 1] * size
    const alongX = sparks[at + 2]
    const alongY = sparks[at + 3]
    const toX = (startX + alongX * to) * scale
    const toY = (startY + alongY * to + toDown) * scale
    ctx.moveTo(
      (startX + alongX * from) * scale,
      (startY + alongY * from + fromDown) * scale,
    )
    if (bends)
      ctx.quadraticCurveTo(
        (startX + alongX * bend) * scale,
        (startY + alongY * bend + bendDown) * scale,
        toX,
        toY,
      )
    else ctx.lineTo(toX, toY)
  }
}

/** A glint: how long its four arms are against a spark's width, how thick and
 * how strong. Drawn over each other they taper as a star's do. */
const GLINT = [
  { arm: 1, thick: 0.5, light: 0.3 },
  { arm: 0.5, thick: 0.8, light: 0.5 },
  { arm: 0.16, thick: 1.5, light: 0.95 },
] as const

/** What a trail leaves when it is gone: glints, now here and now there. */
function paintGlitter(sky: Sky, shell: Shell, group: Group, age: number): void {
  const { ctx, scale, detail, grain, brush } = sky
  const { kind, sparks, size, x, y, seed } = shell
  const flight: Flight = FLIGHTS[kind]
  const longest = flight.arm * brush.arms
  if (group.glints === 0) return
  const share = age / (flight.life * group.glints)
  const strength = group.bright * glintLight(kind, share)
  if (strength <= 0.02) return
  const open = openAt(kind, age) * size
  const down = fallenAt(shell, age)
  const moment = Math.floor(age * FLICKER)
  const last = group.from + Math.ceil(group.count * detail)
  /** The glints of this moment: where, and how far their arms reach. */
  const glints: number[] = []
  for (let spark = group.from; spark < last; spark += 1) {
    const roll = chance(spark + moment * 131, seed)
    if (roll > 0.42) continue
    const at = spark * 4
    // Few large ones among many small.
    const arm = 0.003 + (longest - 0.003) * Math.pow(roll / 0.42, 5)
    glints.push(
      (x + sparks[at] * size + sparks[at + 2] * open) * scale,
      (y + sparks[at + 1] * size + sparks[at + 3] * open + down) * scale,
      arm * grain * scale,
    )
  }
  const color = mix(burn(group, share, false), LIGHT.white, 0.4)
  ctx.lineCap = 'round'
  for (const { arm, thick, light } of GLINT) {
    ctx.beginPath()
    for (let n = 0; n < glints.length; n += 3) {
      const reach = glints[n + 2] * arm
      ctx.moveTo(glints[n] - reach, glints[n + 1])
      ctx.lineTo(glints[n] + reach, glints[n + 1])
      ctx.moveTo(glints[n], glints[n + 1] - reach)
      ctx.lineTo(glints[n], glints[n + 1] + reach)
    }
    ctx.lineWidth = Math.max(0.6, SPARK * grain * scale * thick)
    ctx.strokeStyle = paint(color, light * strength)
    ctx.stroke()
  }
}

/** Loose sparks that hang where a trail has passed, and glint. */
function paintDust(sky: Sky, shell: Shell, group: Group, age: number): void {
  const { ctx, scale, grain } = sky
  const flight: Flight = FLIGHTS[shell.kind]
  const share = age / (flight.life * group.life)
  const strength =
    group.bright * ease(0.1, 0.3, share) * (1 - ease(0.84, 1, share))
  if (strength <= 0) return
  const moment = Math.floor(age * 12)
  ctx.beginPath()
  for (let spark = group.from; spark < group.from + group.count; spark += 1)
    for (let n = 0; n < flight.dust; n += 1) {
      const roll = chance(spark * 7 + n * 3 + moment * 57, shell.seed)
      if (roll > 0.4) continue
      const back = age - 0.1 - 1.9 * chance(spark + n * 911, shell.seed + 0.5)
      if (back < 0.1) continue
      const at = spark * 4
      const open = openAt(shell.kind, back) * shell.size
      const down = fallenAt(shell, back) + 0.03 * (age - back)
      const side = SPARK * grain * scale * (0.5 + roll * 1.7)
      ctx.rect(
        (shell.x + shell.sparks[at + 2] * open + (roll - 0.2) * 0.02) * scale,
        (shell.y + shell.sparks[at + 3] * open + down) * scale,
        side,
        side,
      )
    }
  ctx.fillStyle = paint(LIGHT.cream, 0.85 * strength)
  ctx.fill()
}

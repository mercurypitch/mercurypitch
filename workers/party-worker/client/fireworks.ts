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
  fall: number
  life: number
  /** How long a trail each draws, and in how many strokes. */
  trail: number
  steps: number
  /** Over which share of its life the trail draws in, until only a glint is
   * left. */
  drawsIn: readonly [number, number]
  /** How fast the trail pales towards its end. */
  pales: number
  /** Loose gold left hanging in the trails, for each spark. */
  dust: number
}

const FLIGHTS = {
  /** Opens fast and round, and goes out as glitter before it falls. */
  flower: {
    air: 2.5,
    fall: 0.085,
    life: 2.2,
    trail: 0.42,
    steps: 7,
    drawsIn: [0.2, 0.44],
    pales: 1.5,
    dust: 0,
  },
  /** Long gold trails that bend and rain down. */
  willow: {
    air: 1.75,
    fall: 0.15,
    life: 3.4,
    trail: 1.35,
    steps: 9,
    drawsIn: [0.72, 1],
    pales: 0.8,
    dust: 4,
  },
  /** The voiceprint letting go of its stars. */
  voice: {
    air: 2.3,
    fall: 0.05,
    life: 1.7,
    trail: 0.4,
    steps: 7,
    drawsIn: [0.2, 0.46],
    pales: 1.4,
    dust: 0,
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

/** How far it has fallen by then. */
export function fallenAt(kind: ShellKind, age: number): number {
  const { air, fall } = FLIGHTS[kind]
  const time = Math.max(0, age)
  return (fall / air) * (time - (1 - Math.exp(-air * time)) / air)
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

/** A shell that opens into balls of sparks, one inside the other. */
export function ballShell(
  kind: ShellKind,
  at: { x: number; y: number; size: number },
  balls: readonly Ball[],
  seed: number,
): Shell {
  const dice = createDice(seed)
  const total = balls.reduce((sum, ball) => sum + ball.count, 0)
  const sparks = new Float32Array(total * 4)
  const groups: Group[] = []
  let from = 0
  for (const ball of balls) {
    const { count, color, reach = 1 } = ball
    // The half of the ball that comes towards you burns brighter.
    const near = Math.ceil(count * 0.55)
    for (let n = 0; n < count; n += 1) {
      const up = 2 * dice() - 1
      const round = Math.sqrt(1 - up * up)
      const turn = 2 * Math.PI * dice()
      // No two charges are packed alike.
      const far = reach * (0.86 + 0.17 * dice())
      const spark = (from + n) * 4
      sparks[spark + 2] = round * Math.cos(turn) * far
      sparks[spark + 3] = up * far
    }
    const { later = color, life = 1, width = 1, bright = 1 } = ball
    const shared = { color, later, width, late: 0 }
    groups.push(
      { ...shared, from, count: near, life, bright },
      {
        ...shared,
        from: from + near,
        count: count - near,
        life: life * 0.86,
        bright: bright * 0.5,
      },
    )
    from += count
  }
  return { ...at, kind, sparks, groups, seed }
}

/** When the stars of a voiceprint let go, in seconds after the first. */
const LEAVES = [0, 0.05, 0.11, 0.18, 0.27]

/** The light of a star that lets go, and what it turns into. */
export interface StarLight {
  color: Rgb
  later: Rgb
  bright: number
}

/** A shell whose sparks set off from places of their own, straight outwards:
 * the stars of a voiceprint. */
export function scatterShell(
  at: { x: number; y: number; size: number },
  stars: readonly { x: number; y: number; light: StarLight }[],
  seed: number,
): Shell {
  const dice = createDice(seed)
  const sparks = new Float32Array(stars.length * 4)
  const groups: Group[] = []
  let from = 0
  // They let go by and by, in no order.
  const leaves = stars.map(() => Math.floor(dice() * LEAVES.length))
  const lights = stars
    .map(({ light }) => light)
    .filter((light, n, all) => all.indexOf(light) === n)
  for (const light of lights)
    LEAVES.forEach((late, turn) => {
      const mine = stars.filter(
        (star, n) => star.light === light && leaves[n] === turn,
      )
      mine.forEach((star, n) => {
        const away = Math.sqrt(star.x * star.x + star.y * star.y) || 1
        const far = 0.3 + 0.95 * Math.pow(dice(), 0.8)
        sparks.set(
          [star.x, star.y, (star.x / away) * far, (star.y / away) * far],
          (from + n) * 4,
        )
      })
      const { color, later, bright } = light
      const count = mine.length
      groups.push({
        from,
        count,
        color,
        later,
        life: 1,
        width: 1,
        bright,
        late,
      })
      from += count
    })
  return { ...at, kind: 'voice', sparks, groups, seed }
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

/** White hot at first, then its own colour, and at last what that turns into. */
function burn(group: Group, share: number, isGold: boolean): Rgb {
  if (share < 0.14)
    return mix(LIGHT.white, group.color, ease(0.02, 0.14, share))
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
/** The glow round a spark: how much wider, and how strong. */
const GLOWS = [
  [8, 0.05],
  [3.4, 0.16],
] as const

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
    const heart = 0.95 * Math.exp(-age * 9)
    paintLight(sky, { x, y, radius: size * 0.45 }, LIGHT.white, heart)
  }
  for (const group of shell.groups) {
    const burnt = age - group.late
    const share = burnt / (flight.life * group.life)
    if (share <= 0 || share >= 1) continue
    paintTrails(sky, shell, group, burnt)
    if (flight.dust > 0 && sky.detail > 0.5) paintDust(sky, shell, group, burnt)
    if (share > flight.drawsIn[0] && shell.kind !== 'willow')
      paintGlitter(sky, shell, group, burnt)
  }
}

/** The sparks and what they draw behind them. All of a group's are in one path
 * for each piece of the trail. */
function paintTrails(sky: Sky, shell: Shell, group: Group, age: number): void {
  const { ctx, scale, detail, grain } = sky
  const { kind, sparks, size, x, y } = shell
  const flight: Flight = FLIGHTS[kind]
  const isGold = kind === 'willow'
  const share = age / (flight.life * group.life)
  const [from, to] = flight.drawsIn
  const drawnIn = ease(from, to, share)
  const strength =
    group.bright *
    (isGold ? 1 - ease(0.5, 1, share) : 1 - ease(from + 0.06, to, share))
  if (strength <= 0) return
  const color = burn(group, share, isGold)
  const last = group.from + Math.ceil(group.count * detail)
  // The far half of a ball is dim: a shorter sum does for it.
  const isNear = group.bright > 0.6
  const steps = Math.max(
    3,
    Math.round(flight.steps * detail * (isNear ? 1 : 0.6)),
  )
  const trail = flight.trail * (1 - 0.8 * drawnIn)
  const back = (n: number): number =>
    age - trail * Math.pow(Math.min(1, n / steps), 1.2)

  /** One piece of every trail. Gold ones bend in it, and all by the same sum:
   * only which way a spark flies is its own. */
  const trace = (n: number): boolean => {
    const [newest, oldest] = [back(n), back(n + 1)]
    const middle = (newest + oldest) / 2
    const newer = openAt(kind, newest) * size
    const older = openAt(kind, oldest) * size
    if (newer === older) return false
    const newerDown = fallenAt(kind, newest)
    const olderDown = fallenAt(kind, oldest)
    const bend = 2 * openAt(kind, middle) * size - (newer + older) / 2
    const bendDown = 2 * fallenAt(kind, middle) - (newerDown + olderDown) / 2
    ctx.beginPath()
    for (let spark = group.from; spark < last; spark += 1) {
      const at = spark * 4
      const startX = x + sparks[at] * size
      const startY = y + sparks[at + 1] * size
      const alongX = sparks[at + 2]
      const alongY = sparks[at + 3]
      const toX = (startX + alongX * newer) * scale
      const toY = (startY + alongY * newer + newerDown) * scale
      ctx.moveTo(
        (startX + alongX * older) * scale,
        (startY + alongY * older + olderDown) * scale,
      )
      if (isGold)
        ctx.quadraticCurveTo(
          (startX + alongX * bend) * scale,
          (startY + alongY * bend + bendDown) * scale,
          toX,
          toY,
        )
      else ctx.lineTo(toX, toY)
    }
    return true
  }

  for (let n = 0; n < steps && trace(n); n += 1) {
    const left = Math.pow(1 - n / steps, flight.pales) * strength
    const width = SPARK * grain * scale * group.width * (1 - (0.6 * n) / steps)
    if (isNear && n < (isGold ? 4 : 3) && detail > 0.5) {
      ctx.lineCap = 'round'
      for (const [wider, dim] of GLOWS) {
        ctx.lineWidth = width * wider
        // On a trail that has drawn in it would pile up to a head.
        ctx.strokeStyle = paint(color, left * dim * (1 - drawnIn))
        ctx.stroke()
      }
    }
    ctx.lineCap = 'butt'
    ctx.lineWidth = Math.max(0.8, width)
    ctx.strokeStyle = paint(mix(color, LIGHT.white, 0.4 * (1 - share)), left)
    ctx.stroke()
  }
}

/** A glint: how long its four arms are against a spark's width, how thick and
 * how strong. Drawn over each other they taper as a star's do. */
const GLINT = [
  { arm: 1, thick: 0.5, light: 0.3 },
  { arm: 0.5, thick: 0.8, light: 0.5 },
  { arm: 0.16, thick: 1.5, light: 0.95 },
] as const

/** What a trail leaves when it has drawn in: glints, now here and now there. */
function paintGlitter(sky: Sky, shell: Shell, group: Group, age: number): void {
  const { ctx, scale, detail, grain } = sky
  const { kind, sparks, size, x, y, seed } = shell
  const flight: Flight = FLIGHTS[kind]
  const share = age / (flight.life * group.life)
  const strength =
    group.bright *
    ease(flight.drawsIn[0], flight.drawsIn[1], share) *
    (1 - ease(0.7, 1, share))
  if (strength <= 0.02) return
  const open = openAt(kind, age) * size
  const down = fallenAt(kind, age)
  const moment = Math.floor(age * FLICKER)
  const last = group.from + Math.ceil(group.count * detail)
  /** The glints of this moment: where, and how far their arms reach. */
  const glints: number[] = []
  for (let spark = group.from; spark < last; spark += 1) {
    const roll = chance(spark + moment * 131, seed)
    if (roll > 0.42) continue
    const at = spark * 4
    // Few large ones among many small.
    const arm = 0.003 + 0.0135 * Math.pow(roll / 0.42, 5)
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
      const down = fallenAt(shell.kind, back) + 0.03 * (age - back)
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

/** How long a rocket climbs. */
export const CLIMB = 1.05

/** The rocket on its way to where the shell opens, `before` seconds from it. */
export function paintRocket(sky: Sky, shell: Shell, before: number): void {
  const { ctx, scale, grain } = sky
  const since = CLIMB - before
  if (since < 0 || before < -0.5) return
  const lean = (chance(3, shell.seed) - 0.5) * 0.16
  const where = (time: number): { x: number; y: number } => {
    const up = 1 - Math.pow(1 - clamp(time / CLIMB), 1.7)
    return {
      x: shell.x + lean * (1 - up),
      y: 1.04 + (shell.y - 1.04) * up,
    }
  }
  // What it loses on the way up, in three ages, each one stroke.
  for (let old = 0; old < 3; old += 1) {
    ctx.beginPath()
    for (let n = 0; n < 150; n += 1) {
      const left = ((n + chance(n + 400, shell.seed)) / 150) * CLIMB
      const age = since - left
      const lasts = 0.16 + 0.5 * Math.pow(chance(n, shell.seed), 2)
      if (age < 0 || age > lasts) continue
      if (Math.floor((age / lasts) * 3) !== old) continue
      const at = where(left)
      const aside = (chance(n + 200, shell.seed) - 0.5) * (0.004 + 0.075 * age)
      const y = at.y + 0.09 * age * age + 0.02 * age
      const long = grain * (0.002 + 0.005 * chance(n + 600, shell.seed))
      ctx.moveTo((at.x + aside) * scale, y * scale)
      ctx.lineTo((at.x + aside) * scale, (y + long) * scale)
    }
    ctx.lineWidth = Math.max(0.8, SPARK * grain * scale * (1.1 - 0.3 * old))
    ctx.strokeStyle = paint(
      old === 0 ? LIGHT.cream : old === 1 ? LIGHT.gold : EMBER,
      [0.9, 0.6, 0.4][old],
    )
    ctx.stroke()
  }
  if (before > 0) {
    const head = where(since)
    paintLight(sky, { ...head, radius: 0.03 * grain }, LIGHT.gold, 0.8)
    // Its own light, thinner and dimmer the longer ago it was there.
    ctx.lineCap = 'round'
    for (let n = 0; n < 4; n += 1) {
      const [to, from] = [
        where(since - n * 0.016),
        where(since - n * 0.016 - 0.02),
      ]
      ctx.beginPath()
      ctx.moveTo(from.x * scale, from.y * scale)
      ctx.lineTo(to.x * scale, to.y * scale)
      ctx.lineWidth = SPARK * grain * scale * (1.5 - 0.35 * n)
      ctx.strokeStyle = paint(
        n === 0 ? LIGHT.white : LIGHT.cream,
        0.9 - 0.22 * n,
      )
      ctx.stroke()
    }
  }
}

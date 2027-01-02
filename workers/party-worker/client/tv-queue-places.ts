// ============================================================
// Party TV queue places — who stands where on the flight of steps
// ============================================================
//
// Everybody in line has a glass, and stands on a step of one flight that ends
// at the stage. This module only says where: in the numbers of a screen 1920
// wide and 1080 high, for every state of the party. client/tv-queue.ts makes
// the page look like it, and scripts/draw-queue.mjs draws the steps.

import type { PublicGuest, PublicItem } from '../src/protocol'

/** What the queue has to show. */
export type Scene =
  /** Nothing: the scoreboard, the end, a picture over the whole screen. */
  | 'none'
  /** Nobody has sung yet, or nobody is in line. */
  | 'lobby'
  /** The next singer is called up, or their song is waited for. */
  | 'call'
  | 'song'
  | 'score'

export interface LineUp {
  scene: Scene
  /** On stage, or called to it. */
  now: PublicItem | null
  /** Those after them. */
  queue: readonly PublicItem[]
  /** At the party, and without a song in line. */
  guests: readonly PublicGuest[]
  /** Who sings next, beside the score once it has been shown. */
  aside: PublicItem | null
}

/** A line of words, measured from the middle of a glass. */
export interface Words {
  x: number
  y: number
  size: number
  /** The room there is for it. */
  most: number
  isCentred?: boolean
  alpha: number
  rows?: 1 | 2
  /** The share of its size a long one may shrink to before it is cut. */
  least?: number
  /** A long name in two lines: how large, where, and where the song goes. */
  two?: { size: number; y: number; songY: number }
}

/** The light round a glass. */
export interface Haze {
  wide: number
  high: number
  alpha: number
}

export interface Slot {
  /** The middle of the glass. */
  x: number
  y: number
  /** How wide it is. */
  d: number
  /** How large the number in it is. */
  digits: number
  haze: Haze | null
  /** How strong the light is that falls through it. */
  pool: number
  /** Their place in line, which the glass says. */
  place?: number
  name: Words | null
  song: Words | null
  /** Names are white, and only the first ones in their own colour. */
  isWhite: boolean
  /** How full it is. Without it: as full as those who wait have it. */
  level?: number
}

/** Who has the glass: a song in line, or a guest without one. */
export type Holder = { item: PublicItem } | { guest: PublicGuest }
export type Role = 'stage' | 'called' | 'score' | 'aside' | 'line' | 'guest'
export type Placed = Holder & { role: Role; slot: Slot }

/** A level as a share of the glass. Everybody who waits has as much. */
export const WAITS = 0.22
export const FULL = 0.96
export const EMPTY = -0.15
/** Nobody counts their notes: a video, or a song without vocals. */
export const PLENTY = 0.84

/** The glasses stand on one line, and so do all the words beside them. */
export const AXIS = 1424
export const WORDS = 1536
const RIGHT = 1824
const LOBBY_AXIS = 1068
const LOBBY_WORDS = 1208
/** No name gets smaller than on a list before it is cut. */
const LEAST_NAME = 24.5

type Step = readonly [y: number, d: number, name: number, song: number]
/** Every place is a little smaller than the one before it. */
const STEPS: readonly Step[] = [
  [340, 96, 47, 29],
  [451, 84, 41, 28.5],
  [553, 75, 37.5, 28],
  [646, 67, 35.5, 28],
  [734, 60, 34, 28],
]
/** One song more than that stands there too, so nobody reads "and 1 more". */
const CLOSER: readonly Step[] = [
  [340, 96, 47, 29],
  [443, 82, 40, 28.5],
  [537, 72, 36.5, 28],
  [625, 64, 34.5, 27.5],
  [709, 57, 33, 27.5],
  [790, 51, 32, 27.5],
]
const LOBBY: readonly Step[] = [
  [208, 200, 96, 42],
  [388, 104, 54, 33],
  [508, 90, 47, 31],
  [615, 79, 42.5, 30],
  [713, 70, 39.5, 29],
  [804, 62, 37, 28.5],
  [886, 55, 34, 28],
]
const LOBBY_SEEN = LOBBY.length - 1
/** From a step to the floor, when it is the last one. */
const LAST_STEP = 54

/** Who has a place of their own, when the rest are counted. */
const seenOf = (songs: number, most: number): number =>
  songs === most + 1 ? songs : Math.min(songs, most)

/** A name over its song: the middle of both is the glass's. */
function wordsBeside(
  [, , name, song]: Step,
  n: number,
  x: number,
  most: number,
): { name: Words; song: Words } {
  const high = -(0.21 * name + 0.97 * song) / 2
  return {
    name: {
      x,
      y: high,
      size: name,
      most,
      alpha: 1 - n * 0.03,
      least: LEAST_NAME / name,
    },
    song: {
      x,
      y: high + name * 0.56 + song * 0.62,
      size: song,
      most,
      alpha: 0.88 - n * 0.02,
      rows: 1,
    },
  }
}

function stand(step: Step, n: number, axis: number, words: number): Slot {
  const [y, d] = step
  return {
    x: axis,
    y,
    d,
    digits: d * 0.46,
    haze: null,
    pool: 1 - n * 0.05,
    place: n + 1,
    isWhite: n > 0,
    ...wordsBeside(step, n, words - axis, RIGHT - words),
  }
}

export const ON_STAGE: Slot = {
  x: AXIS,
  y: 156,
  d: 118,
  digits: 42,
  haze: { wide: 820, high: 560, alpha: 0.26 },
  pool: 1,
  isWhite: false,
  name: {
    x: WORDS - AXIS,
    y: -19,
    size: 62,
    most: RIGHT - WORDS,
    alpha: 1,
    least: 0.7,
    two: { size: 44, y: -8, songY: 58 },
  },
  song: {
    x: WORDS - AXIS,
    y: 32,
    size: 28,
    most: RIGHT - WORDS,
    alpha: 0.92,
    rows: 2,
  },
}

/** As high as the first in line: the next one's glass rolls there straight. */
export const CALLED: Slot = {
  x: 700,
  y: STEPS[0][0],
  d: 286,
  digits: 94,
  haze: { wide: 1800, high: 1700, alpha: 0.32 },
  pool: 1,
  isWhite: false,
  level: FULL,
  name: {
    x: 0,
    y: 346,
    size: 128,
    most: 1120,
    alpha: 1,
    isCentred: true,
    least: 0.6,
  },
  song: { x: 0, y: 450, size: 54, most: 1080, alpha: 0.96, isCentred: true },
}

/** Where the page shows the score: the glass becomes its orb. */
export const SCORED: Slot = {
  x: 960,
  y: 397.2,
  d: 403.2,
  digits: 124,
  haze: { wide: 1500, high: 1500, alpha: 0.3 },
  pool: 0,
  isWhite: false,
  name: null,
  song: null,
  level: EMPTY,
}

/** Beside the score, in the corner. */
export const ASIDE: Slot = {
  ...stand([128, 96, 46, 28], 0, AXIS, WORDS),
  place: undefined,
  haze: { wide: 620, high: 420, alpha: 0.16 },
  level: FULL,
}

/** The n-th of so many in line beside a song. */
export function besideSong(n: number, songs: number): Slot {
  const slot = stand(
    (songs === CLOSER.length ? CLOSER : STEPS)[n],
    n,
    AXIS,
    WORDS,
  )
  if (n > 0) return slot
  return {
    ...slot,
    haze: { wide: 560, high: 400, alpha: 0.13 },
    name: {
      ...(slot.name as Words),
      least: 0.74,
      two: { size: 34, y: -14, songY: 42 },
    },
  }
}

/** One or two songs stand beside the code's middle, and go up as more come. */
const lobbyDown = (songs: number): number => [0, 118, 60][songs] ?? 0

function inLobby(n: number, songs: number): Slot {
  const [y, d, name, song] = LOBBY[n]
  const slot = stand(
    [y + lobbyDown(songs), d, name, song],
    n,
    LOBBY_AXIS,
    LOBBY_WORDS,
  )
  const words = { ...(slot.name as Words), least: n === 0 ? 0.66 : 0.8 }
  if (n > 0) return { ...slot, name: words }
  const haze = { wide: 1400, high: 1060, alpha: 0.3 }
  return { ...slot, name: words, haze, level: 0.52 }
}

/** Where the flight meets the floor. */
const lobbyFoot = (songs: number): number => {
  const [y, d] = LOBBY[Math.max(1, seenOf(songs, LOBBY_SEEN)) - 1]
  return y + lobbyDown(songs) + d / 2 + LAST_STEP
}

// ── Friends without a song ───────────────────────────────────

/** The middle of their row, and the ground under it. */
const ROW_X = 1264
const ROW_Y = 520
/** How wide their glasses, how large their names, how far from one to the
 * next: for one of them, two, and so on. */
const ROWS: readonly (readonly [d: number, name: number, step: number])[] = [
  [232, 84, 0],
  [212, 72, 380],
  [190, 60, 318],
  [172, 52, 262],
  [150, 44, 222],
  [132, 38, 186],
  [120, 34, 160],
  [110, 32, 140],
]
/** More songs than this leave no room under them for those without one. */
const ROOM_FOR_GUESTS = 4

function inRow(n: number, of: number): Slot {
  const [d, size, step] = ROWS[of - 1]
  const y = ROW_Y - d / 2
  return {
    x: ROW_X + (n - (of - 1) / 2) * step,
    y,
    d,
    digits: d * 0.46,
    haze: null,
    pool: 0.9,
    isWhite: false,
    level: PLENTY,
    name: {
      x: 0,
      y: 626 - y,
      size,
      most: step === 0 ? 700 : step - 20,
      alpha: 1,
      isCentred: true,
    },
    song: null,
  }
}

const SMALL_NAME = 34

function atFoot(x: number, y: number): Slot {
  return {
    x,
    y,
    d: 48,
    digits: 22,
    haze: null,
    pool: 0.8,
    isWhite: true,
    level: PLENTY,
    name: { x: 46, y: 0, size: SMALL_NAME, most: 300, alpha: 0.98 },
    song: null,
  }
}

/** So many of them fit side by side, by how wide their names are. */
function guestsAtFoot(
  guests: readonly PublicGuest[],
  songs: number,
  wide: (name: string, size: number) => number,
): Placed[] {
  const y = lobbyFoot(songs) + 88
  const placed: Placed[] = []
  let x = LOBBY_AXIS - 30
  for (const guest of guests) {
    const name = Math.min(300, wide(guest.name, SMALL_NAME))
    if (x + 46 + name > RIGHT) break
    placed.push({ guest, role: 'guest', slot: atFoot(x, y) })
    x += 46 + name + 74
  }
  return placed
}

function guestsIn(
  { queue, guests }: LineUp,
  wide: (name: string, size: number) => number,
): Placed[] {
  if (queue.length > ROOM_FOR_GUESTS) return []
  if (queue.length > 0) return guestsAtFoot(guests, queue.length, wide)
  const shown = guests.slice(0, ROWS.length)
  return shown.map((guest, n) => ({
    guest,
    role: 'guest' as const,
    slot: inRow(n, shown.length),
  }))
}

// ── All of them ──────────────────────────────────────────────

const ROLES: Record<'call' | 'song' | 'score', [Role, Slot]> = {
  call: ['called', CALLED],
  song: ['stage', ON_STAGE],
  score: ['score', SCORED],
}

/** Everybody who has a place. `wide` measures a name. */
export function placesOf(
  line: LineUp,
  wide: (name: string, size: number) => number,
): Placed[] {
  const { scene, now, queue, aside } = line
  if (scene === 'none') return []
  const placed: Placed[] = []
  if (scene !== 'lobby' && now !== null) {
    const [role, slot] = ROLES[scene]
    placed.push({ item: now, role, slot })
  }
  if (scene === 'score') {
    if (aside !== null) placed.push({ item: aside, role: 'aside', slot: ASIDE })
    return placed
  }
  const isLobby = scene === 'lobby'
  const seen = seenOf(queue.length, isLobby ? LOBBY_SEEN : STEPS.length)
  queue.slice(0, seen).forEach((item, n) =>
    placed.push({
      item,
      role: 'line',
      slot: isLobby ? inLobby(n, queue.length) : besideSong(n, queue.length),
    }),
  )
  return isLobby ? placed.concat(guestsIn(line, wide)) : placed
}

// ── What they stand on, and the words between them ───────────

export interface Ground {
  /** The flight, and down to where it is seen. */
  flight: { name: 'song' | 'six' | 'start'; down: number; foot: number } | null
  /** The landing at its top: somebody is on it, or nobody is called away. */
  hasLanding: boolean
  /** A stage of its own, under these. */
  stage: { x: number; y: number; wide: number } | null
}

export function groundOf({ scene, now, queue, guests, aside }: LineUp): Ground {
  const none: Ground = { flight: null, hasLanding: false, stage: null }
  if (scene === 'lobby') {
    if (queue.length > 0) {
      const down = lobbyDown(queue.length)
      const flight = {
        name: 'start' as const,
        down,
        foot: lobbyFoot(queue.length),
      }
      return { ...none, flight }
    }
    if (guests.length === 0) return none
    return { ...none, stage: { x: ROW_X, y: ROW_Y, wide: 1.4 } }
  }
  if (scene === 'score')
    return aside === null ? none : { ...none, stage: under(ASIDE, 0.24) }
  if (scene === 'none') return none
  const isSix = queue.length === CLOSER.length
  return {
    flight: {
      name: isSix ? 'six' : 'song',
      down: 0,
      foot: isSix ? 842 : 818,
    },
    hasLanding: scene === 'song' && now !== null,
    stage: scene === 'call' ? under(CALLED, 1) : null,
  }
}
const under = ({ x, y, d }: Slot, wide: number): Ground['stage'] => ({
  x,
  y: y + d / 2,
  wide,
})

export interface Label {
  text: string
  x: number
  y: number
  isCentred?: boolean
}
/** From the last one's middle down to the line that counts the rest. */
const REST = 61
const LOBBY_REST = 68

/** "and 3 more", below the last one who has a place. */
export function restOf({ scene, queue, guests }: LineUp): Label | null {
  const isLobby = scene === 'lobby'
  if (scene === 'none' || scene === 'score') return null
  if (isLobby && queue.length === 0) {
    const more = guests.length - ROWS.length
    if (more <= 0) return null
    return { text: `and ${more} more`, x: ROW_X, y: 700, isCentred: true }
  }
  const more =
    queue.length - seenOf(queue.length, isLobby ? LOBBY_SEEN : STEPS.length)
  if (more <= 0) return null
  const y = isLobby
    ? LOBBY[LOBBY_SEEN - 1][0] + LOBBY_REST
    : STEPS[STEPS.length - 1][0] + REST
  return { text: `and ${more} more`, x: isLobby ? LOBBY_WORDS : WORDS, y }
}

/** Over the first in line. */
export function nextLabelAt(line: LineUp): Omit<Label, 'text'> {
  return line.scene === 'lobby'
    ? { x: LOBBY_WORDS, y: LOBBY[0][0] + lobbyDown(line.queue.length) - 98 }
    : { x: WORDS, y: STEPS[0][0] - 64 }
}

/** Over the friends without a song, where there are any to be seen. */
export function guestsLabelAt(line: LineUp): Omit<Label, 'text'> | null {
  const { scene, queue, guests } = line
  if (scene !== 'lobby' || guests.length === 0) return null
  if (queue.length > ROOM_FOR_GUESTS) return null
  if (queue.length > 0)
    return { x: LOBBY_AXIS - 54, y: lobbyFoot(queue.length) + 36 }
  const { y, d } = inRow(0, Math.min(guests.length, ROWS.length))
  return { x: ROW_X, y: y - d / 2 - 66, isCentred: true }
}

// ── Who keeps which glass ────────────────────────────────────

/** A guest's glass stays theirs from when they come in to when they have
 * sung: their first song has it. A second song of theirs has its own. */
export function createKeys(): (holder: Holder) => string {
  const songs: Record<string, string | undefined> = {}
  const taken: Record<string, string | undefined> = {}
  return (holder) => {
    if ('guest' in holder) return `guest-${holder.guest.id}`
    const { id, guestId, unassigned } = holder.item
    const known = songs[id]
    if (known !== undefined) return known
    const own = `guest-${guestId}`
    const isFirst = unassigned !== true && taken[own] === undefined
    if (isFirst) taken[own] = id
    const key = isFirst ? own : `song-${id}`
    songs[id] = key
    return key
  }
}

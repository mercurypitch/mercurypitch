// ============================================================
// Party TV queue glass — one guest's glass, and the words beside it
// ============================================================
//
// Pictures that the page places and moves (public/party/queue/). Nothing but
// `transform` and `opacity` ever changes over time, and nothing at all while
// everybody stands: then a TV has no more to do than for a list.

import { displayTitle } from '../src/title-text'
import { inkOf, placeOf } from './guest-light'
import type { Holder, Placed, Slot, Words } from './tv-queue-places'
import { EMPTY, WAITS } from './tv-queue-places'
import type { Fitted, Measure } from './tv-queue-words'
import { fitName, fitSong } from './tv-queue-words'

/** How somebody gets to a place. */
export type Way =
  /** They are there. */
  | 'cut'
  /** One place further, and their words go along. */
  | 'step'
  /** A long way: the glass goes alone, and the words come after it. */
  | 'far'

export const OUT = 'cubic-bezier(0.22, 1, 0.36, 1)'
const BOTH = 'cubic-bezier(0.65, 0, 0.15, 1)'
const STEP_MS = 760
const FAR_MS = 980

/** The sizes everything is made in, in the numbers of tv-queue-places.ts. */
const GLASS = 286
const NAME = 124
const SONG = 54
const DIGITS = 100
const HAZE = 480

export interface Kit {
  /** One of those numbers, in pixels. */
  unit: number
  isStill: boolean
  /** Glasses and words, and what lies under them. */
  front: HTMLElement
  ground: HTMLElement
  name: Measure
  song: Measure
}

export interface Glass {
  /** The place it has, or null before the first. */
  slot: Slot | null
  /** Whose it is, and what keeps their song. */
  take(placed: Placed, isStuck: boolean): void
  put(slot: Slot, way: Way, wait?: number): void
  /** As much is in it, after `ms`. */
  fill(level: number, ms: number): void
  /** What it says. */
  say(text: string, isSoft: boolean): void
  /** It is there after `wait`, and wasn't before. */
  come(wait: number): void
  leave(ms: number): void
}

export function make<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  name: string,
  into: HTMLElement,
): HTMLElementTagNameMap[K] {
  const made = document.createElement(tag)
  made.className = name
  into.appendChild(made)
  return made
}
export function picture(name: string, into: HTMLElement): HTMLImageElement {
  const made = make('img', `q-pic ${name}`.trim(), into)
  made.alt = ''
  return made
}
const srcOf = (name: string): string => `/party/queue/${name}.webp`
export const show = (image: HTMLImageElement, name: string): void => {
  const src = srcOf(name)
  if (image.getAttribute('src') !== src) image.setAttribute('src', src)
}

const PHONE =
  '<svg class="q-phone" viewBox="0 0 26 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Still on the phone"><rect x="2" y="1.5" width="12" height="21" rx="3" fill="currentColor" fill-opacity=".22" /><path d="M6.6 18.9h2.8" /><path d="M17.2 12h7.3M21.2 8.4l3.6 3.6-3.6 3.6" /></svg>'
const NO_PHONE =
  '<svg class="q-phone is-stuck" viewBox="0 0 26 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Can’t reach the phone"><rect x="2" y="1.5" width="12" height="21" rx="3" fill="currentColor" fill-opacity=".22" /><path d="M6.6 18.9h2.8" /><path d="M17.8 8.6l6.4 6.8M24.2 8.6l-6.4 6.8" /></svg>'
/** What stands after a name, and how wide it is in letters' heights. */
interface Sign {
  html: string
  wide: number
}
const NO_SIGN: Sign = { html: '', wide: 0 }
/** YouTube doesn't play (the label over the first in line says so in full). */
const WAITS_TOO: Sign = {
  html: ' <span class="q-waits">waiting</span>',
  wide: 3.1,
}

function signOf(holder: Holder, isStuck: boolean): Sign {
  if ('guest' in holder || holder.item.unassigned === true) return NO_SIGN
  const { arrival } = holder.item
  if (arrival === 'here') return NO_SIGN
  if (arrival === 'refused') return WAITS_TOO
  return { html: isStuck ? NO_PHONE : PHONE, wide: 1.24 }
}

const translate = (x: number, y: number): string =>
  `translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`

const whoOf = (holder: Holder): { id: string; text: string } =>
  'guest' in holder
    ? { id: holder.guest.id, text: holder.guest.name }
    : { id: holder.item.guestId, text: holder.item.guestName }

/** Where the song goes under a name in two lines. */
const besideTwo = (song: Words, y: number): Words => ({ ...song, y, rows: 1 })

/** Lines of text, without a tag from a guest's name. */
/** `most`: how wide a line may get on the page, in pixels before its scale. */
function write(
  box: HTMLElement,
  { lines }: Fitted,
  most: number,
  sign = '',
): void {
  const edge = `${Math.ceil(most * 1.02)}px`
  const says = lines.join('\n') + sign + edge
  if (box.getAttribute('data-says') === says) return
  box.setAttribute('data-says', says)
  box.textContent = ''
  lines.forEach((line, n) => {
    if (n > 0) box.appendChild(document.createElement('br'))
    const part = make('span', 'q-line', box)
    part.textContent = line
    part.style.maxWidth = edge
  })
  if (sign !== '') box.insertAdjacentHTML('beforeend', sign)
}

export function createGlass(kit: Kit): Glass {
  const { unit, isStill } = kit
  // Across and up are two boxes, so a long way is a curve.
  const across = make('div', 'q-box', kit.front)
  const up = make('div', 'q-box', across)
  const ball = make('div', 'q-box', up)
  const pool = picture('', ball)
  const inside = make('div', 'q-inside', ball)
  const lift = make('div', 'q-lift', inside)
  const liquid = picture('', lift)
  const glass = picture('', ball)
  const digits = make('div', 'q-digits', up)
  const words = make('div', 'q-box', kit.front)
  const name = make('div', 'q-name', words)
  const song = make('div', 'q-song', words)
  const haze = picture('', kit.ground)
  haze.style.opacity = '0'

  let holder: Holder | null = null
  let sign = NO_SIGN
  let says = ''
  let level = EMPTY
  /** Counts the moves: an old one can't end a newer one. */
  let moves = 0
  /** The glass goes alone, and the words come after it. */
  let isOnTheWay = false
  const self: Glass = { slot: null, take, put, fill, say, come, leave }

  const item = () => (holder !== null && 'item' in holder ? holder.item : null)
  const isFree = (): boolean => item()?.unassigned === true

  function take(next: Placed, isStuck: boolean): void {
    const had = waits()
    holder = next
    // Where somebody is, for whoever reads the page: '1' is the next in line.
    for (const part of [across, words])
      part.setAttribute('data-at', String(next.slot.place ?? next.role))
    const id = 'guest' in next ? next.guest.id : next.item.guestId
    const light = isFree() ? 'none' : String(placeOf(id))
    show(pool, `pool-${light}`)
    show(liquid, `liquid-${light}`)
    show(glass, `glass-${light}`)
    show(haze, `haze-${light}`)
    sign = signOf(next, isStuck)
    const { slot } = self
    if (slot === null) return
    const now = waits()
    if (now !== had && slot.level === undefined) fill(now, 600)
    if (!isOnTheWay) writeWords(slot)
  }

  /** As full as those who wait have it: a song still on a phone isn't. */
  const waits = (): number => {
    const arrival = item()?.arrival ?? 'here'
    return isFree() || arrival === 'here' ? WAITS : EMPTY
  }

  function fill(next: number, ms: number): void {
    if (next === level && ms > 0) return
    level = next
    // The liquid's line lies a tenth of a glass under its picture's edge.
    const y = (0.984 - next - 0.1) * GLASS * unit
    lift.style.transition =
      ms === 0 || isStill ? 'none' : `transform ${ms}ms ${OUT}`
    lift.style.transform = translate(0, y)
  }

  function say(text: string, isSoft: boolean): void {
    if (text === says) return
    const was = says
    says = text
    const tell = (): void => {
      const isScore = says.indexOf('%') > 0
      digits.className = `q-digits${isScore ? ' is-score' : ''}`
      digits.textContent = isScore ? says.replace('%', '') : says
      if (isScore) make('span', '', digits).textContent = '%'
      digits.style.opacity = says === '' ? '0' : '1'
    }
    if (!isSoft || isStill || was === '') {
      tell()
      return
    }
    digits.style.opacity = '0'
    window.setTimeout(tell, 200)
  }

  const styleOf = (at: Words, { size, wide }: Fitted, base: number): string => {
    const x = at.isCentred === true ? at.x - wide / 2 : at.x
    return `${translate(x * unit, at.y * unit)} translateY(-50%) scale(${(size / base).toFixed(4)})`
  }

  const edgeOf = (most: number, { size }: Fitted, base: number): number =>
    ((most * base) / size) * unit

  /** A song without a singer: its own name stands where theirs would. */
  function writeAlone(at: Words): void {
    const isLarge = at.size > 90
    const size = isLarge ? 62 : at.size * 0.88
    writeSong({ ...at, y: isLarge ? at.y : 0, size, alpha: 0.9, rows: 1 })
    name.style.opacity = '0'
  }

  /** The guest's name, and the song under it. */
  function writeWords(slot: Slot): void {
    const at = slot.name
    words.className = `q-box${at === null ? ' is-mute' : ''}`
    if (at === null || holder === null) return
    if (isFree()) {
      writeAlone(at)
      return
    }
    const { id, text } = whoOf(holder)
    const isSaid = slot.place === 1 && sign === WAITS_TOO
    const after = isSaid ? NO_SIGN : sign
    const room = at.most - after.wide * at.size
    const fitted = fitName(text, { ...at, most: room }, kit.name)
    const two = fitted.lines.length > 1 ? at.two : undefined
    write(name, fitted, edgeOf(room, fitted, NAME), after.html)
    name.style.color = slot.isWhite ? '' : inkOf(id)
    name.style.opacity = String(at.alpha)
    name.style.transform = styleOf({ ...at, y: two?.y ?? at.y }, fitted, NAME)
    const under = item() === null ? null : slot.song
    if (under === null) song.style.opacity = '0'
    else writeSong(two === undefined ? under : besideTwo(under, two.songY))
  }

  function writeSong(at: Words): void {
    const title = item()?.title ?? ''
    const fitted = fitSong(displayTitle(title), at, kit.song)
    write(song, fitted, edgeOf(at.most, fitted, SONG))
    song.style.opacity = String(at.alpha)
    // A second line goes below the first, which stays where it is.
    const down = (fitted.lines.length - 1) * 0.62 * fitted.size
    song.style.transform = styleOf({ ...at, y: at.y + down }, fitted, SONG)
  }

  function shine(slot: Slot): void {
    const { wide, high, alpha } = slot.haze ?? {
      wide: HAZE,
      high: HAZE,
      alpha: 0,
    }
    const x = (slot.x - HAZE / 2) * unit
    const y = (slot.y - HAZE / 2) * unit
    haze.style.transform = `${translate(x, y)} scale(${(wide / HAZE).toFixed(3)},${(high / HAZE).toFixed(3)})`
    haze.style.display = slot.haze === null ? 'none' : ''
    haze.style.opacity = String(isFree() ? alpha * 0.3 : alpha)
    pool.style.opacity = String(slot.pool)
  }

  /** The glass goes there. */
  function send(slot: Slot, way: Way, wait: number): void {
    const from = self.slot
    const isFar = way === 'far'
    const ms = isFar ? FAR_MS : STEP_MS
    const down = from === null || !isFar ? 0 : slot.y - from.y
    const go = (ease: string, late = 0): string =>
      way === 'cut'
        ? 'none'
        : `transform ${ms - late}ms ${ease} ${wait + late}ms`
    const even = go(isFar ? BOTH : OUT)
    // Out of the line sideways, and into it from above.
    across.style.transition = down > 40 ? go(OUT) : even
    up.style.transition =
      down > 40 ? go(BOTH, 140) : down < -40 ? go(OUT) : even
    ball.style.transition = even
    digits.style.transition = `${way === 'cut' ? '' : `${even}, `}opacity 200ms linear`
    across.style.transform = translate(slot.x * unit, 0)
    up.style.transform = translate(0, slot.y * unit)
    ball.style.transform = `scale(${(slot.d / GLASS).toFixed(4)})`
    digits.style.transform = `scale(${(slot.digits / DIGITS).toFixed(4)})`
  }

  /** What is beside it and under it, at its new place. */
  function dress(slot: Slot): void {
    words.style.transform = translate(slot.x * unit, slot.y * unit)
    writeWords(slot)
    shine(slot)
    words.style.opacity = '1'
  }

  /** The words go one place further with their glass. */
  function walkAlong(wait: number): void {
    const walk = `transform ${STEP_MS}ms ${OUT} ${wait}ms`
    words.style.transition = `${walk}, opacity 300ms linear`
    const fades = `${walk}, opacity 400ms linear ${wait}ms`
    name.style.transition = song.style.transition = fades
    haze.style.transition = `${walk}, opacity 700ms linear`
    pool.style.transition = `opacity 400ms linear ${wait}ms`
  }

  /** The words go here, and come there. */
  function followLater(slot: Slot, wait: number): void {
    const move = moves
    isOnTheWay = true
    for (const part of [words, haze, pool]) part.style.opacity = '0'
    window.setTimeout(
      () => {
        if (move !== moves) return
        isOnTheWay = false
        words.style.transition = 'opacity 320ms linear'
        haze.style.transition = 'opacity 700ms linear'
        pool.style.transition = 'opacity 420ms linear 180ms'
        dress(slot)
      },
      wait + FAR_MS * 0.42,
    )
  }

  function put(slot: Slot, asked: Way, wait = 0): void {
    const way = isStill || self.slot === null ? 'cut' : asked
    moves += 1
    isOnTheWay = false
    send(slot, way, wait)
    self.slot = slot
    fill(slot.level ?? waits(), way === 'cut' ? 0 : 600)
    if (way === 'step') walkAlong(wait)
    else
      for (const part of [words, name, song, haze, pool])
        part.style.transition = 'none'
    if (way === 'far') followLater(slot, wait)
    else dress(slot)
  }

  function come(wait: number): void {
    const parts = [across, words, haze]
    const shines = haze.style.opacity
    for (const part of parts) {
      part.style.transition = 'none'
      part.style.opacity = '0'
    }
    const move = moves
    window.setTimeout(() => {
      for (const part of parts) part.style.transition = 'opacity 320ms linear'
      across.style.opacity = '1'
      if (move !== moves) return
      words.style.opacity = '1'
      haze.style.opacity = shines
    }, wait + 20)
  }

  function leave(ms: number): void {
    moves += 1
    const parts = [across, words, haze]
    const go = (): void => {
      for (const part of parts) part.parentNode?.removeChild(part)
    }
    if (ms === 0) {
      go()
      return
    }
    for (const part of parts) {
      part.style.transition = `opacity ${ms}ms linear`
      part.style.opacity = '0'
    }
    window.setTimeout(go, ms + 60)
  }

  return self
}

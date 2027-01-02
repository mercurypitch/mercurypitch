// ============================================================
// Party TV queue — everybody in line on one flight of steps to the stage
// ============================================================
//
// tv-queue-line.ts says what there is to show, tv-queue-places.ts where, and
// this makes the page look like it. Who was there before goes to their new
// place: up a step, to the middle when they are called, and onto the stage.

import type { Glass, Kit, Way } from './tv-queue-glass'
import { createGlass, make, picture, show } from './tv-queue-glass'
import type { Show } from './tv-queue-line'
import type { Ground, Holder, Label, LineUp, Placed, Role, Slot, } from './tv-queue-places'
import { createKeys, EMPTY, FULL, groundOf, guestsLabelAt, nextLabelAt, placesOf, PLENTY, restOf, WAITS, WORDS, } from './tv-queue-places'
import { createMeasure } from './tv-queue-words'

const WIDE = 1920
const HIGH = 1080
/** The next one's glass fills up with the song, a twentieth at a time. */
const PARTS = 20
/** One after the other, from the first in line on. */
const APART_MS = 70
/** Those behind wait until the one who is called is on the way. */
const AFTER_CALL_MS = 260

/** What the singer's glass and the next one's go by during a song. */
export interface SongState {
  /** The notes hit, 0 to 100; null for nobody counts. */
  score: number | null
  /** How far the song is, 0 to 1. */
  share: number
}

export interface TvQueue {
  show(next: Show): void
  /** Once a second, while a song is on and the queue is beside it. */
  follow(song: SongState): void
}

interface One {
  glass: Glass
  role: Role
}

/** A text of the queue's own, at a place. */
interface Said {
  box: HTMLElement
  put(label: Label | null): void
}

function createLabel(name: string, into: HTMLElement): Said {
  const box = make('div', `q-label ${name}`, into)
  let was = ''
  return {
    box,
    put(label) {
      box.classList.toggle('is-on', label !== null)
      if (label === null) return
      const { text, x, y, isCentred } = label
      const key = `${text} ${x} ${y}`
      if (key === was) return
      was = key
      box.textContent = text
      const unit = `calc(var(--u) * ${x}), calc(var(--u) * ${y})`
      box.style.transform = `translate(${unit}) translateY(-50%)${isCentred === true ? ' translateX(-50%)' : ''}`
    },
  }
}

/** What everybody stands on. It stays where it is, and is lit or not. */
function createGround(into: HTMLElement): (next: Ground) => void {
  const night = picture('q-night', into)
  show(night, 'night')
  const hazes = make('div', 'q-box', into)
  hazes.className = 'q-box q-hazes'
  const floor = picture('q-floor', into)
  show(floor, 'floor')
  const landing = picture('q-landing', into)
  const flights = { song: '', six: '', start: '' } as unknown as Record<
    'song' | 'six' | 'start',
    { box: HTMLElement; image: HTMLImageElement }
  >
  for (const name of ['song', 'six', 'start'] as const) {
    const box = make('div', `q-flight is-${name}`, into)
    flights[name] = { box, image: picture('', box) }
  }
  const stage = picture('q-stage', into)
  const light = (box: HTMLElement, isLit: boolean): void => {
    box.style.opacity = isLit ? '1' : '0'
  }
  return ({ flight, hasLanding, stage: own }) => {
    if (hasLanding) show(landing, 'steps-top')
    light(landing, hasLanding)
    light(floor, flight !== null)
    for (const name of ['song', 'six', 'start'] as const) {
      const { box, image } = flights[name]
      const isHere = flight !== null && flight.name === name
      light(box, isHere)
      if (!isHere) continue
      show(image, `steps-${name}`)
      const x = name === 'start' ? 1068 : 1424
      floor.style.transform = `translate(calc(var(--u) * ${x - 250}), calc(var(--u) * ${flight.foot - 46}))`
      if (name !== 'start') continue
      box.style.transform = `translate(0, calc(var(--u) * ${flight.down}))`
      box.style.height = `calc(var(--u) * ${flight.foot - flight.down - 281.12})`
    }
    light(stage, own !== null)
    if (own === null) return
    show(stage, 'steps-stage')
    stage.style.transform = `translate(calc(var(--u) * ${own.x - 432}), calc(var(--u) * ${own.y - 29.12})) scale(${own.wide}, 1)`
  }
}

/** What all sizes follow from: the window, the theme's typeface and the ones
 * that have loaded since (tv-device.ts says so on <html>). */
const sizeNow = (): string =>
  [
    window.innerWidth,
    window.innerHeight,
    document.documentElement.getAttribute('data-theme'),
    document.documentElement.className,
    faces,
  ].join(' ')
/** How often typefaces have come in. */
let faces = 0
const unitNow = (): number =>
  Math.min(window.innerWidth / WIDE, window.innerHeight / HIGH)

/** The page is as wide as it is high enough for: the score's orb is where
 * tv-queue-places.ts has it. */
const isWhole = (): boolean =>
  Math.abs(window.innerWidth - unitNow() * WIDE) < 3

/** How they get there from where they were: along the flight, or a friend in
 * the row who makes room, in steps. */
function wayTo(before: Role, now: Role, from: Slot, to: Slot): Way {
  if (before !== now) return 'far'
  return Math.abs(from.x - to.x) < 1 || now === 'guest' ? 'step' : 'far'
}

export function createTvQueue(isStill: boolean): TvQueue {
  const ground = document.getElementById('queue-ground') as HTMLElement
  const front = document.getElementById('queue-front') as HTMLElement
  const light = createGround(ground)
  const hazes = ground.querySelector('.q-hazes') as HTMLElement
  const nowLabel = createLabel('is-now', front)
  const nextLabel = createLabel('is-next', front)
  const rest = createLabel('is-rest', front)
  const guestsLabel = createLabel('is-guests', front)
  let kit: Kit | null = null
  const keyOf = createKeys()
  let ones: Record<string, One | undefined> = {}
  let was = ''
  let size = ''
  let isHidden = true
  let last: Show | null = null
  let line: LineUp | null = null
  let count = ''
  let called: number | null = null

  /** Another size or typeface: everything is made anew, where it stands. */
  function startOver(): void {
    for (const key of Object.keys(ones)) ones[key]?.glass.leave(0)
    ones = {}
    // The page's own words for who is called have the same typeface as a name.
    const display = window.getComputedStyle(
      document.getElementById('intro-singer') as HTMLElement,
    )
    const track =
      parseFloat(display.letterSpacing) / parseFloat(display.fontSize)
    const body = window.getComputedStyle(document.body).fontFamily
    kit = {
      unit: unitNow(),
      isStill,
      front,
      ground: hazes,
      name: createMeasure(display.fontFamily, 700, track || 0),
      song: createMeasure(body, 500),
    }
  }

  const words = (text: string, size2: number): number =>
    (kit?.name(text) ?? 0) * size2

  /** Goes to its place from where it was, or comes there. */
  function settle(
    placed: Placed,
    one: One,
    wait: number,
    isCut: boolean,
  ): void {
    const { role, slot } = placed
    const { glass } = one
    const from = glass.slot
    if (from === null) {
      glass.put(slot, 'cut')
      if (!isCut) glass.come(wait)
    } else if (isCut) glass.put(slot, 'cut')
    else if (one.role !== role || from.x !== slot.x || from.y !== slot.y)
      glass.put(slot, wayTo(one.role, role, from, slot), wait)
    // Whoever is called or sings has a number that runs (callUp, follow).
    const isRunning = role === 'called' || role === 'stage'
    if (!isRunning) glass.say(String(slot.place ?? ''), !isCut)
    else if (one.role !== role || from === null) glass.say('', false)
    one.role = role
  }

  /** The glass turns into the score's own orb, which comes as it goes. */
  function turnIntoOrb(key: string): void {
    document.body.setAttribute('data-glass', 'coming')
    window.setTimeout(() => {
      document.body.removeAttribute('data-glass')
      ones[key]?.glass.leave(320)
      delete ones[key]
    }, 700)
  }

  function place(next: Show, isCut: boolean): void {
    if (kit === null) return
    const isAfterScore = line?.scene === 'score'
    line = next.line
    const isCall = line.scene === 'call'
    const here: Record<string, boolean> = {}
    let n = -1
    for (const placed of placesOf(line, words)) {
      n += 1
      const key = keyOf(placed)
      const known = ones[key]
      if (placed.role === 'score') {
        here[key] = known !== undefined && known.role === 'score'
        if (known?.role !== 'stage' || isCut || isStill || !isWhole()) continue
        turnIntoOrb(key)
      }
      here[key] = true
      const one = known ?? { glass: createGlass(kit), role: placed.role }
      one.glass.take(placed, 'item' in placed && next.isStuck(placed.item))
      const comes = known === undefined ? (isAfterScore ? 300 : 80) : 0
      const goes = known !== undefined && isCall ? AFTER_CALL_MS : 0
      const isFirstOff = placed.role === 'called' && known !== undefined
      settle(placed, one, isFirstOff ? 0 : comes + goes + n * APART_MS, isCut)
      ones[key] = one
    }
    for (const key of Object.keys(ones)) {
      if (here[key]) continue
      ones[key]?.glass.leave(260)
      delete ones[key]
    }
    light(groundOf(line))
  }

  function tell(next: Show): void {
    const { scene, now, queue } = next.line
    const isSong = scene === 'song' && now !== null
    nowLabel.put(isSong ? { text: next.nowLabel, x: WORDS, y: 66 } : null)
    const hasNext = queue.length > 0 && scene !== 'score' && scene !== 'none'
    nextLabel.put(
      hasNext ? { text: next.nextLabel, ...nextLabelAt(next.line) } : null,
    )
    rest.put(restOf(next.line))
    const at = guestsLabelAt(next.line)
    guestsLabel.put(at === null ? null : { text: 'At the party', ...at })
  }

  /** Who is called: the time until their song, and as much of it. */
  function callUp(next: Show): void {
    const { scene, now } = next.line
    if (scene !== 'call' || now === null) {
      count = ''
      called = null
      return
    }
    const one = ones[keyOf({ item: now } as Holder)]
    if (one === undefined) return
    if (next.count !== count) {
      count = next.count
      one.glass.say(count, false)
    }
    if (next.called === null || next.called === called) return
    called = next.called
    one.glass.fill(called, 140)
  }

  // Names were measured in another typeface than they stand in now.
  void document.fonts?.ready.then(() => {
    faces += 1
    if (last !== null) self.show(last)
  })
  window.addEventListener('resize', () => {
    if (last !== null) self.show(last)
  })
  const self: TvQueue = {
    show(next) {
      const { scene, now, queue, guests, aside } = next.line
      const isOther = size !== sizeNow()
      if (isOther) {
        size = sizeNow()
        startOver()
      }
      last = next
      const named = (item: LineUp['now']): string =>
        item === null
          ? ''
          : `${item.id} ${item.guestId} ${item.guestName} ${item.title} ${item.arrival} ${next.isStuck(item)} ${item.unassigned === true}`
      const key = [
        scene,
        next.nowLabel,
        next.nextLabel,
        named(now),
        named(aside),
        ...queue.map(named),
        ...guests.map(({ id, name }) => `${id} ${name}`),
      ].join('\n')
      const wasHidden = isHidden
      isHidden = next.isHidden
      if (isHidden !== wasHidden || isOther || key !== was) {
        for (const box of [ground, front])
          box.className = `queue is-${scene}${isHidden ? ' is-hidden' : ''}`
      }
      if (isOther || key !== was) {
        was = key
        // Out of sight nobody walks: they are where they belong.
        place(next, isOther || isHidden || wasHidden)
        tell(next)
      }
      callUp(next)
      // renderTv writes the page's class anew each time.
      if (scene === 'lobby' && queue.length + guests.length === 0)
        document.body.classList.add('is-empty')
    },
    follow({ score, share }) {
      if (isHidden || line === null || line.scene !== 'song') return
      const { now, queue } = line
      const singer = now === null ? undefined : ones[keyOf({ item: now })]
      singer?.glass.say(score === null ? '' : `${score}%`, false)
      singer?.glass.fill(score === null ? PLENTY : levelOf(score), 420)
      const [first] = queue
      if (first === undefined || first.unassigned === true) return
      const part = Math.floor(share * PARTS) / PARTS
      ones[keyOf({ item: first })]?.glass.fill(
        WAITS + (FULL - WAITS) * part,
        900,
      )
    },
  }
  return self
}

/** As high as the score's own orb has it. */
const levelOf = (score: number): number =>
  score <= 0 ? EMPTY : 0.06 + 0.9 * (score / 100)

// ============================================================
// Party phone cheering — light for whoever sings
// ============================================================
//
// While somebody else sings, a button lies at the bottom of the page, under
// the thumb. Every tap sends a light up, out of the phone and onto the TV, in
// this guest's own colour (cheer-light.ts).

import type { PublicState } from '../src/protocol'
import { lightOf } from './cheer-light'
import { byId, setText } from './common'
import { isMine, phone } from './guest-state'

/** How long after a song this phone still cheers for it. The clapping starts
 * when the singing stops. */
export const AFTER_MS = 12_000
/** Taps are gathered for so long, or a crowd would flood the room. */
const GATHER_MS = 500
/** Lights on their way at once, however fast somebody taps. */
const MAX_LIGHTS = 8

interface Singer {
  itemId: string
  name: string
  /** When it's the next one's turn, once their song is over. */
  until: number | null
}

export interface Audience {
  /** Whom this phone can cheer for now, told of every state of the party. */
  follow(party: PublicState, now: number): Singer | null
}

export function createAudience(): Audience {
  /** The last song that ended, null for none; undefined until the first
   * state, as one from before the page was opened is no news. */
  let last: string | null | undefined
  let until = 0
  return {
    follow(party, now) {
      const [ended] = party.history
      if (last !== undefined && ended !== undefined && ended.id !== last)
        until = ended.ended === 'sung' && !isMine(ended) ? now + AFTER_MS : 0
      last = ended === undefined ? null : ended.id
      if (!party.tvOnline || !party.tvReady || party.tvBehind) return null
      const isOver = ended !== undefined && now < until
      const song = isOver ? ended : party.current
      if (song === null || isMine(song)) return null
      return {
        itemId: song.id,
        name: song.guestName,
        until: isOver ? until : null,
      }
    },
  }
}

export interface Taps {
  tap(itemId: string): void
}

/** The first tap goes out at once, the ones after it together. */
export function createTaps(send: (itemId: string, n: number) => void): Taps {
  let itemId = ''
  let taps = 0
  let timer = 0

  function flush(): void {
    if (taps > 0) send(itemId, taps)
    taps = 0
  }

  function next(): void {
    timer = taps > 0 ? window.setTimeout(next, GATHER_MS) : 0
    flush()
  }
  return {
    tap(id) {
      if (id !== itemId) flush()
      itemId = id
      taps += 1
      if (timer === 0) next()
    },
  }
}

// ── The button ───────────────────────────────────────────────

const audience = createAudience()
const taps = createTaps((itemId, n) => phone.send({ t: 'cheer', itemId, n }))
let singer: Singer | null = null
let timer = 0

export function renderCheer(): void {
  const { party } = phone
  if (party === null) return
  const before = singer
  singer = audience.follow(party, Date.now())
  window.clearTimeout(timer)
  if (singer !== null && singer.until !== null)
    timer = window.setTimeout(renderCheer, singer.until - Date.now() + 50)
  const button = byId('cheer')
  button.hidden = singer === null
  document.body.classList.toggle('can-cheer', singer !== null)
  if (singer === null || before?.itemId === singer.itemId) return
  setText('cheer-label', `Cheer for ${singer.name}`)
  if (phone.guestId !== null)
    document.body.style.setProperty('--light', lightOf(phone.guestId).join())
}

/** A light leaves from where the finger is, and goes out at the top. */
function sendUp({ clientX }: MouseEvent): void {
  const sky = byId('cheer-sky')
  if (sky.childElementCount >= MAX_LIGHTS) return
  const light = document.createElement('i')
  const { left, width } = byId('cheer').getBoundingClientRect()
  // A key press has no place of its own.
  light.style.left = `${clientX === 0 ? left + width / 2 : clientX}px`
  light.addEventListener('animationend', () => light.remove())
  sky.appendChild(light)
}

export function bindCheer(): void {
  // A keyboard leaves room for the song that is looked for, and no more.
  const { classList } = document.body
  byId('add-input').addEventListener('focus', () => classList.add('is-typing'))
  byId('add-input').addEventListener('blur', () =>
    classList.remove('is-typing'),
  )
  byId('cheer').addEventListener('click', (event) => {
    if (singer === null) return
    taps.tap(singer.itemId)
    sendUp(event)
    if (typeof navigator.vibrate === 'function') navigator.vibrate(12)
  })
}

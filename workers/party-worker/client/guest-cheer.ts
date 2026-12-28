// ============================================================
// Party phone cheering — light for whoever sings
// ============================================================
//
// While somebody else sings, a button lies at the bottom of the page, under
// the thumb. Every tap sends a light up, out of the phone and onto the TV, in
// this guest's own colour (guest-light.ts).

import { MAX_AT_ONCE } from '../src/cheers'
import type { PublicState } from '../src/protocol'
import { byId, setText } from './common'
import { lightOf } from './guest-light'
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
  guestName: string
  /** Cheers of this phone's the room knows of. */
  mine: number
  /** When it's the next one's turn, once their song is over. */
  until: number | null
}

export interface Audience {
  /** Whom this phone can cheer for now, told of every state of the party. */
  follow(party: PublicState, now: number): Singer | null
}

export function createAudience(): Audience {
  let known: PublicState | null = null
  let until = 0
  return {
    follow(party, now) {
      const [ended] = party.history
      // Only the room knows how long ago that was: a phone may have been away.
      if (party !== known)
        until = now + AFTER_MS - (party.sinceSong ?? AFTER_MS)
      known = party
      if (!party.tvOnline || party.tvBehind) return null
      // While the room holds an end card between songs, keep cheering for its
      // singer for as long as the card stands — even right after a TV reload
      // before someone presses OK on the TV.
      if (party.after !== undefined) {
        const card = party.history.find(
          (item) => item.id === party.after?.itemId,
        )
        if (card === undefined || isMine(card)) return null
        return {
          itemId: card.id,
          guestName: card.guestName,
          mine: card.cheers?.[phone.guestId ?? ''] ?? 0,
          until: null,
        }
      }
      if (!party.tvReady) return null
      // Modern rooms hold the finished card in `party.after` while people clap;
      // once the card closes and a new song is on stage, cheers go to the new singer.
      const hasAfterRoom = party.autoAdvance !== undefined
      const isOver =
        !hasAfterRoom &&
        ended?.ended === 'sung' &&
        !isMine(ended) &&
        now < until
      const song = isOver ? ended : party.current
      if (song === null || isMine(song)) return null
      return {
        itemId: song.id,
        guestName: song.guestName,
        mine: song.cheers?.[phone.guestId ?? ''] ?? 0,
        until: isOver ? until : null,
      }
    },
  }
}

export interface Taps {
  /** False for one too many: the room counts only so many at once. */
  tap(itemId: string): boolean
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
      if (taps === MAX_AT_ONCE) return false
      taps += 1
      if (timer === 0) next()
      return true
    },
  }
}

// ── The button ───────────────────────────────────────────────

const audience = createAudience()
const taps = createTaps((itemId, n) => {
  // Lost with the connection.
  if (!phone.send({ t: 'cheer', itemId, n })) showCount(count - n)
})
let singer: Singer | null = null
/** This phone's cheers for them, those the room has yet to hear of too. */
let count = 0
let timer = 0

function showCount(cheers: number): void {
  count = Math.max(0, cheers)
  setText('cheer-count', count === 0 ? '' : String(count))
}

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
  if (singer === null) return
  setText('cheer-label', `Cheer for ${singer.guestName}`)
  showCount(
    before?.itemId === singer.itemId
      ? Math.max(singer.mine, count)
      : singer.mine,
  )
  document.body.style.setProperty(
    '--light',
    lightOf(phone.guestId ?? '').join(),
  )
}

/** A light leaves from where the finger is, and goes out at the top. */
function sendUp({ clientX }: MouseEvent): void {
  const sky = byId('cheer-sky')
  if (sky.childElementCount >= MAX_LIGHTS) return
  const light = document.createElement('i')
  const { left, width } = byId('cheer').getBoundingClientRect()
  // A key press has no place of its own.
  light.style.left = `${clientX === 0 ? left + width / 2 : clientX}px`
  // How far aside the sparks behind it are, and on which side (guest.css).
  light.style.setProperty('--sway', (2 * Math.random() - 1).toFixed(2))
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
    // Counted first: the tap itself takes it back when it can't be sent.
    showCount(count + 1)
    if (!taps.tap(singer.itemId)) {
      showCount(count - 1)
      return
    }
    sendUp(event)
    if (typeof navigator.vibrate === 'function') navigator.vibrate(12)
  })
}

// ============================================================
// Party phone song time — how far the song is, and when the next one starts
// ============================================================
//
// A light runs along a line from the song on stage to whoever sings next. The
// TV said where the song stands, and this phone counts on by itself, once a
// second and without drawing the card anew: a button under a finger stays.

import { AFTER_SONG_MS, isAutoAdvance } from '../src/after-song'
import type { PublicItem, PublicState } from '../src/protocol'
import type { SongTime } from '../src/song-time'
import { timeAfter } from '../src/song-time'
import { escapeHtml } from './common'
import { isSingingIt } from './guest-assign'
import { inkAttr, inkOf } from './guest-light'
import { isMine, phone } from './guest-state'
import { nextUp } from './guest-turn'

/** The light starts this far along the line, in percent: as far as it glows. */
const GLOW = 4
/** The room's word is a little late every time. So much is no news. */
const SAME_MS = 1500

interface Heard extends SongTime {
  itemId: string
  since: number
}

let heard: Heard | null = null
/** What the room said last. A tap draws it again, which makes it no newer. */
let taken: PublicState | null = null
let timer = 0

const nowAt = (time: Heard, now: number): number =>
  timeAfter(time, now - time.since)

/** Takes what the room says about the song on stage. Without a word about the
 * same song the count goes on: the TV may have lost its connection. */
export function followSongTime(state: PublicState, now = Date.now()): void {
  if (state === taken) return
  taken = state
  const { current, songTime } = state
  // A TV page opened anew starts the song over.
  const isNew = state.tvOnline && !state.tvReady
  if (isNew || heard?.itemId !== current?.id) heard = null
  if (current === null) return
  const own = heard
  const at = own === null ? 0 : nowAt(own, now)
  if (songTime !== undefined) {
    const runs = songTime.runs && !state.paused
    const isSame =
      own !== null &&
      own.runs === runs &&
      own.ofMs === songTime.ofMs &&
      Math.abs(at - songTime.atMs) < SAME_MS
    if (!isSame) heard = { ...songTime, runs, itemId: current.id, since: now }
  } else if (own !== null && own.runs && state.paused) {
    heard = { ...own, atMs: at, runs: false, since: now }
  }
}

/** The line is there once the TV has started the song. */
export const hasSongTime = (state: PublicState): boolean =>
  heard !== null && (state.tvReady || !state.tvOnline)

/** How long until the next song starts, or null when nobody can tell: the song
 * stands still, the TV is away, the host starts each one, or the next one is
 * on a phone that isn't here. */
export function nextInMs(
  state: PublicState,
  time: SongTime,
  atMs: number,
): number | null {
  const next = nextUp(state.queue)
  if (next === null || next.arrival === 'missing') return null
  if (!time.runs || state.paused || !state.tvOnline) return null
  if (!isAutoAdvance(state.autoAdvance)) return null
  return time.ofMs - atMs + AFTER_SONG_MS
}

/** Nobody needs the seconds of an estimate. */
export function inAbout(ms: number): string {
  const minutes = Math.round(ms / 60000)
  return ms < 50000 || minutes === 0
    ? 'in under a minute'
    : `in about ${minutes} min`
}

/** 2:05, or 1:02:05 in a video with a whole show in it. */
export function clockText(ms: number): string {
  const seconds = Math.floor(ms / 1000)
  const two = (n: number): string => (n < 10 ? `0${n}` : String(n))
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const rest = two(seconds % 60)
  return hours > 0 ? `${hours}:${two(minutes)}:${rest}` : `${minutes}:${rest}`
}

// ── On the page ──────────────────────────────────────────────
// What follows stays empty in the HTML, and showSongTime fills it in.

export const SONG_AT = '<span id="song-at" class="song-at"></span>'

/** Beside "You're next", at the top of the page. */
export const turnIn = ({ current }: PublicState): string =>
  current !== null && isMine(current) ? '' : '<span id="turn-in"></span>'

/** In the queue, beside the first name. Mine is at the top of the page. */
export const queueIn = (queue: PublicItem[], item: PublicItem): string =>
  nextUp(queue) === item && !isMine(item)
    ? ' <span id="queue-in" class="queue-in"></span>'
    : ''

/** The line, and under its end whoever it leads to, unless the page's top says
 * that already. */
export function songWayHtml(state: PublicState): string {
  const next = nextUp(state.queue)
  const isSaid = document.getElementById('turn-in') !== null
  const line =
    '<span class="way" aria-hidden="true"><i id="song-way"></i></span>'
  if (next === null || isSaid) return `<div class="song-way">${line}</div>`
  const name = isSingingIt(next, state) ? 'You' : escapeHtml(next.guestName)
  const who =
    next.unassigned === true
      ? '<span class="way-name">Next song</span>'
      : `<b class="way-name" ${inkAttr(next.guestId)}>${name}</b>`
  return (
    `<div class="song-way">${line}<span class="way-end" style="border-color:${inkOf(next.guestId)}" aria-hidden="true"></span></div>` +
    `<div class="way-next">${who}<span id="way-in" class="way-in"></span></div>`
  )
}

function fill(id: string, words: string): void {
  const el = document.getElementById(id)
  if (el !== null && el.textContent !== words) el.textContent = words
}

/** Fills in the time, and again with every second of the song. Between two
 * songs it takes the old estimate back. */
export function showSongTime(): void {
  window.clearTimeout(timer)
  const state = phone.party
  if (state === null) return
  const time = hasSongTime(state) ? heard : null
  const at = time === null ? 0 : nowAt(time, Date.now())
  const left = time === null ? null : nextInMs(state, time, at)
  const words = left === null ? '' : ` ${inAbout(left)}`
  fill('turn-in', words)
  fill('queue-in', words.slice(1))
  if (time === null) return
  fill('song-at', `${clockText(at)} of ${clockText(time.ofMs)}`)
  const next = nextUp(state.queue)
  const isMe = next !== null && isSingingIt(next, state)
  const still = isMe ? ' are next' : ' is next'
  // Without a singer it says "Next song" already.
  fill('way-in', words || (next?.unassigned === true ? '' : still))
  const light = document.getElementById('song-way')
  const lit = GLOW + (at / time.ofMs) * (100 - GLOW)
  if (light !== null) light.style.transform = `translateX(${lit - 100}%)`
  if (time.runs && at < time.ofMs)
    timer = window.setTimeout(showSongTime, 1020 - (at % 1000))
}

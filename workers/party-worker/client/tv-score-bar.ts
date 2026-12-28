// ============================================================
// Party TV between-songs bar — countdown ring, next singer, hold and glide
// ============================================================
//
// Renders the top-corner bar on the TV's end card and smoothly glides unscored
// video titles when the first cheer arrives.

import type { PublicAfter } from '../src/after-song'
import { AFTER_SONG_MS } from '../src/after-song'
import type { PublicItem } from '../src/protocol'
import { displayTitle } from '../src/title-text'
import { byId, escapeHtml, formatCode, setHtml, setText } from './common'
import { inkAttr } from './guest-light'
import type { AfterCard } from './tv-after'

/** Circumference of the countdown ring SVG (r = 18). */
const RING_C = 2 * Math.PI * 18
/** Fast orb fill when a TV reloads into an already-revealed card. */
export const FAST_COUNT_SEC = 0.75
/** Count-up duration (<= 1 s) when a host reopens a played song on the TV. */
export const REPLAY_COUNT_SEC = 0.85

let lastBarKey = ''
let scoreSkyWaiting = false
let lastScoreCard: AfterCard | null = null

export function setScoreSkyWaiting(waiting: boolean): void {
  scoreSkyWaiting = waiting
}

export function refreshScoreBar(): void {
  renderScoreBar(lastScoreCard)
}

/** Smoothly glides elements from their previous vertical positions (~0.6 s)
 * when the first cheer arrives on an uncheered unscored video. */
export function glideVertically(
  container: HTMLElement,
  elements: readonly HTMLElement[],
  beforeTops: readonly number[],
  reduced: boolean,
): void {
  if (reduced) return
  const moved: HTMLElement[] = []
  for (let i = 0; i < elements.length; i += 1) {
    const el = elements[i]
    const dy = beforeTops[i] - el.getBoundingClientRect().top
    if (Math.abs(dy) <= 1) continue
    el.style.transition = 'none'
    el.style.transform = `translateY(${dy.toFixed(1)}px)`
    moved.push(el)
  }
  if (moved.length === 0) return
  // Commit the starting transform before easing back to natural flow.
  void container.offsetHeight
  for (const el of moved) {
    el.style.transition = 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)'
    el.style.transform = ''
  }
}

export function resetScoreGlide(): void {
  for (const id of ['score-singer', 'score-title']) {
    const el = byId(id)
    el.style.transition = ''
    el.style.transform = ''
  }
}

/** True while a counting card's reveal or restarted TV show is still running. */
export function isScoreBarHidden(
  card: AfterCard,
  skyWaiting: boolean,
): boolean {
  const room = card.room
  if (room === undefined || room.kind !== 'counting') return false
  const revealLeft = card.revealLeftMs ?? room.revealMs
  return revealLeft > 0 || skyWaiting
}

function nextLineHtml(next: PublicItem): string {
  return (
    `<div class="score-next-line">Next: ` +
    `<span class="score-next-who" ${inkAttr(next.guestId)}>${escapeHtml(next.guestName)}</span>, ` +
    `<span class="score-next-song">${escapeHtml(displayTitle(next.title))}</span></div>`
  )
}

function countingBarHtml(next: PublicItem | null): string {
  const ring =
    `<div class="score-ring" aria-hidden="true">` +
    `<svg viewBox="0 0 42 42"><circle class="score-ring-track" cx="21" cy="21" r="18" />` +
    `<circle id="score-ring-arc" class="score-ring-arc" cx="21" cy="21" r="18" ` +
    `stroke-dasharray="${RING_C.toFixed(1)}" stroke-dashoffset="0" /></svg>` +
    `<span id="score-ring-num" class="score-ring-num"></span></div>`
  return `${ring}${next === null ? '' : nextLineHtml(next)}`
}

function waitingBarHtml(waitingSong: PublicItem | null, code: string): string {
  const head =
    waitingSong === null
      ? 'Add the next song'
      : `Waiting for ${escapeHtml(waitingSong.guestName)}’s song`
  const codeHtml =
    code === ''
      ? ''
      : `<div class="score-wait-code"><span class="code">${escapeHtml(formatCode(code))}</span></div>`
  return `<div class="score-wait"><div class="score-wait-head">${head}</div>${codeHtml}</div>`
}

function barBoxHtml(
  room: PublicAfter,
  next: PublicItem | null,
  waitingSong: PublicItem | null,
  code: string,
): string {
  if (room.kind === 'counting') return countingBarHtml(next)
  if (room.kind === 'held') {
    const label = room.replay === true ? 'Played earlier' : 'Held'
    return `<span class="score-badge">${label}</span>${next === null ? '' : nextLineHtml(next)}`
  }
  return waitingBarHtml(waitingSong, code)
}

function barCacheKey(
  room: PublicAfter,
  next: PublicItem | null,
  waitingSong: PublicItem | null,
  code: string,
): string {
  const replay = room.replay === true ? 'r' : ''
  const nextPart =
    next === null ? '||' : `${next.id}|${next.title}|${next.guestName}`
  const waitPart = waitingSong === null ? '' : waitingSong.id
  return `${room.kind}|${replay}|${nextPart}|${waitPart}|${code}`
}

function updateCountingControls(card: AfterCard, room: PublicAfter): void {
  const left = Math.max(0, card.countLeftMs ?? room.inMs ?? 0)
  const secs = Math.max(1, Math.ceil(left / 1000))
  const numEl = document.getElementById('score-ring-num')
  if (numEl !== null) numEl.textContent = String(secs)
  const arcEl = document.getElementById('score-ring-arc')
  if (arcEl !== null) {
    const share = Math.min(1, Math.max(0, left / AFTER_SONG_MS))
    arcEl.style.strokeDashoffset = (RING_C * (1 - share)).toFixed(2)
  }
  setText('score-act-label', 'Stay here')
  byId('score-act').className = 'pill'
}

function updateStoppedControls(
  room: PublicAfter,
  next: PublicItem | null,
): void {
  const label = room.replay === true && next === null ? 'Close' : 'Continue'
  setText('score-act-label', label)
  byId('score-act').className =
    room.kind === 'held' ? 'pill shows-play is-primary' : 'pill shows-play'
}

/** Updates the top-corner between-songs bar (countdown ring, next song, hold
 * badge, waiting code and OK pill). Safe to call on every 200 ms tick. */
export function renderScoreBar(card: AfterCard | null): void {
  lastScoreCard = card
  const bar = byId('score-bar')
  const room = card === null ? undefined : card.room
  // During counting, keep the bar hidden while the bubble & fireworks reveal
  // (or a restarted TV show after reload) runs so the bar never opens mid-show.
  if (
    card === null ||
    room === undefined ||
    isScoreBarHidden(card, scoreSkyWaiting)
  ) {
    lastBarKey = ''
    bar.className = 'score-bar is-hidden'
    setHtml('score-next-box', '')
    return
  }
  bar.className = 'score-bar'
  const next = card.next ?? null
  const waitingSong = card.waitingSong ?? null
  const code = card.code ?? ''
  const key = barCacheKey(room, next, waitingSong, code)
  if (key !== lastBarKey) {
    lastBarKey = key
    setHtml('score-next-box', barBoxHtml(room, next, waitingSong, code))
  }
  if (room.kind === 'counting') updateCountingControls(card, room)
  else updateStoppedControls(room, next)
}

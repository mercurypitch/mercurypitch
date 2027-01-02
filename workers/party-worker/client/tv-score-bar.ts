// ============================================================
// Party TV between-songs bar — who sings next, hold and glide
// ============================================================
//
// Renders the top-corner bar on the TV's end card and smoothly glides unscored
// video titles when the first cheer arrives.

import type { PublicAfter } from '../src/after-song'
import type { PublicItem } from '../src/protocol'
import { byId, escapeHtml, formatCode, setHtml, setText } from './common'
import type { AfterCard } from './tv-after'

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

export const isSkyWaiting = (): boolean => scoreSkyWaiting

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

/** Over the next singer, whose glass and name the queue puts there. */
function countingHtml(next: PublicItem | null): string {
  const lead = next === null ? 'Goes on in' : 'Up next in'
  return `${lead} <b id="score-left"></b> s`
}

function waitingHtml(waitingSong: PublicItem | null, code: string): string {
  const head =
    waitingSong === null
      ? 'Add the next song'
      : `Waiting for ${escapeHtml(waitingSong.guestName)}’s song`
  const codeHtml =
    code === ''
      ? ''
      : `<div class="score-wait-code"><span class="code">${escapeHtml(formatCode(code))}</span></div>`
  return `<div class="score-wait-head">${head}</div>${codeHtml}`
}

function barBoxHtml(
  room: PublicAfter,
  next: PublicItem | null,
  waitingSong: PublicItem | null,
  code: string,
): string {
  if (room.kind === 'counting') return countingHtml(next)
  if (room.kind === 'waiting') return waitingHtml(waitingSong, code)
  const held = room.replay === true ? 'Played earlier' : 'Held'
  return `<span class="is-held">${held}</span>${next === null ? '' : ' · Up next'}`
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
  const number = document.getElementById('score-left')
  if (number !== null) number.textContent = String(secs)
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

/** Updates the top-corner between-songs bar (the time until the next song, hold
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
    byId('score-next-box').className =
      next === null || room.kind === 'waiting'
        ? 'score-next is-alone'
        : 'score-next'
    setHtml('score-next-box', barBoxHtml(room, next, waitingSong, code))
  }
  if (room.kind === 'counting') updateCountingControls(card, room)
  else updateStoppedControls(room, next)
}

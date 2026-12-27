// ============================================================
// Party phone between two songs — countdown, Stay here, Continue and switch
// ============================================================
//
// Shows the room's between-songs state inside #now for both hosts and guests.
// Hosts also get Stay here / Continue and the party-wide "Next song by itself"
// switch; guests see the same status without controls.

import type { PublicAfter } from '../src/after-song'
import type { PublicItem, PublicPlayed, PublicState } from '../src/protocol'
import { cheersLine, cheersOf } from '../src/set-list'
import { displayTitle } from '../src/title-text'
import { escapeHtml } from './common'
import { inkAttr } from './guest-light'
import { isHost, phone } from './guest-state'
import { COUNT_SEC } from './score-show'

export interface AfterClock {
  /** Updates the local deadline from a room state and returns remaining ms
   * (or null when not counting down). */
  follow(state: PublicState, now: number): number | null
  /** Milliseconds remaining on the current countdown, or null. */
  left(now: number): number | null
}

/** Anchors the room's relative `inMs` to the phone's own clock so clock skew
 * between server and phone cannot shift the countdown. */
export function createAfterClock(): AfterClock {
  let known: PublicState | null = null
  let endsAt: number | null = null
  return {
    follow(state, now) {
      if (state !== known) {
        known = state
        const after = state.after
        endsAt =
          after?.kind === 'counting' && after.inMs !== undefined
            ? now + after.inMs
            : null
      }
      return endsAt === null ? null : Math.max(0, endsAt - now)
    },
    left(now) {
      return endsAt === null ? null : Math.max(0, endsAt - now)
    },
  }
}

export function afterKickerText(
  after: PublicAfter,
  leftMs: number | null,
): string {
  if (after.kind === 'held') return 'Held'
  if (after.kind === 'waiting') return 'Waiting for a song'
  const left = leftMs ?? after.inMs ?? 0
  if (left <= 0) return 'Starting next'
  return `Next in ${Math.max(1, Math.ceil(left / 1000))} s`
}

export function endedSong(state: PublicState): PublicPlayed | null {
  const after = state.after
  if (after === undefined) return null
  return state.history.find((item) => item.id === after.itemId) ?? null
}

export function nextReadySong(state: PublicState): PublicItem | null {
  return state.queue.find((item) => item.arrival === 'here') ?? null
}

/** Score and cheers of the finished song, never showing 0% when unscored. */
function afterSummary(song: PublicPlayed, hideScore = false): string {
  const score = hideScore || song.score === null ? '' : `${song.score}%`
  const cheers = cheersOf(song)
  const clap = cheers === 0 ? '' : cheersLine(cheers)
  if (score === '' && clap === '') return ''
  const parts = score !== '' && clap !== '' ? `${score}, ${clap}` : score + clap
  return ` <span class="now-meta">· ${parts}</span>`
}

/** Host-only "Next song by itself" switch, hidden for guests and older rooms. */
export function autoAdvanceHtml(state: PublicState, host: boolean): string {
  if (!host || state.autoAdvance === undefined) return ''
  const on = state.autoAdvance
  return (
    `<button type="button" class="setting-toggle" role="switch" ` +
    `aria-checked="${String(on)}" data-act="auto-advance">` +
    `<span class="setting-label">Next song by itself</span>` +
    `<span class="toggle" aria-hidden="true"><i></i></span></button>`
  )
}

export interface AfterCardOptions {
  readonly host: boolean
  readonly isMine: (item: { guestId: string }) => boolean
  readonly leftMs: number | null
  readonly hint: string
  /** True while the singer’s own #scored bubble is still counting up. */
  readonly hideScore?: boolean
}

/** Inner HTML for #now-main while a between-songs card stands. */
export function afterCardHtml(
  state: PublicState,
  opts: AfterCardOptions,
): string {
  const after = state.after
  if (after === undefined) return ''
  const ended = endedSong(state)
  const next = nextReadySong(state)
  const idAttr = escapeHtml(after.itemId)
  const kicker = `<div class="now-kicker"><span id="after-status">${afterKickerText(after, opts.leftMs)}</span></div>`
  const songHtml =
    ended === null
      ? ''
      : `<div class="now-title">${escapeHtml(displayTitle(ended.title))}</div>` +
        `<div class="now-who">${opts.isMine(ended) ? 'You' : escapeHtml(ended.guestName)}${afterSummary(ended, opts.hideScore)}</div>`
  let nextHtml = ''
  if (next !== null) {
    const who = opts.isMine(next) ? 'You' : escapeHtml(next.guestName)
    nextHtml =
      `<div class="after-next">Next: ` +
      `<span class="after-next-who" ${inkAttr(next.guestId)}>${who}</span>, ` +
      `${escapeHtml(displayTitle(next.title))}</div>`
  } else if (after.kind === 'waiting' && state.queue.length > 0) {
    const first = state.queue[0]
    nextHtml = `<div class="after-next">Waiting for ${escapeHtml(first.guestName)}’s song</div>`
  }
  let buttons = ''
  if (opts.host) {
    if (after.kind === 'counting') {
      buttons =
        `<div class="actions">` +
        `<button type="button" data-act="hold" data-id="${idAttr}">Stay here</button>` +
        `<button type="button" data-act="continue" data-id="${idAttr}">Continue</button>` +
        `</div>`
    } else {
      const cls = after.kind === 'held' ? ' class="primary"' : ''
      buttons =
        `<div class="actions">` +
        `<button type="button"${cls} data-act="continue" data-id="${idAttr}">Continue</button>` +
        `</div>`
    }
  }
  return `${kicker}${songHtml}${nextHtml}${opts.hint}${buttons}`
}

// ── Live phone wiring ────────────────────────────────────────

const clock = createAfterClock()
let tickTimer = 0
let orbObserver: MutationObserver | null = null
let orbFallback = 0
let watchedOrb: Element | null = null

/** True while #scored-orb holds an orb whose count-up has not landed yet. */
export function isOrbCounting(orbBox: Element | null): boolean {
  const orb = orbBox === null ? null : orbBox.querySelector('.orb')
  return orb !== null && orb.className.indexOf('is-landed') === -1
}

export function stopOrbWatch(): void {
  if (orbObserver !== null) {
    orbObserver.disconnect()
    orbObserver = null
  }
  window.clearTimeout(orbFallback)
  orbFallback = 0
  watchedOrb = null
}

/** Calls `onLand` once the #scored bubble finishes its count-up so #now can
 * reveal the percentage without spoiling it early. */
export function watchOrbLand(orbBox: Element | null, onLand: () => void): void {
  const orb = orbBox === null ? null : orbBox.querySelector('.orb')
  if (orb === null || orb.className.indexOf('is-landed') !== -1) {
    stopOrbWatch()
    return
  }
  if (watchedOrb === orb) return
  stopOrbWatch()
  watchedOrb = orb
  const finish = (): void => {
    stopOrbWatch()
    onLand()
  }
  if (typeof MutationObserver === 'function') {
    orbObserver = new MutationObserver(() => {
      if (orb.className.indexOf('is-landed') !== -1) finish()
    })
    orbObserver.observe(orb, { attributes: true, attributeFilter: ['class'] })
  }
  // Safety net if the observer was not available.
  orbFallback = window.setTimeout(
    () => {
      if (orb.className.indexOf('is-landed') !== -1) finish()
    },
    Math.ceil(COUNT_SEC * 1000) + 400,
  )
}

export function followAfterClock(state: PublicState): number | null {
  return clock.follow(state, Date.now())
}

export function stopAfterCountdown(): void {
  window.clearTimeout(tickTimer)
  tickTimer = 0
}

/** Updates only #after-status once per second so tapping buttons never drops. */
export function syncAfterCountdown(state: PublicState): void {
  stopAfterCountdown()
  const after = state.after
  if (after?.kind !== 'counting') return
  const tick = (): void => {
    const current = phone.party?.after
    if (current?.kind !== 'counting' || current.itemId !== after.itemId) return
    const left = clock.left(Date.now())
    const el = document.getElementById('after-status')
    if (el !== null) el.textContent = afterKickerText(current, left)
    if (left === null || left <= 0) return
    const wait = (left % 1000 || 1000) + 25
    tickTimer = window.setTimeout(tick, wait)
  }
  const left = clock.left(Date.now())
  if (left !== null && left > 0) {
    tickTimer = window.setTimeout(tick, (left % 1000 || 1000) + 25)
  }
}

export function onAutoAdvanceTap(): void {
  const party = phone.party
  if (party === null || !isHost()) return
  phone.send({ t: 'autoAdvance', on: party.autoAdvance === false })
}

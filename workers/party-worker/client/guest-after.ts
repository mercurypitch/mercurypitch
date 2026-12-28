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
import { byId, escapeHtml, setHtml } from './common'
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
  if (after.replay === true) return 'Showing on TV'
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

/** Score and cheers text of the finished song, never showing 0% when unscored. */
function afterSummaryText(song: PublicPlayed, hideScore = false): string {
  const score = hideScore || song.score === null ? '' : `${song.score}%`
  const cheers = cheersOf(song)
  const clap = cheers === 0 ? '' : cheersLine(cheers)
  if (score === '' && clap === '') return ''
  const parts = score !== '' && clap !== '' ? `${score}, ${clap}` : score + clap
  return `·\u00a0${parts}`
}

function afterSummary(song: PublicPlayed, hideScore = false): string {
  const text = afterSummaryText(song, hideScore)
  return text === '' ? '' : ` <span class="now-meta">${text}</span>`
}

/** True when the room AND the connected TV support the between-songs controls. */
function canTvAfter(state: PublicState): boolean {
  if (state.autoAdvance === undefined) return false
  return state.tvAfter !== false
}

/** Host-only "Next song by itself" switch, hidden for guests, older rooms, and older TVs. */
export function autoAdvanceHtml(state: PublicState, host: boolean): string {
  if (!host || !canTvAfter(state)) return ''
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

function afterButtonsHtml(state: PublicState, host: boolean): string {
  const after = state.after
  if (!host || after === undefined) return ''
  const idAttr = escapeHtml(after.itemId)
  if (after.kind === 'counting') {
    return (
      `<div class="actions">` +
      `<button type="button" data-act="hold" data-id="${idAttr}">Stay here</button>` +
      `<button type="button" data-act="continue" data-id="${idAttr}">Continue</button>` +
      `</div>`
    )
  }
  const next = nextReadySong(state)
  const cls = after.kind === 'held' ? ' class="primary"' : ''
  const label = after.replay === true && next === null ? 'Close' : 'Continue'
  return (
    `<div class="actions">` +
    `<button type="button"${cls} data-act="continue" data-id="${idAttr}">${label}</button>` +
    `</div>`
  )
}

function afterNextInnerHtml(
  state: PublicState,
  isMine: (item: { guestId: string }) => boolean,
): string {
  const after = state.after
  if (after === undefined) return ''
  const next = nextReadySong(state)
  if (next !== null) {
    const who = isMine(next) ? 'You' : escapeHtml(next.guestName)
    return (
      `Next: <span class="after-next-who" ${inkAttr(next.guestId)}>${who}</span>, ` +
      `${escapeHtml(displayTitle(next.title))}`
    )
  }
  if (after.kind === 'waiting' && state.queue.length > 0) {
    const first = state.queue[0]
    return `Waiting for ${escapeHtml(first.guestName)}’s song`
  }
  return ''
}

/** Static shell for #now-main during a between-songs card: identical across
 * countdown ticks, cheers, and queue updates so host buttons are never rebuilt. */
export function afterShellHtml(state: PublicState, host: boolean): string {
  if (state.after === undefined) return ''
  return (
    `<div class="now-kicker"><span id="after-status"></span></div>` +
    `<div id="after-title" class="now-title" hidden></div>` +
    `<div id="after-who-row" class="now-who" hidden>` +
    `<span id="after-who"></span><span id="after-meta" class="now-meta"></span>` +
    `</div>` +
    `<div id="after-next" class="after-next" hidden></div>` +
    `<div id="after-hint" class="now-hint" hidden></div>` +
    `${afterButtonsHtml(state, host)}`
  )
}

/** Updates #now-main in place while a between-songs card stands, changing only
 * the text slots so tapping Stay here or Continue never drops on a state tick. */
export function renderAfterCard(
  state: PublicState,
  opts: AfterCardOptions,
): void {
  const after = state.after
  if (after === undefined) return
  setHtml('now-main', afterShellHtml(state, opts.host))
  byId('after-status').textContent = afterKickerText(after, opts.leftMs)

  const ended = endedSong(state)
  const titleEl = byId('after-title')
  const whoRowEl = byId('after-who-row')
  if (ended === null) {
    titleEl.hidden = true
    whoRowEl.hidden = true
  } else {
    titleEl.hidden = false
    titleEl.textContent = displayTitle(ended.title)
    whoRowEl.hidden = false
    byId('after-who').textContent = opts.isMine(ended) ? 'You' : ended.guestName
    const meta = afterSummaryText(ended, opts.hideScore)
    const metaEl = byId('after-meta')
    metaEl.hidden = meta === ''
    metaEl.textContent = meta === '' ? '' : ` ${meta}`
  }

  const nextInner = afterNextInnerHtml(state, opts.isMine)
  const nextEl = byId('after-next')
  nextEl.hidden = nextInner === ''
  if (nextEl.getAttribute('data-html') !== nextInner) {
    nextEl.setAttribute('data-html', nextInner)
    nextEl.innerHTML = nextInner
  }

  const hintEl = byId('after-hint')
  hintEl.hidden = opts.hint === ''
  hintEl.textContent = opts.hint
}

/** Inner HTML for #now-main while a between-songs card stands. */
export function afterCardHtml(
  state: PublicState,
  opts: AfterCardOptions,
): string {
  const after = state.after
  if (after === undefined) return ''
  const ended = endedSong(state)
  const kicker = `<div class="now-kicker"><span id="after-status">${afterKickerText(after, opts.leftMs)}</span></div>`
  const songHtml =
    ended === null
      ? ''
      : `<div class="now-title">${escapeHtml(displayTitle(ended.title))}</div>` +
        `<div class="now-who">${opts.isMine(ended) ? 'You' : escapeHtml(ended.guestName)}${afterSummary(ended, opts.hideScore)}</div>`
  const nextInner = afterNextInnerHtml(state, opts.isMine)
  const nextHtml =
    nextInner === '' ? '' : `<div class="after-next">${nextInner}</div>`
  return `${kicker}${songHtml}${nextHtml}${opts.hint}${afterButtonsHtml(state, opts.host)}`
}

const PLAYED_ICON_ATTRS =
  'viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"'
const ICON_PLAYED_MORE = `<svg class="more" ${PLAYED_ICON_ATTRS}><path d="M5 12h.01M12 12h.01M19 12h.01" /></svg>`
const ICON_PLAYED_AGAIN = `<svg ${PLAYED_ICON_ATTRS}><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" /></svg>`
const ICON_PLAYED_TV = `<svg ${PLAYED_ICON_ATTRS}><rect x="2" y="4" width="20" height="13" rx="2" /><path d="M8 21h8" /></svg>`

export interface PlayedRowOptions {
  readonly host: boolean
  readonly mine: boolean
  readonly canAgain: boolean
  readonly open: boolean
  readonly songHtml: string
}

function simplePlayedRowHtml(
  id: string,
  title: string,
  ended: PublicPlayed['ended'],
  opts: PlayedRowOptions,
): string {
  const [label, what] =
    ended === 'failed'
      ? ['Try again', `Try ${title} again`]
      : ['Again', `Sing ${title} again`]
  const again = opts.canAgain
    ? `<button type="button" class="again" data-act="again" data-id="${id}" aria-label="${what}">${ICON_PLAYED_AGAIN}${label}</button>`
    : ''
  return (
    `<li class="item${opts.mine ? ' is-mine' : ''}">` +
    `<div class="row">${opts.songHtml}${again}</div></li>`
  )
}

function playedActionsPanelHtml(
  state: PublicState,
  id: string,
  title: string,
  showing: boolean,
  canAgain: boolean,
): string {
  const againBtn = canAgain
    ? `<button type="button" data-act="again" data-id="${id}" aria-label="Sing ${title} again">${ICON_PLAYED_AGAIN}<span>Sing again</span></button>`
    : ''
  if (state.current !== null) {
    const why = '<p class="played-why">Available once this song finishes.</p>'
    const btns = againBtn === '' ? '' : `<div class="actions">${againBtn}</div>`
    return `<div class="played-actions">${why}${btns}</div>`
  }
  const tvBtn = showing
    ? `<button type="button" class="primary" data-act="continue" data-id="${id}">Close on TV</button>`
    : `<button type="button" class="primary" data-act="show-played" data-id="${id}">${ICON_PLAYED_TV}<span>Show on TV</span></button>`
  return `<div class="played-actions"><div class="actions">${tvBtn}${againBtn}</div></div>`
}

/** One row under "Played". For hosts on a sung song, tapping opens "Show on TV"
 * beside "Sing again" (or explains why it isn't offered while a song plays). */
export function playedRowHtml(
  state: PublicState,
  item: PublicPlayed,
  opts: PlayedRowOptions,
): string {
  const id = escapeHtml(item.id)
  const title = escapeHtml(displayTitle(item.title))
  if (!opts.host || !canTvAfter(state) || item.ended !== 'sung') {
    return simplePlayedRowHtml(id, title, item.ended, opts)
  }
  const showing = state.after?.itemId === item.id && state.after.replay === true
  const tag = showing ? '<span class="played-on-tv">On TV</span>' : ''
  const row =
    `<button type="button" class="row" data-act="open-played" data-id="${id}" aria-expanded="${String(opts.open)}">` +
    `${opts.songHtml}${tag}${ICON_PLAYED_MORE}</button>`
  const panel = opts.open
    ? playedActionsPanelHtml(state, id, title, showing, opts.canAgain)
    : ''
  return `<li class="item${opts.mine ? ' is-mine' : ''}${opts.open ? ' is-open' : ''}">${row}${panel}</li>`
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

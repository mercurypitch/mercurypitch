// ============================================================
// Party phone page — the stage card, the queue, what played, and who is here
// ============================================================
//
// A row is for reading: the song and who sings it. Tapping one this phone may
// change opens its actions, one row at a time.

import type { ClientMessage, PublicItem, PublicPlayed, PublicState, } from '../src/protocol'
import { sameMedia } from '../src/protocol'
import { bestOf, cheersLine, cheersOf, fansOf, playedNote, setList, setListLine, } from '../src/set-list'
import { displayTitle } from '../src/title-text'
import { byId, escapeHtml, setHtml, setText } from './common'
import { autoAdvanceHtml, endedSong, followAfterClock, isOrbCounting, onAutoAdvanceTap, playedRowHtml, renderAfterCard, stopAfterCountdown, stopOrbWatch, syncAfterCountdown, watchOrbLand, } from './guest-after'
import { assignPickerHtml, canAssign, ICON_ASSIGN, isSingingIt, nowAssignButtonHtml, queueAssignButtonHtml, } from './guest-assign'
import { holdsSong, noNotesHint, onLayoutTap, stageLayoutHtml, } from './guest-layout'
import { inkAttr, inkOf, namesHtml } from './guest-light'
import { micHtml, onMicTap, voiceIn } from './guest-mic'
import { onOriginalTap, originalButton, originalSlider, showLevel, } from './guest-original'
import { boardCardHtml, boardMessage, renderEndRow } from './guest-scoreboard'
import { followSongTime, hasSongTime, queueIn, showSongTime, SONG_AT, songWayHtml, turnIn, } from './guest-song-time'
import type { SongNews } from './guest-songs'
import { hasLibrarySource, hasSong, retry, slidingWindowSummary, transferProgress, tripNews, } from './guest-songs'
import { hidesTvPage, isHost, isMine, isUploader, phone } from './guest-state'
import { isFirst, myTurn } from './guest-turn'
import { onVideoLyricsTap, renderHostVideoLyrics } from './guest-video-lyrics'
import type { ScoreOrb } from './score-orb'
import { createScoreOrb } from './score-orb'
import type { ScoreSky } from './score-sky'
import { createScoreSky } from './score-sky'

const CONFIRM_MS = 3000
/** Rows the Played list shows, newest first. */
const PLAYED_ROWS = 8
/** How long this phone's own score stays up after its song. */
const SCORED_MS = 25000

const ICON_ATTRS =
  'viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"'
const ACT_ICON_ATTRS =
  'class="act-icon" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"'
const SRC_ICON_ATTRS =
  'class="src-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"'
const ICON_UP = `<svg ${ICON_ATTRS}><polyline points="18 15 12 9 6 15" /></svg>`
const ICON_DOWN = `<svg ${ICON_ATTRS}><polyline points="6 9 12 15 18 9" /></svg>`
const ICON_FIRST = `<svg ${ICON_ATTRS}><path d="M5 5h14" /><polyline points="18 15 12 9 6 15" /><path d="M12 9v11" /></svg>`
const ICON_MORE = `<svg class="more" ${ICON_ATTRS}><path d="M5 12h.01M12 12h.01M19 12h.01" /></svg>`
const ICON_BIN = `<svg ${ICON_ATTRS}><path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l.8 12.5h9.4L17.5 7M10.2 11v4.8M13.8 11v4.8" /></svg>`
const ICON_PAUSE = `<svg ${ACT_ICON_ATTRS}><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg>`
const ICON_PLAY = `<svg ${ACT_ICON_ATTRS}><polygon points="6 3 20 12 6 21 6 3" /></svg>`
const ICON_SKIP = `<svg ${ACT_ICON_ATTRS}><polygon points="5 4 15 12 5 20 5 4" /><line x1="19" y1="5" x2="19" y2="19" /></svg>`
const ICON_STAGE_UP = `<svg class="turn-icon" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v4" /></svg>`
const ICON_SRC_YT = `<svg ${SRC_ICON_ATTRS}><rect x="2" y="5" width="20" height="14" rx="3" /><polygon points="10 9 15 12 10 15 10 9" fill="currentColor" stroke="none" /></svg>`
const ICON_SRC_MP = `<svg ${SRC_ICON_ATTRS}><path d="M2 12c3.2-5 6.8-5 10 0s6.8 5 10 0" /></svg>`

let armed: { action: string; until: number } | null = null
let openRow: string | null = null
let assigningRow: string | null = null
let openPlayed: string | null = null
let buzzedFor: string | null = null
/** What has to stay readable while sparks fly behind it. */
const BEST_WORDS = ['gone-title', 'my-best-title', 'set-count', 'set-list']

/** Songs of mine this page has seen a score or cheers for, null until the
 * party's first state: one from before the page was opened is no news. */
let seenScores: string[] | null = null
let scored: { itemId: string; until: number } | null = null
let scoredOrb: ScoreOrb | null = null
let myBestOrb: ScoreOrb | null = null
let scoredSky: ScoreSky | null = null
let nightSky: ScoreSky | null = null

// ── Taps ─────────────────────────────────────────────────────

/** Two taps within 3 seconds, for the actions a stray tap would spoil. */
function confirmTap(action: string): boolean {
  if (isArmed(action)) {
    armed = null
    return true
  }
  armed = { action, until: Date.now() + CONFIRM_MS }
  window.setTimeout(() => {
    if (armed !== null && Date.now() >= armed.until) {
      armed = null
      renderParty()
    }
  }, CONFIRM_MS + 50)
  renderParty()
  return false
}

function isArmed(action: string): boolean {
  return armed !== null && armed.action === action && Date.now() < armed.until
}

/** The message a tap sends when it needs no second tap. */
function tapMessage(act: string, id: string): ClientMessage | null {
  if (act === 'next') return { t: 'playNext', itemId: id }
  if (act === 'up') return { t: 'move', itemId: id, by: -1 }
  if (act === 'down') return { t: 'move', itemId: id, by: 1 }
  if (act === 'again') return { t: 'again', itemId: id }
  if (act === 'host') return { t: 'makeHost', guestId: id }
  if (act === 'pause') return { t: 'pause', itemId: id }
  if (act === 'resume') return { t: 'resume', itemId: id }
  if (act === 'hold') return { t: 'hold', itemId: id }
  if (act === 'continue') return { t: 'continue', itemId: id }
  if (act === 'show-played') return { t: 'showPlayed', itemId: id }
  if (act === 'videos') return { t: 'videos', play: true }
  if (act === 'scoreboard') return boardMessage(id)
  return null
}

function handlePartyAction(
  act: string,
  id: string,
  button: Element,
  party: PublicState,
): void {
  switch (act) {
    case 'open':
      openMenu(id)
      return
    case 'assign-open':
      toggleAssign(id, party)
      return
    case 'assign':
      assignToGuest(id, button.getAttribute('data-guest') ?? '')
      return
    case 'open-played':
      openPlayedMenu(id)
      return
    case 'remove':
      askToRemove(id)
      return
    case 'mic':
      onMicTap()
      return
    case 'original':
      onOriginalTap()
      return
    case 'song-layout':
      onLayoutTap('song', button)
      return
    case 'party-layout':
      onLayoutTap('party', button)
      return
    case 'auto-advance':
      onAutoAdvanceTap()
      return
    case 'retry':
      retry(id)
      return
    case 'pick':
      byId('pick-song').click()
      return
    case 'skip':
      askToSkip(party.current)
      return
    case 'end':
      if (confirmTap('end')) phone.send({ t: 'end' })
      return
    default:
      onVideoLyricsTap(act, button)
  }
}

export function onPartyClick(event: Event): void {
  const target = event.target as HTMLElement | null
  const button = target === null ? null : target.closest('button[data-act]')
  leaveMenu(target)
  if (button === null || phone.party === null) return
  const act = button.getAttribute('data-act') ?? ''
  const id = button.getAttribute('data-id') ?? ''
  const message = tapMessage(act, id)
  if (message !== null) phone.send(message)
  else handlePartyAction(act, id, button, phone.party)
}

function askToSkip(current: PublicItem | null): void {
  if (current !== null && confirmTap(`skip:${current.id}`))
    phone.send({ t: 'skip', itemId: current.id })
}

function openMenu(itemId: string): void {
  openRow = openRow === itemId ? null : itemId
  assigningRow = null
  openPlayed = null
  armed = null
  renderParty()
  // The last row may stand at the screen's lower edge.
  const menu = byId('queue').querySelector('.menu')
  if (menu !== null) menu.scrollIntoView({ block: 'nearest' })
}

function toggleAssign(itemId: string, party: PublicState): void {
  if (!canAssign(party, isHost())) return
  const closing = assigningRow === itemId
  assigningRow = closing ? null : itemId
  openPlayed = null
  armed = null
  const inQueue = party.queue.some((item) => item.id === itemId)
  openRow = inQueue && !closing ? itemId : null
  renderParty()
  const picker = document.querySelector('.assign-menu, .assign-panel')
  if (picker !== null) picker.scrollIntoView({ block: 'nearest' })
}

function assignToGuest(itemId: string, guestId: string): void {
  if (itemId === '' || guestId === '') return
  assigningRow = null
  openRow = null
  phone.send({ t: 'assign', itemId, guestId })
  renderParty()
}

function openPlayedMenu(itemId: string): void {
  openPlayed = openPlayed === itemId ? null : itemId
  openRow = null
  assigningRow = null
  armed = null
  renderParty()
  const panel = byId('played').querySelector('.played-actions')
  if (panel !== null) panel.scrollIntoView({ block: 'nearest' })
}

function askToRemove(itemId: string): void {
  if (confirmTap(`remove:${itemId}`)) phone.send({ t: 'remove', itemId })
}

/** What leaves a menu open, or Remove red: up and down may be pressed again. */
const STAYS =
  '[data-act="open"], [data-act="assign-open"], [data-act="open-played"], [data-act="remove"], [data-act="up"], [data-act="down"]'

/** A tap anywhere else closes the menu and takes back a first tap on Remove. */
function leaveMenu(target: HTMLElement | null): void {
  const isAsking = armed !== null && armed.action.indexOf('remove:') === 0
  if (
    openRow === null &&
    assigningRow === null &&
    openPlayed === null &&
    !isAsking
  )
    return
  if (target !== null && target.closest(STAYS) !== null) return
  openRow = null
  assigningRow = null
  openPlayed = null
  if (isAsking) armed = null
  renderParty()
}

// ── On stage ─────────────────────────────────────────────────

/** Pause shows once the TV plays: before its OK press, or while its page is in
 * the background, there is nothing to pause. */
function playbackButtons(state: PublicState, current: PublicItem): string {
  // Whoever wants the song to go on would press what there is.
  if (state.tvOnline && state.tvBehind) return ''
  let pause = ''
  if (!state.tvOnline || state.tvReady) {
    const [act, icon, label] = state.paused
      ? ['resume', ICON_PLAY, 'Resume']
      : ['pause', ICON_PAUSE, 'Pause']
    pause = `<button type="button" data-act="${act}" data-id="${escapeHtml(current.id)}">${icon}<span>${label}</span></button>`
  }
  const skip = isArmed(`skip:${current.id}`) ? 'Tap again to skip' : 'Skip'
  return `<div class="actions">${pause}<button type="button" data-act="skip">${ICON_SKIP}<span>${skip}</span></button>${originalButton(state)}</div>${originalSlider(state)}`
}

function nowLabel(state: PublicState, mine: boolean): string {
  if (state.tvOnline && !state.tvReady)
    return mine ? 'You’re up first' : 'Up first'
  if (state.paused) return 'Paused'
  if (state.tvBehind) return mine ? 'You’re up' : 'Up now'
  return mine ? 'You’re on' : 'Now singing'
}

/** Why nothing plays, when that is up to the TV, or why it has no notes for
 * this song. A TV that is away keeps its last label; the pill says it is
 * offline. */
function nowHint(state: PublicState): string {
  // Then the card above says why, and what to do.
  if (!state.tvOnline || hidesTvPage()) return ''
  // Until someone presses OK on the TV, the first song only waits there.
  if (!state.tvReady && state.current !== null)
    return 'Waiting for OK on the TV'
  return state.tvBehind
    ? 'The TV is showing something else. Go back to the party there.'
    : noNotesHint(state, isHost())
}

function renderPartySetting(state: PublicState): void {
  const box = byId('now-party')
  const html = autoAdvanceHtml(state, isHost())
  box.hidden = html === ''
  setHtml('now-party', html)
}

function shouldHideAfterScore(
  ended: PublicPlayed | null,
  orbBox: HTMLElement,
): boolean {
  return (
    ended !== null &&
    ended.score !== null &&
    scored?.itemId === ended.id &&
    isOrbCounting(orbBox)
  )
}

function renderNowAfter(
  now: HTMLElement,
  state: PublicState,
  why: string,
): void {
  const after = state.after
  if (after === undefined) return
  const leftMs = followAfterClock(state)
  const ended = endedSong(state)
  const kindClass = after.kind === 'counting' ? ' is-counting' : ' is-held'
  now.className = `card now is-after${kindClass}`
  if (ended !== null) now.style.setProperty('--singer', inkOf(ended.guestId))
  else now.style.removeProperty('--singer')
  const orbBox = byId('scored-orb')
  const hideScore = shouldHideAfterScore(ended, orbBox)
  renderAfterCard(state, {
    host: isHost(),
    isMine,
    leftMs,
    hint: why,
    hideScore,
  })
  if (hideScore) {
    watchOrbLand(orbBox, () => {
      if (phone.party !== null) renderNow(phone.party)
    })
  } else {
    stopOrbWatch()
  }
  renderHostVideoLyrics(state)
  renderPartySetting(state)
  syncAfterCountdown(state)
}

/** The free stage, or what stands in its place: `html` with a kicker. */
function renderNowIdle(
  now: HTMLElement,
  state: PublicState,
  hint: string,
  html = '',
): void {
  now.className = 'card now'
  now.style.removeProperty('--singer')
  const line = state.history.length === 0 ? 'Nobody yet' : 'The stage is free'
  setHtml(
    'now-main',
    html !== ''
      ? html
      : `<div class="now-kicker">On stage</div><div class="now-title">${line}</div>${hint}`,
  )
  renderHostVideoLyrics(state)
  renderPartySetting(state)
}

function renderNowSinging(
  now: HTMLElement,
  state: PublicState,
  current: PublicItem,
  why: string,
  hint: string,
): void {
  const mine = isMine(current)
  const singing = isSingingIt(current, state)
  const still = why !== '' || state.paused
  const isTimed = hasSongTime(state)
  now.className = `card now${isTimed ? ' is-timed' : ''}${singing ? ' is-mine' : ''}${still ? ' is-paused' : ''}`
  now.style.setProperty('--singer', inkOf(current.guestId))
  const eq = still
    ? ''
    : '<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>'
  const host = isHost()
  // The singer may pause or skip their own song, a host any.
  const buttons = mine || host ? playbackButtons(state, current) : ''
  const layout = stageLayoutHtml(state, current, host)
  const assignOpen =
    canAssign(state, host) &&
    !(state.tvOnline && state.tvBehind) &&
    assigningRow === current.id
  const assignBtn = nowAssignButtonHtml(state, current, host, assignOpen)
  const assignPanel = assignOpen
    ? assignPickerHtml(state, current, 'panel')
    : ''
  const whoCls = assignBtn === '' ? 'now-who' : 'now-who now-who-row'
  const whoNameHtml =
    current.unassigned === true
      ? '<span class="now-who-name is-unassigned">Unassigned</span>'
      : `<span class="now-who-name">${singing ? 'You' : escapeHtml(current.guestName)}</span>`
  setHtml(
    'now-main',
    `<div class="now-kicker">${eq}${nowLabel(state, singing)}${isTimed ? SONG_AT : ''}</div>` +
      `<div class="now-title">${escapeHtml(displayTitle(current.title))}</div>` +
      `<div class="${whoCls}">${whoNameHtml}${assignBtn}</div>${isTimed ? songWayHtml(state) : ''}${assignPanel}${hint}${state.tvOnline ? micHtml(current) : ''}${buttons}${layout}`,
  )
  renderHostVideoLyrics(state)
  renderPartySetting(state)
  showLevel()
}

function renderNow(state: PublicState): void {
  const now = byId('now')
  const current = state.current
  const why = nowHint(state)
  const hint = why === '' ? '' : `<div class="now-hint">${why}</div>`
  if (state.scoreboard !== undefined) {
    stopAfterCountdown()
    stopOrbWatch()
    renderNowIdle(now, state, '', boardCardHtml(isHost(), hint))
    return
  }
  if (current === null && state.after !== undefined) {
    renderNowAfter(now, state, why)
    return
  }
  stopAfterCountdown()
  stopOrbWatch()
  if (current === null) renderNowIdle(now, state, hint)
  else
    renderNowSinging(now, state, current, holdsSong(why, state, isHost()), hint)
}

const orbIn = (id: string): HTMLElement =>
  byId(id).firstElementChild as HTMLElement

/** My song just ended: how the TV heard me, and the others' cheers. */
function renderScored(state: PublicState): void {
  const mine = state.history.filter(
    (item) => (item.score !== null || cheersOf(item) > 0) && isMine(item),
  )
  const seen = seenScores
  const fresh =
    seen === null
      ? undefined
      : mine.filter((item) => seen.indexOf(item.id) === -1)[0]
  seenScores = mine.map((item) => item.id)
  if (fresh !== undefined) {
    scored = { itemId: fresh.id, until: Date.now() + SCORED_MS }
    window.setTimeout(renderParty, SCORED_MS + 50)
  }
  if (scoredOrb === null) scoredOrb = createScoreOrb(byId('scored-orb'))
  if (scoredSky === null) scoredSky = createScoreSky(byId('scored-sky'))
  if (scored !== null && Date.now() >= scored.until) scored = null
  // As it is now: the cheers go on after the song.
  const item = mine.filter(({ id }) => id === scored?.itemId)[0]
  byId('scored').hidden = item === undefined
  if (item !== undefined) {
    const cheers = cheersOf(item)
    byId('scored').className =
      item.score === null ? 'card scored is-cheered' : 'card scored'
    setText('scored-title', displayTitle(item.title))
    setHtml(
      'scored-cheers',
      cheers === 0
        ? ''
        : `<b>${cheersLine(cheers)}</b> from ${namesHtml(fansOf([item], state.guests))}`,
    )
  }
  if (item === undefined || item.score === null) {
    scoredOrb.clear()
    scoredSky.clear()
    return
  }
  const { score } = item
  scoredOrb.show(item.id, score)
  scoredSky.play(item.id, {
    scene: 'card',
    orb: orbIn('scored-orb'),
    score,
    print: voiceIn(item.id),
    quiet: [byId('scored-song')],
  })
}

// ── Queue ────────────────────────────────────────────────────

function renderMyTurn(state: PublicState): void {
  const { line, next, top } = myTurn(state.current, state.queue)
  const stranded =
    topNews(top) === null
      ? (state.queue.find(
          (item) => isSender(item) && myNews(item)?.isTrouble === true,
        ) ?? null)
      : null
  const news = topNews(top ?? stranded)
  const isTrouble = news !== null && news.isTrouble
  // What is wrong comes first. Then whose turn it is can wait.
  if (isTrouble) {
    setText('my-turn', news.line)
  } else if (next !== null && line !== '') {
    setHtml(
      'my-turn',
      `<span class="my-turn-label">${ICON_STAGE_UP}<span>${escapeHtml(line)}${turnIn(state)}</span></span>` +
        `<span class="my-turn-song">${escapeHtml(displayTitle(next.title))}</span>`,
    )
  } else {
    setText('my-turn', line)
  }
  byId('my-next').className =
    `my-next${next !== null || news !== null ? ' is-next' : ''}${isTrouble ? ' is-trouble' : ''}`
  setHtml('my-trip', isTrouble ? newsHtml(news, '') : newsHtml(news))
  // Not the time to add one more: something else is to be done first, or it
  // couldn't play either.
  document.body.classList.toggle(
    'has-trouble',
    (news !== null && news.button !== null) ||
      state.queue.some(({ arrival }) => arrival === 'refused'),
  )
  if (next !== null) buzzOnce(state, next)
}

/** When my song really is the next one, and I'm not singing already. */
function buzzOnce({ current, queue }: PublicState, next: PublicItem): void {
  const isOn = current !== null && isMine(current)
  if (isOn || !isFirst(queue, next) || buzzedFor === next.id) return
  buzzedFor = next.id
  if (typeof navigator.vibrate === 'function') navigator.vibrate(200)
}

interface News extends SongNews {
  /** What this phone can do about it. */
  button: { act: string; label: string; id: string } | null
}

/** At the top of the page: what keeps my song. */
function topNews(mine: PublicItem | null): News | null {
  if (hidesTvPage())
    return {
      line: 'This phone is the TV right now',
      help: `Open <strong>${escapeHtml(window.location.host)}/tv</strong> on a TV or a computer.`,
      isTrouble: true,
      button: null,
    }
  return mine === null ? null : (myNews(mine) ?? videosNews(mine))
}

/** Beside a song, or with its first line up in the card. */
function newsHtml(news: News | null, line = news?.line ?? ''): string {
  if (news === null) return ''
  const { help, button, isTrouble } = news
  const isTop = line === ''
  const parts = [
    line === '' ? '' : `<span class="trip-line">${line}</span>`,
    help === '' ? '' : `<span>${help}</span>`,
    button === null
      ? ''
      : `<button type="button"${isTop ? ' class="primary"' : ''} data-act="${button.act}" data-id="${escapeHtml(button.id)}">${button.label}</button>`,
  ].join('')
  if (parts === '') return ''
  return `<div class="trip${isTrouble ? ' is-trouble' : ''}">${parts}</div>`
}

/** Removes a song with the second tap: a stray one would lose its place. */
function removeButton({ id, title }: PublicItem, isInMenu: boolean): string {
  const isAsking = isArmed(`remove:${id}`)
  const label = isAsking
    ? 'Tap again to remove'
    : `Remove ${displayTitle(title)}`
  const words = isInMenu || isAsking ? '<span>Remove</span>' : ''
  return `<button type="button" class="${isInMenu ? '' : 'bin'}${isAsking ? ' is-armed' : ''}" data-act="remove" data-id="${escapeHtml(id)}" aria-label="${escapeHtml(label)}">${ICON_BIN}${words}</button>`
}

/** What a host can do with a song that waits, in a menu at its row's dots. */
function rowMenu(
  state: PublicState,
  item: PublicItem,
  index: number,
  count: number,
): string {
  if (assigningRow === item.id && canAssign(state, isHost())) {
    return assignPickerHtml(state, item, 'menu')
  }
  const id = escapeHtml(item.id)
  const entry = (act: string, icon: string, label: string): string =>
    `<button type="button" data-act="${act}" data-id="${id}">${icon}<span>${label}</span></button>`
  const first = index > 0 ? entry('next', ICON_FIRST, 'Play next') : ''
  const up = index > 0 ? entry('up', ICON_UP, 'Move up') : ''
  const down = index < count - 1 ? entry('down', ICON_DOWN, 'Move down') : ''
  const assign = canAssign(state, isHost())
    ? entry('assign-open', ICON_ASSIGN, 'Assign')
    : ''
  return `<div class="menu">${first}${up}${down}${assign}${removeButton(item, true)}</div>`
}

function songText(
  item: PublicItem,
  note: string,
  state: PublicState | null = phone.party,
): string {
  const src = item.media.kind === 'youtube' ? ICON_SRC_YT : ICON_SRC_MP
  const whoHtml =
    item.unassigned === true
      ? '<span class="name is-unassigned">Unassigned</span>'
      : `<span class="name" ${inkAttr(item.guestId)}>${isSingingIt(item, state) ? 'You' : escapeHtml(item.guestName)}</span>`
  return (
    `<span class="meta"><span class="title">${escapeHtml(displayTitle(item.title))}</span>` +
    `<span class="who">${whoHtml}${src}${note}</span></span>`
  )
}

/** YouTube plays nothing on the TV. Whoever waits for it, or a host, can have
 * the TV try again. */
function videosNews(item: PublicItem): News | null {
  const { party } = phone
  if (!mayTryVideos(item) || party === null) return null
  const othersPlay = party.tvOnline && !party.tvBehind
  return {
    line: 'YouTube won’t play on the TV right now',
    help: othersPlay ? 'MercuryPitch songs still play.' : '',
    isTrouble: true,
    // A TV that is away would know nothing of it when it comes back.
    button: party.tvOnline
      ? { act: 'videos', label: 'Try again', id: item.id }
      : null,
  }
}

const mayTryVideos = (item: PublicItem): boolean =>
  item.arrival === 'refused' && (isMine(item) || isHost())

/** True when this phone sends the song file to the TV. */
const isSender = (item: PublicItem): boolean => isUploader(item)

/** A song that can't play yet: what the others see beside the name. */
function arrivalNote(item: PublicItem): string {
  if (item.arrival === 'refused') return ' · Waiting for YouTube'
  if (item.arrival === 'here' || isSender(item)) return ''
  return item.arrival === 'coming' ? ' · On its way' : ' · Not here yet'
}

/** What only its sender sees: how far it is, or what to do about it. */
function myNews(item: PublicItem): News | null {
  const news = isSender(item) ? tripNews(item) : null
  if (news === null) return null
  const { id } = item
  let button: News['button'] = null
  if (
    item.arrival === 'missing' &&
    !hasSong(item.media.id) &&
    !hasLibrarySource(item.media.id)
  )
    button = { act: 'pick', label: 'Pick it again', id }
  else if (news.isTrouble) button = { act: 'retry', label: 'Try again', id }
  return { ...news, button }
}

function progressBarHtml(item: PublicItem): string {
  const progress = transferProgress(item)
  if (progress === null || progress <= 0 || progress >= 1) return ''
  return `<span class="q-bar" style="width:${Math.round(progress * 100)}%" aria-hidden="true"></span>`
}

function queueRow(
  state: PublicState,
  item: PublicItem,
  index: number,
  queue: PublicItem[],
): string {
  const mine = isMine(item)
  const isOnTop = myTurn(null, queue).top === item
  const isFirst = queue.filter(mayTryVideos)[0] === item
  const trip = isOnTop
    ? ''
    : newsHtml(myNews(item) ?? (isFirst ? videosNews(item) : null))
  const text = `<span class="pos">${index + 1}</span>${songText(item, arrivalNote(item) || queueIn(queue, item), state)}`
  const host = isHost()
  // With one song waiting and no other guests, or a guest's own, there is only Remove.
  const hasMenu = host && (queue.length > 1 || canAssign(state, host))
  const isOpen = hasMenu && openRow === item.id
  const quickAssign = queueAssignButtonHtml(state, item, host)
  const bin = mine || host ? removeButton(item, false) : ''
  const trailing = quickAssign === '' ? ICON_MORE : ''
  const row = hasMenu
    ? `<div class="row-wrap"><button type="button" class="row" data-act="open" data-id="${escapeHtml(item.id)}" aria-expanded="${isOpen}">${text}${trailing}</button>${quickAssign}</div>`
    : `<div class="row">${text}${bin}</div>`
  const bar = progressBarHtml(item)
  return (
    `<li class="item${mine ? ' is-mine' : ''}${isOpen ? ' is-open' : ''}">${row}${trip}${bar}` +
    `${isOpen ? rowMenu(state, item, index, queue.length) : ''}</li>`
  )
}

function renderQueue(state: PublicState): void {
  const queue = state.queue
  setHtml(
    'queue',
    queue.length === 0
      ? '<li class="empty">No songs waiting</li>'
      : queue
          .map((item, index) => queueRow(state, item, index, queue))
          .join(''),
  )
  const noteEl = document.getElementById('queue-window-note')
  if (noteEl !== null) {
    const summary = slidingWindowSummary()
    noteEl.hidden = summary === ''
    noteEl.textContent = summary
  }
}

// ── Played ───────────────────────────────────────────────────

/** The host may bring back any song that played; a guest their own. A song
 * already on stage or waiting has nothing to bring back. */
function canSingAgain(state: PublicState, item: PublicPlayed): boolean {
  if (!isHost() && !isMine(item)) return false
  const live = state.current === null ? [] : [state.current]
  return !live
    .concat(state.queue)
    .some((song) => sameMedia(song.media, item.media))
}

function renderPlayed(state: PublicState): void {
  const host = isHost()
  const rows = state.history.slice(0, PLAYED_ROWS).map((item) =>
    playedRowHtml(state, item, {
      host,
      mine: isMine(item),
      canAgain: canSingAgain(state, item),
      open: host && openPlayed === item.id,
      songHtml: songText(item, playedNote(item)),
    }),
  )
  byId('played-section').hidden = rows.length === 0
  setHtml('played', rows.join(''))
}

// ── People ───────────────────────────────────────────────────

function renderPeople(state: PublicState): void {
  const here = state.guests.filter((guest) => guest.online)
  setText(
    'people-count',
    here.length === 1 ? 'Just you' : `${here.length} here`,
  )
  const host = isHost()
  const rows = here.map((guest) => {
    const role = guest.isHost ? '<span class="tag">Host</span>' : ''
    const share =
      host && !guest.isHost
        ? `<button type="button" data-act="host" data-id="${escapeHtml(guest.id)}">Make host</button>`
        : ''
    const name = guest.id === phone.guestId ? 'You' : escapeHtml(guest.name)
    const dot = `<i class="guest-dot" style="background:${inkOf(guest.id)}" aria-hidden="true"></i>`
    return `<li>${dot}<span class="name" ${inkAttr(guest.id)}>${name}</span>${role}${share}</li>`
  })
  setHtml('people', rows.join(''))
  renderEndRow(state, host, isArmed('end'))
}

/** After the party: who sang what, and this phone's best. */
export function renderSetList(): void {
  const songs = setList(phone.party)
  setText('gone-title', songs.length === 0 ? 'Party over' : 'Good night')
  const best = bestOf(songs.filter(isMine))
  if (myBestOrb === null) myBestOrb = createScoreOrb(byId('my-best-orb'))
  byId('my-best').hidden = best === null
  byId('night-sky').hidden = best === null
  if (best !== null) {
    setText('my-best-title', displayTitle(best.title))
    myBestOrb.show(best.id, best.score)
    if (nightSky === null) nightSky = createScoreSky(byId('night-sky'))
    nightSky.play(best.id, {
      scene: 'best',
      orb: orbIn('my-best-orb'),
      score: best.score,
      print: voiceIn(best.id),
      quiet: BEST_WORDS.map((id) => byId(id)),
    })
  }
  setText('set-count', setListLine(songs))
  setHtml(
    'set-list',
    songs
      .map(
        (item) =>
          `<li class="item${isMine(item) ? ' is-mine' : ''}"><div class="row">${songText(item, playedNote(item))}</div></li>`,
      )
      .join(''),
  )
}

export function renderParty(): void {
  const state = phone.party
  if (state === null) return
  followSongTime(state)
  renderMyTurn(state)
  renderScored(state)
  renderNow(state)
  renderQueue(state)
  renderPlayed(state)
  renderPeople(state)
  showSongTime()
}

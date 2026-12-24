// ============================================================
// Party phone page — the stage card, the queue, what played, and who is here
// ============================================================
//
// A row is for reading: the song and who sings it. Tapping one this phone may
// change opens its actions, one row at a time.

import type { ClientMessage, PublicItem, PublicPlayed, PublicState, } from '../src/protocol'
import { bestOf, cheersLine, cheersOf, setList, setListLine, } from '../src/set-list'
import { isSameSong } from '../src/song-key'
import { displayTitle } from '../src/title-text'
import { byId, escapeHtml, setHtml, setText } from './common'
import { keyRow, keys } from './guest-key-row'
import { micHtml, onMicTap, voiceIn } from './guest-mic'
import { asWanted, hasSong, isStranded, retry, tripText } from './guest-songs'
import { hidesTvPage, isHost, isMine, phone } from './guest-state'
import { myTurn } from './guest-turn'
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
const ICON_UP = `<svg ${ICON_ATTRS}><polyline points="18 15 12 9 6 15" /></svg>`
const ICON_DOWN = `<svg ${ICON_ATTRS}><polyline points="6 9 12 15 18 9" /></svg>`
const ICON_MORE = `<svg class="more" ${ICON_ATTRS}><path d="M5 12h.01M12 12h.01M19 12h.01" /></svg>`
const ICON_AGAIN = `<svg ${ICON_ATTRS}><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" /></svg>`

let armed: { action: string; until: number } | null = null
let openRow: string | null = null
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
  if (act === 'remove') return { t: 'remove', itemId: id }
  if (act === 'next') return { t: 'playNext', itemId: id }
  if (act === 'up') return { t: 'move', itemId: id, by: -1 }
  if (act === 'down') return { t: 'move', itemId: id, by: 1 }
  if (act === 'again') return { t: 'again', itemId: id }
  if (act === 'host') return { t: 'makeHost', guestId: id }
  if (act === 'pause') return { t: 'pause', itemId: id }
  if (act === 'resume') return { t: 'resume', itemId: id }
  if (act === 'videos') return { t: 'videos', play: true }
  return null
}

export function onPartyClick(event: Event): void {
  const target = event.target as HTMLElement | null
  const button = target === null ? null : target.closest('button[data-act]')
  if (button === null || phone.party === null) return
  const act = button.getAttribute('data-act') ?? ''
  const id = button.getAttribute('data-id') ?? ''
  const message = tapMessage(act, id)
  const current = phone.party.current
  if (message !== null) phone.send(message)
  else if (act === 'open') {
    openRow = openRow === id ? null : id
    renderParty()
  } else if (act === 'lower' || act === 'higher')
    tapKey(id, act === 'lower' ? -1 : 1)
  else if (act === 'mic') onMicTap()
  else if (act === 'retry') retry(id)
  else if (act === 'pick') byId('pick-song').click()
  else if (act === 'skip' && current !== null) {
    if (confirmTap(`skip:${current.id}`))
      phone.send({ t: 'skip', itemId: current.id })
  } else if (act === 'end' && confirmTap('end')) phone.send({ t: 'end' })
}

function tapKey(itemId: string, by: number): void {
  if (phone.party === null) return
  const { current, queue } = phone.party
  for (const item of current === null ? queue : [current, ...queue])
    if (item.id === itemId) keys.tap(item, by)
}

// ── On stage ─────────────────────────────────────────────────

/** Pause shows once the TV plays: before its OK press, or while its page is in
 * the background, there is nothing to pause. */
function playbackButtons(state: PublicState, current: PublicItem): string {
  let pause = ''
  if (!state.tvOnline || (state.tvReady && !state.tvBehind)) {
    const [act, label] = state.paused
      ? ['resume', 'Resume']
      : ['pause', 'Pause']
    pause = `<button type="button" data-act="${act}" data-id="${escapeHtml(current.id)}">${label}</button>`
  }
  const skip = isArmed(`skip:${current.id}`) ? 'Tap again to skip' : 'Skip'
  return `<div class="actions">${pause}<button type="button" data-act="skip">${skip}</button></div>`
}

function nowLabel(state: PublicState, mine: boolean): string {
  if (state.tvOnline && !state.tvReady)
    return mine ? 'You’re up first' : 'Up first'
  if (state.paused) return 'Paused'
  if (state.tvBehind) return mine ? 'You’re up' : 'Up now'
  return mine ? 'You’re on' : 'Now singing'
}

/** Why nothing plays, when that is up to the TV. A TV that is away keeps its
 * last label; the pill says it is offline. */
function nowHint(state: PublicState): string {
  // Then the card above says why, and what to do.
  if (!state.tvOnline || hidesTvPage()) return ''
  // Until someone presses OK on the TV, the first song only waits there.
  if (!state.tvReady && state.current !== null)
    return 'Waiting for OK on the TV'
  return state.tvBehind ? 'Nothing plays until the TV page is on screen' : ''
}

function renderNow(state: PublicState): void {
  const now = byId('now')
  const current = state.current
  const why = nowHint(state)
  const hint = why === '' ? '' : `<div class="now-hint">${why}</div>`
  if (current === null) {
    now.className = 'card now'
    const line = state.history.length === 0 ? 'Nobody yet' : 'The stage is free'
    setHtml(
      'now',
      `<div class="now-kicker">On stage</div><div class="now-title">${line}</div>${hint}`,
    )
    return
  }
  const mine = isMine(current)
  const still = why !== '' || state.paused
  now.className = `card now${mine ? ' is-mine' : ''}${still ? ' is-paused' : ''}`
  const eq = still
    ? ''
    : '<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>'
  // The singer may pause or skip their own song, a host any.
  const buttons = mine || isHost() ? playbackButtons(state, current) : ''
  setHtml(
    'now',
    `<div class="now-kicker">${eq}${nowLabel(state, mine)}</div>` +
      `<div class="now-title">${escapeHtml(displayTitle(current.title))}</div>` +
      `<div class="now-who">${mine ? 'You' : escapeHtml(current.guestName)}</div>${hint}${state.tvOnline ? micHtml(current) : ''}${keyRow(current)}${tripRow(current)}${buttons}`,
  )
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
    setText('scored-cheers', cheers === 0 ? '' : cheersLine(cheers))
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
  setText('my-turn', line)
  const isCard = top !== null || hidesTvPage()
  byId('my-next').className = isCard ? 'my-next is-next' : 'my-next'
  setHtml('my-trip', topRow(top))
  const isOn = state.current !== null && isMine(state.current)
  if (next !== null && !isOn && buzzedFor !== next.id) {
    buzzedFor = next.id
    if (typeof navigator.vibrate === 'function') navigator.vibrate(200)
  }
}

/** At the top of the page: what keeps my song. */
function topRow(mine: PublicItem | null): string {
  if (hidesTvPage())
    return `<div class="trip"><span>The TV page was opened in this browser, and a hidden tab can’t play. Open <strong>${escapeHtml(window.location.host)}/tv</strong> on a TV or a computer.</span></div>`
  return mine === null ? '' : tripRow(mine) + videosRow(mine)
}

function moveButton(direction: 'up' | 'down', itemId: string): string {
  const label = direction === 'up' ? 'Move up' : 'Move down'
  const icon = direction === 'up' ? ICON_UP : ICON_DOWN
  return `<button type="button" class="icon-btn" data-act="${direction}" data-id="${escapeHtml(itemId)}" aria-label="${label}" title="${label}">${icon}</button>`
}

function rowActions(item: PublicItem, index: number, count: number): string {
  const id = escapeHtml(item.id)
  let buttons = ''
  if (isHost()) {
    if (index > 0) buttons += moveButton('up', item.id)
    if (index < count - 1) buttons += moveButton('down', item.id)
    if (index > 0)
      buttons += `<button type="button" data-act="next" data-id="${id}">Play next</button>`
  }
  return `${keyRow(item)}<div class="actions">${buttons}<button type="button" data-act="remove" data-id="${id}">Remove</button></div>`
}

function songText(item: PublicItem, note: string): string {
  return (
    `<span class="meta"><span class="title">${escapeHtml(displayTitle(item.title))}</span>` +
    `<span class="who">${isMine(item) ? 'You' : escapeHtml(item.guestName)}${note}</span></span>`
  )
}

/** YouTube plays nothing on the TV. Whoever waits for it, or a host, can have
 * the TV try again. */
function videosRow(item: PublicItem): string {
  const { party } = phone
  if (!mayTryVideos(item) || party === null) return ''
  const others =
    party.tvOnline && !party.tvBehind ? ' MercuryPitch songs still play.' : ''
  // A TV that is away would know nothing of it when it comes back.
  const button = party.tvOnline
    ? '<button type="button" data-act="videos">Try again</button>'
    : ''
  return `<div class="trip"><span>YouTube won’t play on the TV right now.${others}</span>${button}</div>`
}

const mayTryVideos = (item: PublicItem): boolean =>
  item.arrival === 'refused' && (isMine(item) || isHost())

/** A song that can't play yet: what the others see beside the name. */
function arrivalNote(item: PublicItem): string {
  if (item.arrival === 'refused') return ' · Waits for YouTube'
  if (item.arrival === 'here' || isMine(item)) return ''
  return item.arrival === 'coming' ? ' · On its way' : ' · Not here yet'
}

/** What only its singer sees: how far it is, or what to do about it. */
function tripRow(shown: PublicItem): string {
  if (!isMine(shown)) return ''
  const key = keys.line(shown)
  if (key !== '') return `<div class="trip"><span>${key}</span></div>`
  const item = asWanted(shown)
  if (item.arrival === 'here' || item.arrival === 'refused') return ''
  const id = escapeHtml(item.id)
  let button = ''
  if (item.arrival === 'missing' && !hasSong(item.media.id))
    button = `<button type="button" data-act="pick" data-id="${id}">Pick it again</button>`
  else if (isStranded(item))
    button = `<button type="button" data-act="retry" data-id="${id}">Try again</button>`
  return `<div class="trip"><span>${tripText(item)}</span>${button}</div>`
}

function queueRow(
  item: PublicItem,
  index: number,
  queue: PublicItem[],
): string {
  const mine = isMine(item)
  const isOnTop = myTurn(null, queue).top === item
  const isFirst = queue.filter(mayTryVideos)[0] === item
  const trip = isOnTop ? '' : tripRow(item) + (isFirst ? videosRow(item) : '')
  const text = `<span class="pos">${index + 1}</span>${songText(item, arrivalNote(item))}`
  const mayChange = mine || isHost()
  const isOpen = mayChange && openRow === item.id
  const row = mayChange
    ? `<button type="button" class="row" data-act="open" data-id="${escapeHtml(item.id)}" aria-expanded="${isOpen}">${text}${ICON_MORE}</button>`
    : `<div class="row">${text}</div>`
  return (
    `<li class="item${mine ? ' is-mine' : ''}${isOpen ? ' is-open' : ''}">${row}${trip}` +
    `${isOpen ? rowActions(item, index, queue.length) : ''}</li>`
  )
}

function renderQueue(state: PublicState): void {
  const queue = state.queue
  setHtml(
    'queue',
    queue.length === 0
      ? '<li class="empty">No songs waiting</li>'
      : queue.map(queueRow).join(''),
  )
}

// ── Played ───────────────────────────────────────────────────

/** The host may bring back any song that played; a guest their own. A song
 * already on stage or waiting has nothing to bring back. */
function canSingAgain(state: PublicState, item: PublicPlayed): boolean {
  if (item.ended === 'failed') return false
  if (!isHost() && !isMine(item)) return false
  const live = state.current === null ? [] : [state.current]
  return !live
    .concat(state.queue)
    .some((song) => isSameSong(song.media, item.media))
}

function playedNote(item: PublicPlayed): string {
  if (item.ended === 'skipped') return ' · Skipped'
  if (item.ended === 'failed') return ' · Couldn’t play here'
  const score = item.score === null ? '' : ` · ${item.score}% of the notes`
  const cheers = cheersOf(item)
  return cheers === 0 ? score : `${score} · ${cheersLine(cheers)}`
}

function renderPlayed(state: PublicState): void {
  const rows = state.history.slice(0, PLAYED_ROWS).map((item) => {
    const title = escapeHtml(displayTitle(item.title))
    const again = canSingAgain(state, item)
      ? `<button type="button" class="again" data-act="again" data-id="${escapeHtml(item.id)}" aria-label="Sing ${title} again">${ICON_AGAIN}Again</button>`
      : ''
    return (
      `<li class="item${isMine(item) ? ' is-mine' : ''}">` +
      `<div class="row">${songText(item, playedNote(item))}${again}</div></li>`
    )
  })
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
    return `<li><span class="name">${name}</span>${role}${share}</li>`
  })
  setHtml('people', rows.join(''))
  const end = byId('end')
  end.hidden = !host
  end.textContent = isArmed('end') ? 'Tap again to end the party' : 'End party'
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
  renderMyTurn(state)
  renderScored(state)
  renderNow(state)
  renderQueue(state)
  renderPlayed(state)
  renderPeople(state)
}

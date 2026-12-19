// ============================================================
// Party phone page — join, add YouTube songs, watch the queue, host controls
// ============================================================
//
// One page for every phone. /P/<code> joins as a guest; /H/<code>/<token>
// (the small code on the TV) keeps the host token on this phone and then
// drops it from the address bar.

import type { ClientMessage, ErrorCode, LogLine, PublicItem, PublicPlayed, PublicState, ServerMessage, } from '../src/protocol'
import { ERROR_TEXT } from '../src/protocol'
import { displayTitle } from '../src/title-text'
import { looksLikeLink, parseYouTubeVideoId } from '../src/youtube-id'
import type { PartyConnection } from './common'
import { byId, connectParty, escapeHtml, formatCode, randomHex, setText, store, } from './common'

type Section = 'join' | 'name' | 'party' | 'gone'

const SECRET_KEY = 'mp-party-secret'
const NAME_KEY = 'mp-party-name'
const CODE_PATTERN = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/
const CONFIRM_MS = 3000
/** Rows the Played list shows, newest first. */
const PLAYED_ROWS = 8
const ICON_ATTRS =
  'viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"'
const CHEVRON_UP = `<svg ${ICON_ATTRS}><polyline points="18 15 12 9 6 15" /></svg>`
const CHEVRON_DOWN = `<svg ${ICON_ATTRS}><polyline points="6 9 12 15 18 9" /></svg>`

let code: string | null = null
let hostToken = ''
let connection: PartyConnection | null = null
let party: PublicState | null = null
let myGuestId: string | null = null
let isHost = false
let online = false
let wasOnline = false
let nextReq = 1
let pendingReq = 0
let armed: { action: string; until: number } | null = null
let buzzedFor: string | null = null

function hostKey(partyCode: string): string {
  return `mp-party-host-${partyCode}`
}

function normalizeCode(raw: string): string | null {
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, '')
  return CODE_PATTERN.test(cleaned) ? cleaned : null
}

function mySecret(): string {
  let secret = store.get(SECRET_KEY)
  if (secret === null || secret.length < 16) {
    secret = randomHex(16)
    store.set(SECRET_KEY, secret)
  }
  return secret
}

function myName(): string {
  return (store.get(NAME_KEY) ?? '').trim()
}

function show(section: Section): void {
  const sections: Section[] = ['join', 'name', 'party', 'gone']
  for (const name of sections) byId(name).hidden = name !== section
  // The connection pill belongs to the party screen only.
  byId('conn').hidden = section !== 'party'
  if (section !== 'party') byId('top').className = 'top'
}

function showGone(text: string): void {
  show('gone')
  setText('gone-text', text)
}

function setStatus(text: string, isError: boolean): void {
  const status = byId('add-status')
  status.textContent = text
  status.className = isError ? 'status is-error' : 'status'
}

// ── Joining ──────────────────────────────────────────────────

function joinByCode(): void {
  const typed = byId<HTMLInputElement>('join-code').value
  const wanted = normalizeCode(typed)
  const error = byId('join-error')
  if (wanted === null) {
    error.textContent = 'A party code has 8 letters and digits, like ABCD-2345.'
    return
  }
  error.textContent = ''
  fetch(`/api/party/${wanted}`)
    .then((response) => {
      if (response.ok) window.location.href = `/P/${wanted}`
      else
        error.textContent = 'No party with that code. Check the code on the TV.'
    })
    .catch(() => {
      error.textContent =
        'Can’t reach the party. Is this phone on the same Wi-Fi as the TV?'
    })
}

function saveName(): void {
  const input = byId<HTMLInputElement>('name-input')
  const name = input.value.trim()
  if (name === '') {
    input.focus()
    return
  }
  store.set(NAME_KEY, name)
  if (connection !== null) {
    connection.send({ t: 'rename', name })
    show('party')
    renderMe()
    return
  }
  enterParty()
}

function enterParty(): void {
  if (code === null) return
  show('party')
  setText('party-code', formatCode(code))
  renderMe()
  renderAddButton()
  const partyCode = code
  connection = connectParty(partyCode, {
    onOpen,
    onMessage,
    onStatus: (isOnline) => {
      online = isOnline
      renderStatus()
    },
    onGone: (closeCode) => {
      showGone(
        closeCode === 4403
          ? ERROR_TEXT.party_full
          : 'This party is over. To join another, scan the code on its TV.',
      )
    },
  })
}

function onOpen(): void {
  connection?.send({
    t: 'hello',
    role: 'guest',
    secret: mySecret(),
    name: myName(),
    hostToken: hostToken === '' ? undefined : hostToken,
  })
}

function onMessage(message: ServerMessage): void {
  if (message.t === 'welcome') {
    myGuestId = message.guestId
    isHost = message.isHost
    render()
    renderTvLog()
  } else if (message.t === 'state') {
    party = message.s
    if (party.status === 'ended')
      showGone('The host ended the party. Thanks for singing.')
    else render()
  } else if (message.t === 'result') {
    if (message.req !== pendingReq) return
    pendingReq = 0
    if (message.ok) {
      byId<HTMLInputElement>('add-input').value = ''
      setStatus(`Added “${message.title}”.`, false)
    } else {
      setStatus(ERROR_TEXT[message.error], true)
    }
    renderAddButton()
  } else if (message.t === 'error') {
    onError(message.error)
  } else if (message.t === 'log') {
    addTvLog(message.lines)
  }
}

// ── TV log (spike probe) ─────────────────────────────────────

const TV_LOG_LINES = 120
const tvLog: LogLine[] = []

function addTvLog(lines: LogLine[]): void {
  for (const line of lines) tvLog.push(line)
  if (tvLog.length > TV_LOG_LINES) tvLog.splice(0, tvLog.length - TV_LOG_LINES)
  renderTvLog()
}

function clock(at: number): string {
  const date = new Date(at)
  const pad = (n: number): string => (n < 10 ? `0${n}` : String(n))
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

/** Newest line first, so the latest player state is on top. */
function renderTvLog(): void {
  const panel = byId('tvlog')
  panel.hidden = !isHost
  if (!isHost) return
  byId('tvlog-count').textContent =
    tvLog.length === 1 ? '1 line' : `${tvLog.length} lines`
  byId('tvlog-lines').textContent = tvLog
    .slice()
    .reverse()
    .map((line) => `${clock(line.at)}  ${line.text}`)
    .join('\n')
}

function onError(error: ErrorCode): void {
  if (error === 'party_full' || error === 'ended' || error === 'bad_token') {
    showGone(ERROR_TEXT[error])
    return
  }
  setStatus(ERROR_TEXT[error], true)
}

// ── Adding songs ─────────────────────────────────────────────

function openYouTubeSearch(query: string): void {
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${query} karaoke`)}`
  window.open(url, '_blank')
  // Empty the field, so the link pasted on the way back is all it holds and
  // goes straight in.
  byId<HTMLInputElement>('add-input').value = ''
  renderAddButton()
  setStatus(
    'Copy a karaoke version’s link in YouTube, then paste it here.',
    false,
  )
}

function submitAdd(): void {
  const input = byId<HTMLInputElement>('add-input')
  const value = input.value.trim()
  if (value === '' || pendingReq !== 0) return
  if (!looksLikeLink(value)) {
    openYouTubeSearch(value)
    return
  }
  if (parseYouTubeVideoId(value) === null) {
    setStatus(ERROR_TEXT.bad_link, true)
    return
  }
  const req = nextReq
  nextReq += 1
  if (connection === null || !connection.send({ t: 'add', text: value, req })) {
    setStatus('Not connected yet. Try again in a second.', true)
    return
  }
  pendingReq = req
  setStatus('Adding…', false)
  renderAddButton()
}

function renderAddButton(): void {
  const value = byId<HTMLInputElement>('add-input').value.trim()
  const button = byId<HTMLButtonElement>('add-button')
  button.textContent = value !== '' && !looksLikeLink(value) ? 'Search' : 'Add'
  button.disabled = value === '' || pendingReq !== 0
}

// ── Controls ─────────────────────────────────────────────────

/** Two taps within 3 seconds, for the actions a stray tap would spoil. */
function confirmTap(action: string): boolean {
  const now = Date.now()
  if (armed !== null && armed.action === action && now < armed.until) {
    armed = null
    return true
  }
  armed = { action, until: now + CONFIRM_MS }
  window.setTimeout(() => {
    if (armed !== null && Date.now() >= armed.until) {
      armed = null
      render()
    }
  }, CONFIRM_MS + 50)
  render()
  return false
}

function isArmed(action: string): boolean {
  return armed !== null && armed.action === action && Date.now() < armed.until
}

/** The message a tap sends when it needs no second tap. */
function tapMessage(act: string, itemId: string): ClientMessage | null {
  if (act === 'remove') return { t: 'remove', itemId }
  if (act === 'next') return { t: 'playNext', itemId }
  if (act === 'up') return { t: 'move', itemId, by: -1 }
  if (act === 'down') return { t: 'move', itemId, by: 1 }
  if (act === 'again') return { t: 'again', itemId }
  if (act === 'pause') return { t: 'pause' }
  if (act === 'resume') return { t: 'resume' }
  return null
}

function onControlClick(event: Event): void {
  const target = event.target as HTMLElement | null
  const button =
    target === null
      ? null
      : (target.closest('button[data-act]') as HTMLElement | null)
  if (button === null || party === null) return
  const act = button.getAttribute('data-act') ?? ''
  const message = tapMessage(act, button.getAttribute('data-id') ?? '')
  const current = party.current
  if (message !== null) connection?.send(message)
  else if (act === 'skip' && current !== null) {
    if (confirmTap(`skip:${current.id}`))
      connection?.send({ t: 'skip', itemId: current.id })
  } else if (act === 'end') {
    if (confirmTap('end')) connection?.send({ t: 'end' })
  }
}

// ── Rendering ────────────────────────────────────────────────

function renderMe(): void {
  setText('me-name', myName() === '' ? 'Guest' : myName())
}

// The header's state class drives the mark's waterline (brand.css): steady
// when connected, flowing while connecting, grey while the TV is away.
function renderStatus(): void {
  if (online) wasOnline = true
  let state = 'is-online'
  let text = 'Connected'
  if (!online) {
    state = 'is-waiting'
    text = wasOnline ? 'Reconnecting' : 'Connecting'
  } else if (party !== null && !party.tvOnline) {
    state = 'is-off'
    text = 'TV offline'
  }
  byId('top').className = `top ${state}`
  setText('conn-text', text)
}

/** Pause shows once the TV plays: before its OK press there is nothing to pause. */
function playbackButtons(current: PublicItem, canPause: boolean): string {
  const paused = party !== null && party.paused
  let pause = ''
  if (canPause) {
    pause = paused
      ? '<button type="button" data-act="resume">Resume</button>'
      : '<button type="button" data-act="pause">Pause</button>'
  }
  const skipLabel = isArmed(`skip:${current.id}`)
    ? 'Tap again to skip'
    : 'Skip song'
  return `${pause}<button type="button" data-act="skip">${skipLabel}</button>`
}

function renderNow(state: PublicState): void {
  const now = byId('now')
  const current = state.current
  if (current === null) {
    now.className = 'card now'
    const line =
      state.history.length === 0
        ? 'Nobody yet. Add a song.'
        : 'The stage is free. Add a song.'
    now.innerHTML = `<div class="now-kicker">On stage</div><div class="now-title">${line}</div>`
    return
  }
  renderOnStage(now, state, current)
}

function nowLabel(mine: boolean, waiting: boolean, paused: boolean): string {
  if (waiting) return mine ? 'You’re up first' : 'Up first'
  if (paused) return 'Paused'
  return mine ? 'You’re on' : 'Now singing'
}

function renderOnStage(
  now: HTMLElement,
  state: PublicState,
  current: PublicItem,
): void {
  const mine = current.guestId === myGuestId
  // Until someone presses OK on the TV, the first song only waits there.
  // A TV that is away keeps its last label; the pill says it is offline.
  const waiting = state.tvOnline && !state.tvReady
  const still = waiting || state.paused
  const label = nowLabel(mine, waiting, state.paused)
  // The singer may pause or skip their own song; the host gets these below.
  const controls =
    mine && !isHost
      ? `<div class="actions">${playbackButtons(current, !waiting)}</div>`
      : ''
  now.className = `card now${mine ? ' is-mine' : ''}${still ? ' is-paused' : ''}`
  const eq = still
    ? ''
    : '<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>'
  const hint = waiting
    ? '<div class="now-hint">Starts when someone presses OK on the TV.</div>'
    : ''
  now.innerHTML =
    `<div class="now-kicker">${eq}${label}</div>` +
    `<div class="now-title">${escapeHtml(displayTitle(current.title))}</div>` +
    `<div class="now-who">${mine ? 'You' : escapeHtml(current.guestName)}</div>${hint}${controls}`
}

function renderHost(state: PublicState): void {
  const host = byId('host')
  host.hidden = !isHost
  if (!isHost) return
  const current = state.current
  const endLabel = isArmed('end') ? 'Tap again to end' : 'End party'
  host.innerHTML = `<div class="card-title">Host controls</div><div class="actions">${
    current === null
      ? ''
      : playbackButtons(current, !state.tvOnline || state.tvReady)
  }<button type="button" data-act="end" class="danger">${endLabel}</button></div>`
}

/** The line under the add card. Quiet while your own song is on stage. */
function myTurnText(firstMine: number, onStage: boolean): string {
  if (firstMine === -1) return ''
  if (firstMine > 0) return `Your next song is number ${firstMine + 1} in line.`
  return onStage
    ? 'Your next song comes right after this one.'
    : 'You’re up next. Get ready.'
}

function renderQueue(state: PublicState): void {
  const queue = state.queue
  const rows = queue.map((item, index) => {
    const mine = item.guestId === myGuestId
    const next =
      isHost && index > 0
        ? `<button type="button" data-act="next" data-id="${escapeHtml(item.id)}">Play next</button>`
        : ''
    const moves = isHost
      ? `${index > 0 ? moveButton('up', item.id) : ''}${index < queue.length - 1 ? moveButton('down', item.id) : ''}`
      : ''
    const remove =
      mine || isHost
        ? `<button type="button" data-act="remove" data-id="${escapeHtml(item.id)}">Remove</button>`
        : ''
    return (
      `<li class="${mine ? 'item is-mine' : 'item'}"><span class="pos">${index + 1}</span>` +
      `<div class="meta"><div class="title">${escapeHtml(displayTitle(item.title))}</div>` +
      `<div class="who">${mine ? 'You' : escapeHtml(item.guestName)}</div></div>` +
      `<div class="actions">${moves}${next}${remove}</div></li>`
    )
  })
  const empty = state.history.some(canSingAgain)
    ? 'No songs waiting. Add one, or sing one again from Played.'
    : 'No songs waiting.'
  byId('queue').innerHTML =
    rows.length === 0 ? `<li class="empty">${empty}</li>` : rows.join('')
  const firstMine = queue.findIndex((item) => item.guestId === myGuestId)
  const onStage = state.current !== null && state.current.guestId === myGuestId
  setText('my-turn', myTurnText(firstMine, onStage))
  const upNext = queue[0]
  if (
    firstMine === 0 &&
    !onStage &&
    upNext !== undefined &&
    buzzedFor !== upNext.id
  ) {
    buzzedFor = upNext.id
    if (typeof navigator.vibrate === 'function') navigator.vibrate(200)
  }
}

function moveButton(direction: 'up' | 'down', itemId: string): string {
  const label = direction === 'up' ? 'Move up' : 'Move down'
  const icon = direction === 'up' ? CHEVRON_UP : CHEVRON_DOWN
  return `<button type="button" class="icon-btn" data-act="${direction}" data-id="${escapeHtml(itemId)}" aria-label="${label}" title="${label}">${icon}</button>`
}

/** The host may bring back any song that played; a guest their own. A song
 * already on stage or waiting has nothing to bring back. */
function canSingAgain(item: PublicPlayed): boolean {
  if (item.ended === 'failed' || party === null) return false
  if (!isHost && item.guestId !== myGuestId) return false
  const live = party.current === null ? [] : [party.current]
  return !live.concat(party.queue).some((song) => song.videoId === item.videoId)
}

function playedNote(item: PublicPlayed): string {
  if (item.ended === 'skipped') return ' · Skipped'
  if (item.ended === 'failed') return ' · Couldn’t play here'
  return ''
}

function renderPlayed(state: PublicState): void {
  const rows = state.history.slice(0, PLAYED_ROWS).map((item) => {
    const mine = item.guestId === myGuestId
    const again = canSingAgain(item)
      ? `<button type="button" data-act="again" data-id="${escapeHtml(item.id)}">Sing again</button>`
      : ''
    return (
      `<li class="${mine ? 'item is-mine' : 'item'}">` +
      `<div class="meta"><div class="title">${escapeHtml(displayTitle(item.title))}</div>` +
      `<div class="who">${mine ? 'You' : escapeHtml(item.guestName)}${playedNote(item)}</div></div>` +
      `<div class="actions">${again}</div></li>`
    )
  })
  byId('played-section').hidden = rows.length === 0
  byId('played').innerHTML = rows.join('')
}

function render(): void {
  renderStatus()
  renderMe()
  if (party === null) return
  renderNow(party)
  renderHost(party)
  renderQueue(party)
  renderPlayed(party)
}

function bind(): void {
  byId('join-form').addEventListener('submit', (event) => {
    event.preventDefault()
    joinByCode()
  })
  byId('name-form').addEventListener('submit', (event) => {
    event.preventDefault()
    saveName()
  })
  byId('add-form').addEventListener('submit', (event) => {
    event.preventDefault()
    submitAdd()
  })
  const input = byId<HTMLInputElement>('add-input')
  input.addEventListener('input', () => {
    // A new value makes the last result stale.
    if (pendingReq === 0) setStatus('', false)
    renderAddButton()
  })
  // A pasted YouTube link goes straight in: one less tap.
  input.addEventListener('paste', () => {
    window.setTimeout(() => {
      renderAddButton()
      if (
        looksLikeLink(input.value) &&
        parseYouTubeVideoId(input.value) !== null
      )
        submitAdd()
    }, 0)
  })
  byId('party').addEventListener('click', onControlClick)
  byId('rename').addEventListener('click', () => {
    byId<HTMLInputElement>('name-input').value = myName()
    show('name')
  })
}

function boot(): void {
  bind()
  const path = window.location.pathname
  const hostLink = /^\/H\/([A-Za-z0-9-]+)\/([A-Za-z0-9]+)\/?$/.exec(path)
  const guestLink = /^\/P\/([A-Za-z0-9-]+)\/?$/.exec(path)
  if (hostLink !== null) {
    code = normalizeCode(hostLink[1] ?? '')
    if (code !== null) {
      store.set(hostKey(code), hostLink[2] ?? '')
      window.history.replaceState(null, '', `/P/${code}`)
    }
  } else if (guestLink !== null) {
    code = normalizeCode(guestLink[1] ?? '')
  }
  if (code === null) {
    show('join')
    return
  }
  hostToken = store.get(hostKey(code)) ?? ''
  if (myName() === '') {
    show('name')
    return
  }
  enterParty()
}

boot()

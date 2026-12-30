// ============================================================
// Party phone page — join, add songs, watch the queue, run the party
// ============================================================
//
// One page for every phone. /P/<code> joins; the first phone in hosts.
// /H/<code>/<token> (the TV's host code) keeps the host token on this phone
// and then drops it from the address bar.

import { canScanQr, openQrScanner } from '../../party-shared/client/qr-scan'
import { forgetRecentRoom, probeLiveRecentRooms, rememberRecentRoom, renderRecentRoomsHtml, } from '../../party-shared/client/recent-rooms'
import { resolveRoomJoin } from '../../party-shared/client/room-lookup'
import { applyPartyTheme, initPartyTheme, mountThemeSwitcher, } from '../../party-shared/client/themes'
import type { PartyThemeId } from '../../party-shared/src/themes'
import type { ErrorCode, LogLine, PublicState, ServerMessage, } from '../src/protocol'
import { ERROR_TEXT } from '../src/protocol'
import type { PartyConnection } from './common'
import { byId, connectParty, formatCode, randomHex, setText, store, } from './common'
import { bindAdd, onAddLost, onAddRefused, onAddResult, renderAdd, } from './guest-add'
import { bindCheer, renderCheer } from './guest-cheer'
import { inkOf, setName } from './guest-light'
import { bindMic, followMic, hasMicrophone, onVoiceAnswer, onVoiceRelay, } from './guest-mic'
import { onSlide, onSlideEnd, onSlideStart } from './guest-original'
import { bindSongs, bringBack, isCutOff, mySongIds, onAnswer, onWant, refreshAccount, sendAgain, } from './guest-songs'
import { isHost, phone } from './guest-state'
import { bindVideoLyrics } from './guest-video-lyrics'
import { onPartyClick, renderParty, renderSetList } from './guest-view'

type Section = 'join' | 'name' | 'party' | 'gone'

const SECRET_KEY = 'mp-party-secret'
const NAME_KEY = 'mp-party-name'
const CODE_PATTERN = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/

let code: string | null = null
let hostToken = ''
let connection: PartyConnection | null = null
let online = false
let wasOnline = false
/** Let in just now, and hasn't seen the queue yet. */
let justIn = false
let copyTimer = 0
let lastRoomTheme: PartyThemeId | null = null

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
  document.body.classList.toggle('in-party', section === 'party')
  if (section !== 'party') byId('top').className = 'top'
}

function showGone(text: string): void {
  if (code !== null) forgetRecentRoom(code)
  followMic()
  show('gone')
  setText('gone-text', text)
  renderSetList()
}

function refreshRecentRooms(): void {
  void probeLiveRecentRooms().then((found) => {
    const el = document.getElementById('recent-rooms')
    if (el === null) return
    const html = renderRecentRoomsHtml(found, 'en')
    el.hidden = html === ''
    el.innerHTML = html
  })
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
  void resolveRoomJoin(wanted, 'party').then((result) => {
    if (result.kind === 'found') {
      window.location.href = result.url
    } else if (result.kind === 'offline') {
      error.textContent =
        'Can’t reach the party. Is this phone on the same Wi-Fi as the TV?'
    } else {
      error.textContent = 'No party with that code. Check the code on the TV.'
    }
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
    phone.send({ t: 'rename', name })
    show('party')
    render()
    return
  }
  enterParty()
}

function enterParty(): void {
  if (code === null) return
  show('party')
  setText('party-code', formatCode(code))
  connection = connectParty(code, {
    onOpen,
    onMessage,
    onStatus: (isOnline) => {
      online = isOnline
      if (!isOnline) onAddLost()
      renderHeader()
    },
    onGone: (closeCode) => {
      showGone(
        closeCode === 4403
          ? ERROR_TEXT.party_full
          : 'This party is over. To join another, scan the code on its TV.',
      )
    },
  })
  phone.send = connection.send
  render()
}

function onOpen(): void {
  phone.send({
    t: 'hello',
    role: 'guest',
    secret: mySecret(),
    name: myName(),
    hostToken: hostToken === '' ? undefined : hostToken,
    songIds: mySongIds(),
    canMic: hasMicrophone(),
  })
}

function onMessage(message: ServerMessage): void {
  if (message.t === 'welcome') {
    if (code !== null) rememberRecentRoom({ kind: 'party', code })
    phone.guestId = message.guestId
    phone.api = message.api
    refreshAccount()
    justIn = true
    render()
  } else if (message.t === 'state') onState(message.s)
  else if (message.t === 'result') onAddResult(message)
  else if (message.t === 'want')
    onWant(message.itemId, message.songId, message.servers, message.n)
  else if (message.t === 'signal')
    onAnswer(message.itemId, message.sdp, message.n)
  else if (message.t === 'voice')
    onVoiceAnswer(message.itemId, message.sdp, message.n)
  else if (message.t === 'voiceRelay')
    onVoiceRelay(message.itemId, message.servers)
  else if (message.t === 'error') onError(message.error)
  else if (message.t === 'log') addTvLog(message.lines)
}

function onState(party: PublicState): void {
  phone.party = party
  if (party.theme !== undefined && party.theme !== lastRoomTheme) {
    lastRoomTheme = party.theme
    applyPartyTheme(party.theme, true)
  }
  if (party.status === 'ended') {
    showGone(party.history.length === 0 ? 'The host ended it.' : '')
    return
  }
  render()
  if (justIn) sendAgain()
  justIn = false
}

function onError(error: ErrorCode): void {
  if (error === 'party_full' || error === 'ended' || error === 'bad_token') {
    showGone(ERROR_TEXT[error])
    return
  }
  onAddRefused(ERROR_TEXT[error])
}

// ── TV log, while the TV runs with ?debug=1 ──────────────────

const TV_LOG_LINES = 120
const tvLog: LogLine[] = []
let tvLogCopyTimer = 0
let tvLogShowAll = false

function clock(at: number): string {
  const date = new Date(at)
  const pad = (n: number): string => (n < 10 ? `0${n}` : String(n))
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

const isPlaybackHeartbeat = (text: string): boolean => /^t=\d/.test(text)

function visibleTvLog(): LogLine[] {
  return tvLogShowAll
    ? tvLog
    : tvLog.filter((line) => !isPlaybackHeartbeat(line.text))
}

function formatTvLog(): string {
  return visibleTvLog()
    .slice()
    .reverse()
    .map((line) => `${clock(line.at)}  ${line.text}`)
    .join('\n')
}

function hasLogSelection(pre: HTMLElement): boolean {
  const sel = window.getSelection?.()
  if (sel === null || sel === undefined || sel.isCollapsed) return false
  return (
    (sel.anchorNode !== null && pre.contains(sel.anchorNode)) ||
    (sel.focusNode !== null && pre.contains(sel.focusNode))
  )
}

function renderTvLog(force = false): void {
  const shown = visibleTvLog()
  setText(
    'tvlog-count',
    shown.length === 1 ? '1 line' : `${shown.length} lines`,
  )
  const focusBtn = byId('tvlog-filter-focus')
  const allBtn = byId('tvlog-filter-all')
  focusBtn.classList.toggle('is-on', !tvLogShowAll)
  focusBtn.setAttribute('aria-pressed', String(!tvLogShowAll))
  allBtn.classList.toggle('is-on', tvLogShowAll)
  allBtn.setAttribute('aria-pressed', String(tvLogShowAll))
  const pre = byId('tvlog-lines')
  if (force || !hasLogSelection(pre)) pre.textContent = formatTvLog()
}

/** Newest line first, so the latest player state is on top. */
function addTvLog(lines: LogLine[]): void {
  for (const line of lines) tvLog.push(line)
  if (tvLog.length > TV_LOG_LINES) tvLog.splice(0, tvLog.length - TV_LOG_LINES)
  byId('tvlog').hidden = false
  renderTvLog()
}

function copyTvLog(): void {
  const text = formatTvLog()
  if (text === '') return
  const markCopied = (): void => {
    const btn = byId('tvlog-copy')
    btn.textContent = 'Copied'
    window.clearTimeout(tvLogCopyTimer)
    tvLogCopyTimer = window.setTimeout(() => {
      btn.textContent = 'Copy log'
    }, 1800)
  }
  void copyPlainText(text).then((ok) => {
    if (ok) markCopied()
  })
}

// ── Page ─────────────────────────────────────────────────────

// The header's state class drives the mark's waterline (brand.css): steady
// when connected, flowing while connecting, grey while the TV is away.
function renderHeader(): void {
  if (online) wasOnline = true
  let state = 'is-online'
  let text = 'Connected'
  if (!online) {
    state = 'is-waiting'
    text = wasOnline ? 'Reconnecting' : 'Connecting'
  } else if (phone.party !== null && !phone.party.tvOnline) {
    state = 'is-off'
    text = 'TV offline'
  } else if (isCutOff()) {
    // The card below says what is wrong.
    state = 'is-off'
    text = ''
  }
  byId('top').className = `top ${state}`
  setText('conn-text', text)
}

function render(): void {
  renderHeader()
  followMic()
  const guestName = myName() === '' ? 'Guest' : myName()
  const myId = phone.guestId ?? ''
  setName('me-name', { guestId: myId, guestName })
  byId('me-dot').style.background = inkOf(myId)
  byId('me-host').hidden = !isHost()
  renderParty()
  renderCheer()
  renderAdd()
  bringBack()
}

function showCopied(): void {
  const el = byId('conn-copied')
  el.hidden = false
  byId('conn').classList.add('is-copied')
  window.clearTimeout(copyTimer)
  copyTimer = window.setTimeout(() => {
    el.hidden = true
    byId('conn').classList.remove('is-copied')
  }, 1800)
}

function copyJoinLink(): void {
  if (code === null) return
  const url = `${window.location.origin}/P/${code}`
  const share = navigator.share as
    | ((data: ShareData) => Promise<void>)
    | undefined
  if (typeof share === 'function') {
    void share.call(navigator, { title: 'Karaoke party', url }).catch(() => {
      void copyText(url)
    })
    return
  }
  void copyText(url)
}

function copyPlainText(text: string): Promise<boolean> {
  const clip = navigator.clipboard as Clipboard | undefined
  if (clip !== undefined && typeof clip.writeText === 'function') {
    return clip
      .writeText(text)
      .then(() => true)
      .catch(() => copyFallback(text))
  }
  return Promise.resolve(copyFallback(text))
}

function copyFallback(text: string): boolean {
  try {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(area)
    return ok
  } catch {
    return false
  }
}

function copyText(text: string): Promise<void> {
  return copyPlainText(text).then((ok) => {
    if (ok) showCopied()
  })
}

function bind(): void {
  byId('join-form').addEventListener('submit', (event) => {
    event.preventDefault()
    joinByCode()
  })
  const scanBtn = byId('scan-qr')
  scanBtn.hidden = !canScanQr()
  scanBtn.addEventListener('click', () => {
    openQrScanner({
      decoderUrl: '/party/build/qr-decoder.js',
      copy: {
        title: 'Scan TV QR code',
        hint: 'Point your camera at the QR code on the TV.',
        close: 'Close',
        denied:
          'Camera permission was blocked. Enter the code by hand instead.',
        unavailable:
          'Camera isn’t available here. Enter the code by hand instead.',
        wrongQr: 'That isn’t a MercuryPitch party code. Aim at the TV QR.',
      },
      onResult: (target) => {
        if (target.kind === 'url') {
          window.location.href = target.url
        } else {
          byId<HTMLInputElement>('join-code').value = formatCode(target.code)
          joinByCode()
        }
      },
    })
  })
  byId('name-form').addEventListener('submit', (event) => {
    event.preventDefault()
    saveName()
  })
  bindAdd()
  bindSongs(render)
  bindMic(render)
  bindVideoLyrics(render)
  bindCheer()
  const partyEl = byId('party')
  partyEl.addEventListener('click', onPartyClick)
  partyEl.addEventListener('input', onSlide)
  partyEl.addEventListener('change', onSlideEnd)
  partyEl.addEventListener('pointerdown', onSlideStart)
  partyEl.addEventListener('touchstart', onSlideStart, { passive: true })
  window.addEventListener('pointerup', onSlideEnd)
  window.addEventListener('pointercancel', onSlideEnd)
  window.addEventListener('touchend', onSlideEnd)
  window.addEventListener('touchcancel', onSlideEnd)
  byId('tvlog-filter-focus').addEventListener('click', () => {
    tvLogShowAll = false
    renderTvLog(true)
  })
  byId('tvlog-filter-all').addEventListener('click', () => {
    tvLogShowAll = true
    renderTvLog(true)
  })
  byId('tvlog-copy').addEventListener('click', copyTvLog)
  byId('conn').addEventListener('click', copyJoinLink)
  byId('rename').addEventListener('click', () => {
    byId<HTMLInputElement>('name-input').value = myName()
    show('name')
  })
}

function boot(): void {
  initPartyTheme()
  mountThemeSwitcher(byId('btn-theme'), (theme) => {
    if (isHost()) {
      lastRoomTheme = theme
      phone.send({ t: 'setTheme', theme })
    }
  })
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
    setText('tv-address', `${window.location.host}/tv`)
    show('join')
    refreshRecentRooms()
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

// ============================================================
// Party TV page — the stage: join codes, the queue and the YouTube player
// ============================================================
//
// Runs in the TV's own browser (LG webOS, Samsung Tizen), so it is driven by
// a remote: OK, the arrows and a few media keys. A pointer click (LG Magic
// Remote) works too. The first OK press unlocks sound, because browsers
// block audible autoplay until the page gets a key press or a click.
//
// Nothing is ever drawn over the YouTube player: the queue sits beside it
// and messages use the line below it.

import { renderSVG } from 'uqr'
import type { PublicItem, PublicState, ServerMessage } from '../src/protocol'
import { displayTitle } from '../src/title-text'
import type { PartyConnection } from './common'
import { byId, connectParty, escapeHtml, formatCode, setText, store, } from './common'

interface TvSession {
  code: string
  tvToken: string
  hostToken: string
}

type Screen =
  | 'loading'
  | 'welcome'
  | 'idle'
  | 'intro'
  | 'playing'
  | 'ended'
  | 'error'

const SESSION_KEY = 'mp-party-tv'
const INTRO_MS = 6000
const SKIP_CONFIRM_MS = 3000
const STALL_MS = 12000
/** Spike probe: how often the TV reports its player state. */
const PROBE_MS = 2000
const NOTICE_MS = 8000
const QUEUE_ROWS = 6

// keyCode values: browsers on both TV platforms still report them.
const KEY = {
  ok: 13,
  up: 38,
  right: 39,
  down: 40,
  play: 415,
  pause: 19,
  playPause: 179,
  playPauseTizen: 10252,
  fastForward: 417,
  nextTrack: 176,
}

// YouTube player states.
const ENDED = 0
const PLAYING = 1
const PAUSED = 2

let session: TvSession | null = null
let connection: PartyConnection | null = null
let party: PublicState | null = null
let online = false
let wasOnline = false
let started = false
let gone = false
let failedToStart = false
let wide = false
let youTubeMissing = false

let player: YT.Player | null = null
let playerReady = false
/** The song in the player, once its intro is over. */
let loadedId: string | null = null
/** The song whose intro card is up. */
let introId: string | null = null
let introEndsAt = 0
let introTimer = 0
let stallTimer = 0
let stalled = false
let lastPaused = false
/** What the page last told the player, so a pause from the TV itself can be told apart. */
let commanded: 'play' | 'pause' | null = null
let probeTimer = 0
let probeKeepAwake: boolean | null = null
let skipArmedUntil = 0
let skipTimer = 0
let seenFirstState = false
let shownNoticeId = 0
let noticeText = ''
let noticeTimer = 0

const keepAwakeWanted = window.location.search.indexOf('awake=0') === -1

function currentItem(): PublicItem | null {
  return party !== null && party.status === 'open' ? party.current : null
}

function screen(): Screen {
  if (failedToStart) return 'error'
  if (gone || (party !== null && party.status === 'ended')) return 'ended'
  if (session === null) return 'loading'
  if (!started) return 'welcome'
  const current = currentItem()
  if (current === null) return 'idle'
  return loadedId === current.id ? 'playing' : 'intro'
}

// ── Party session ────────────────────────────────────────────

function readSession(): TvSession | null {
  const raw = store.get(SESSION_KEY)
  if (raw === null) return null
  try {
    const parsed = JSON.parse(raw) as Partial<TvSession>
    if (
      typeof parsed.code === 'string' &&
      typeof parsed.tvToken === 'string' &&
      typeof parsed.hostToken === 'string'
    ) {
      return {
        code: parsed.code,
        tvToken: parsed.tvToken,
        hostToken: parsed.hostToken,
      }
    }
  } catch {
    // Unreadable: start a new party.
  }
  return null
}

/** A reload keeps the party: the TV rejoins it instead of starting another. */
async function resumeOrCreate(): Promise<TvSession | null> {
  const saved = readSession()
  if (saved !== null) {
    try {
      const response = await fetch(`/api/party/${saved.code}`)
      if (response.ok) return saved
    } catch {
      return saved
    }
  }
  try {
    const response = await fetch('/api/party', { method: 'POST' })
    if (!response.ok) return null
    const created = (await response.json()) as TvSession
    store.set(SESSION_KEY, JSON.stringify(created))
    return created
  } catch {
    return null
  }
}

function newParty(): void {
  store.remove(SESSION_KEY)
  window.location.reload()
}

// ── Socket ───────────────────────────────────────────────────

function onOpen(): void {
  if (session !== null) {
    connection?.send({
      t: 'hello',
      role: 'tv',
      tvToken: session.tvToken,
      ready: started,
    })
  }
}

function onMessage(message: ServerMessage): void {
  if (message.t === 'welcome') {
    probe(
      `connected | ${navigator.userAgent} | ${window.innerWidth}x${window.innerHeight}`,
    )
    return
  }
  if (message.t !== 'state') return
  party = message.s
  takeNotice()
  sync()
  render()
}

function onStatus(isOnline: boolean): void {
  online = isOnline
  render()
}

function onGone(): void {
  gone = true
  store.remove(SESSION_KEY)
  unloadPlayer()
  render()
}

// ── Player ───────────────────────────────────────────────────

function loadYouTubeApi(): void {
  window.onYouTubeIframeAPIReady = createPlayer
  const script = document.createElement('script')
  script.src = 'https://www.youtube.com/iframe_api'
  script.onerror = () => {
    youTubeMissing = true
    render()
  }
  document.head.appendChild(script)
}

function createPlayer(): void {
  const api = window.YT
  if (api === undefined) return
  player = new api.Player('player', {
    width: '100%',
    height: '100%',
    playerVars: {
      autoplay: 1,
      controls: 1,
      rel: 0,
      playsinline: 1,
      iv_load_policy: 3,
      fs: 0,
      enablejsapi: 1,
      origin: `${window.location.protocol}//${window.location.host}`,
    },
    events: {
      onReady: () => {
        playerReady = true
        tickIntro()
      },
      onStateChange: (event) => onPlayerState(event.data),
      onError: (event) => onPlayerError(event.data),
      onPlaybackQualityChange: (event) => probe(`quality ${event.data}`),
    },
  })
}

function unloadPlayer(): void {
  stopProbe()
  if (loadedId !== null) probe(`unload | ${playerLine()}`)
  window.clearTimeout(stallTimer)
  stalled = false
  if (loadedId !== null && player !== null && playerReady) {
    commanded = 'pause'
    player.stopVideo()
  }
  loadedId = null
}

function stopIntroTimer(): void {
  window.clearInterval(introTimer)
  introTimer = 0
}

/** Follows the party state: a new song gets an intro card, a pause pauses. */
function sync(): void {
  const current = currentItem()
  if (current === null) {
    introId = null
    stopIntroTimer()
    unloadPlayer()
    return
  }
  if (loadedId === current.id) {
    const paused = party !== null && party.paused
    if (paused !== lastPaused) {
      lastPaused = paused
      if (player !== null && playerReady) {
        commanded = paused ? 'pause' : 'play'
        if (paused) player.pauseVideo()
        else player.playVideo()
      }
    }
    return
  }
  if (loadedId !== null) unloadPlayer()
  if (introId !== current.id) {
    introId = current.id
    introEndsAt = Date.now() + INTRO_MS
    stopIntroTimer()
    introTimer = window.setInterval(tickIntro, 250)
  }
}

function tickIntro(): void {
  const current = currentItem()
  if (current === null || current.id !== introId) {
    stopIntroTimer()
    return
  }
  renderIntroCount()
  if (Date.now() < introEndsAt || !started || player === null || !playerReady)
    return
  // The host paused before the song began: hold the card.
  if (party !== null && party.paused) return
  stopIntroTimer()
  introId = null
  loadedId = current.id
  lastPaused = false
  commanded = 'play'
  player.loadVideoById(current.videoId)
  probe(`load ${current.videoId}`)
  startProbe()
  armStallCheck(current.id)
  render()
}

function armStallCheck(itemId: string): void {
  window.clearTimeout(stallTimer)
  stalled = false
  stallTimer = window.setTimeout(() => {
    if (loadedId !== itemId || player === null) return
    const state = player.getPlayerState()
    // Unstarted (-1) or cued (5) after this long: autoplay was refused.
    if (state === -1 || state === 5) {
      stalled = true
      render()
    }
  }, STALL_MS)
}

function onPlayerState(state: number): void {
  probe(`${stateName(state)} | ${playerLine()}`)
  if (loadedId === null) return
  if (state === PLAYING) {
    stalled = false
    window.clearTimeout(stallTimer)
    // Play pressed on the TV itself while the party is paused.
    if (commanded !== 'play' && party !== null && party.paused) {
      connection?.send({ t: 'resume' })
    }
    commanded = null
  } else if (state === PAUSED) {
    if (commanded !== 'pause' && party !== null && !party.paused) {
      connection?.send({ t: 'pause' })
    }
    commanded = null
  } else if (state === ENDED) {
    connection?.send({ t: 'ended', itemId: loadedId })
  }
  render()
}

function onPlayerError(code: number): void {
  probe(`error ${code} | ${playerLine()}`)
  const failed = loadedId ?? introId
  if (failed === null) return
  // The room skips the song and broadcasts why; the notice line shows it.
  connection?.send({ t: 'failed', itemId: failed, code })
}

// ── Probe ────────────────────────────────────────────────────
// Spike only. A TV browser has no console to read, so the TV sends its
// player log to the room, which prints it in the dev server log and shows it
// in the host phone's TV log panel.

function stateName(state: number): string {
  switch (state) {
    case -1:
      return 'unstarted'
    case 0:
      return 'ended'
    case 1:
      return 'playing'
    case 2:
      return 'paused'
    case 3:
      return 'buffering'
    case 5:
      return 'cued'
    default:
      return `state ${state}`
  }
}

function probe(line: string): void {
  connection?.send({ t: 'log', text: line })
}

function playerLine(): string {
  if (player === null || !playerReady) return 'player not ready'
  const loaded = (player.getVideoLoadedFraction() * 100).toFixed(1)
  const memory = (
    performance as Performance & {
      memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number }
    }
  ).memory
  const heap =
    memory === undefined
      ? ''
      : ` heap=${Math.round(memory.usedJSHeapSize / 1048576)}/${Math.round(memory.jsHeapSizeLimit / 1048576)}MB`
  return `t=${player.getCurrentTime().toFixed(1)}/${Math.round(player.getDuration())}s ${stateName(player.getPlayerState())} loaded=${loaded}% q=${player.getPlaybackQuality()}${heap}`
}

function startProbe(): void {
  window.clearInterval(probeTimer)
  probeTimer = window.setInterval(() => probe(playerLine()), PROBE_MS)
}

function stopProbe(): void {
  window.clearInterval(probeTimer)
  probeTimer = 0
}

window.addEventListener('error', (event) => {
  probe(`page error: ${event.message} (${event.filename}:${event.lineno})`)
})
window.addEventListener('unhandledrejection', (event) => {
  probe(`unhandled rejection: ${String(event.reason)}`)
})
document.addEventListener('visibilitychange', () => {
  probe(`page ${document.visibilityState}`)
})

// ── Remote ───────────────────────────────────────────────────

function start(): void {
  if (started || session === null) return
  started = true
  connection?.send({ t: 'ready' })
  render()
  tickIntro()
}

function askPaused(paused: boolean): void {
  const current = currentItem()
  if (current === null) return
  if (loadedId === current.id && player !== null && playerReady) {
    lastPaused = paused
    commanded = paused ? 'pause' : 'play'
    if (paused) player.pauseVideo()
    else player.playVideo()
  }
  connection?.send({ t: paused ? 'pause' : 'resume' })
}

function onOk(): void {
  const now = screen()
  if (now === 'welcome') {
    start()
    return
  }
  if (now === 'ended') {
    newParty()
    return
  }
  const current = currentItem()
  if (current === null) return
  if (now === 'intro') {
    if (party !== null && party.paused) askPaused(false)
    introEndsAt = 0
    tickIntro()
    return
  }
  if (stalled && player !== null) {
    stalled = false
    commanded = 'play'
    player.playVideo()
    render()
    return
  }
  askPaused(!(party !== null && party.paused))
}

function onSkipKey(): void {
  const current = currentItem()
  if (current === null) return
  const now = Date.now()
  window.clearTimeout(skipTimer)
  if (now < skipArmedUntil) {
    skipArmedUntil = 0
    connection?.send({ t: 'skip', itemId: current.id })
  } else {
    skipArmedUntil = now + SKIP_CONFIRM_MS
    skipTimer = window.setTimeout(render, SKIP_CONFIRM_MS + 50)
  }
  render()
}

function onKey(event: KeyboardEvent): void {
  const key = event.keyCode || event.which
  if (key === KEY.ok) {
    event.preventDefault()
    onOk()
  } else if (
    key === KEY.right ||
    key === KEY.fastForward ||
    key === KEY.nextTrack
  ) {
    event.preventDefault()
    onSkipKey()
  } else if (key === KEY.up || key === KEY.down) {
    event.preventDefault()
    wide = !wide
    render()
  } else if (key === KEY.play) {
    event.preventDefault()
    askPaused(false)
  } else if (key === KEY.pause) {
    event.preventDefault()
    askPaused(true)
  } else if (key === KEY.playPause || key === KEY.playPauseTizen) {
    event.preventDefault()
    askPaused(!(party !== null && party.paused))
  }
}

// ── Screen ───────────────────────────────────────────────────

/** Shows a notice once, and not the stale one a reloaded TV finds. */
function takeNotice(): void {
  const notice = party === null ? null : party.notice
  if (!seenFirstState) {
    seenFirstState = true
    shownNoticeId = notice === null ? 0 : notice.id
    return
  }
  if (notice === null || notice.id === shownNoticeId) return
  shownNoticeId = notice.id
  noticeText = notice.text
  window.clearTimeout(noticeTimer)
  noticeTimer = window.setTimeout(() => {
    noticeText = ''
    render()
  }, NOTICE_MS)
}

function qrSvg(text: string): string {
  return renderSVG(text, { ecc: 'M', border: 2 })
}

function renderJoinCodes(ready: TvSession): void {
  const origin = `${window.location.protocol}//${window.location.host}`
  const guestUrl = `${origin}/P/${ready.code}`
  byId('qr-guest').innerHTML = qrSvg(guestUrl)
  byId('qr-side').innerHTML = qrSvg(guestUrl)
  byId('qr-host').innerHTML = qrSvg(
    `${origin}/H/${ready.code}/${ready.hostToken}`,
  )
  setText('code-big', formatCode(ready.code))
  setText('code-side', formatCode(ready.code))
  setText('join-host', window.location.host)
  setText('side-host', window.location.host)
}

function renderIntroCount(): void {
  const element = byId('intro-count')
  const left = Math.ceil((introEndsAt - Date.now()) / 1000)
  let text: string
  let isNumber = false
  if (!started) text = 'Press OK to start'
  else if (party !== null && party.paused)
    text = 'Paused by the host. Press OK to start'
  else if (!playerReady)
    text = youTubeMissing ? 'YouTube didn’t load on this TV' : 'Loading YouTube'
  else if (left > 0) {
    text = String(left)
    isNumber = true
  } else text = 'Starting'
  element.textContent = text
  element.className = isNumber ? 'intro-count is-number' : 'intro-count'
}

function renderSide(now: Screen): void {
  const current = currentItem()
  const paused = party !== null && party.paused
  byId('now').innerHTML =
    current === null
      ? '<div class="label">On stage</div><div class="song">Nobody yet</div>'
      : `<div class="label">${paused ? 'Paused' : 'Now singing'}</div>` +
        `<div class="singer">${escapeHtml(current.guestName)}</div>` +
        `<div class="song">${escapeHtml(displayTitle(current.title))}</div>`
  // The intro already shows this singer and song across the stage.
  byId('now').style.display = now === 'intro' ? 'none' : ''
  const queue = party === null ? [] : party.queue
  if (queue.length === 0) {
    byId('next').innerHTML =
      '<div class="label">Up next</div><p class="empty">Nothing yet. Scan the code to add a song.</p>'
    return
  }
  const rows = queue
    .slice(0, QUEUE_ROWS)
    .map(
      (item, index) =>
        `<li><span class="pos">${index + 1}</span>` +
        `<span class="who">${escapeHtml(item.guestName)}</span>` +
        `<span class="what">${escapeHtml(displayTitle(item.title))}</span></li>`,
    )
    .join('')
  const more =
    queue.length > QUEUE_ROWS
      ? `<li class="more">and ${queue.length - QUEUE_ROWS} more</li>`
      : ''
  byId('next').innerHTML =
    `<div class="label">Up next</div><ol>${rows}${more}</ol>`
}

function renderHint(now: Screen): void {
  const hint = byId('hint')
  let text = ''
  let alert = false
  if (noticeText !== '') {
    text = noticeText
    alert = true
  } else if (Date.now() < skipArmedUntil) {
    text = 'Press → again to skip this song'
    alert = true
  } else if (now === 'playing') {
    text = stalled
      ? 'The song is waiting. Press OK to play.'
      : 'OK pauses · → skips · ↑ ↓ full screen'
    alert = stalled
  } else if (now === 'intro') {
    text = 'OK starts it now · → skips this song'
  } else if (now === 'welcome' && youTubeMissing) {
    text = 'YouTube didn’t load. Check the TV’s internet connection.'
    alert = true
  }
  hint.textContent = text
  hint.className = alert ? 'hint is-alert' : 'hint'
}

function setKeepAwake(on: boolean): void {
  if (!keepAwakeWanted) return
  if (probeKeepAwake !== on) {
    probeKeepAwake = on
    probe(`keep-awake ${on ? 'on' : 'off'}`)
  }
  const video = byId<HTMLVideoElement>('keepawake')
  if (on) {
    if (video.getAttribute('src') === null)
      video.setAttribute('src', '/keepawake.mp4')
    const playing = video.play() as Promise<void> | undefined
    if (playing !== undefined && typeof playing.catch === 'function') {
      playing.catch(() => undefined)
    }
  } else if (video.getAttribute('src') !== null) {
    // TVs have few video decoders; give YouTube all of them.
    video.pause()
    video.removeAttribute('src')
    video.load()
  }
}

/** Songs already waiting for the first OK. */
function songsWaiting(): number {
  if (party === null) return 0
  return party.queue.length + (party.current === null ? 0 : 1)
}

/** The lobby's headline. */
function joinTitle(now: Screen): string {
  if (now === 'idle') {
    return party !== null && party.played > 0
      ? 'Scan to add the next song'
      : 'Scan to add the first song'
  }
  return songsWaiting() > 0 ? 'Scan to add yours' : 'Scan to add songs'
}

/** The small line above the headline, before the first OK. */
function joinCount(now: Screen): string {
  const waiting = now === 'idle' ? 0 : songsWaiting()
  if (waiting === 0) return ''
  return waiting === 1 ? '1 song waiting' : `${waiting} songs waiting`
}

function render(): void {
  const now = screen()
  document.body.className = `screen-${now}${wide && now === 'playing' ? ' is-wide' : ''}`
  if (online) wasOnline = true
  // The mark's waterline in the header shows the connection; the pill says it.
  byId('top').className = online ? 'top is-online' : 'top is-waiting'
  setText(
    'conn',
    online ? 'Connected' : wasOnline ? 'Reconnecting' : 'Connecting',
  )
  const people = party === null ? 0 : party.guestsOnline
  setText('people', people === 1 ? '1 phone in' : `${people} phones in`)
  setText('join-count', joinCount(now))
  setText('join-title', joinTitle(now))
  const current = currentItem()
  if (current !== null) {
    setText('intro-title', displayTitle(current.title))
    setText('intro-singer', current.guestName)
  }
  if (now === 'intro') renderIntroCount()
  renderSide(now)
  renderHint(now)
  setKeepAwake(now !== 'playing')
}

function boot(): void {
  document.addEventListener('keydown', onKey)
  // A pointer click works as well as OK.
  byId('start').addEventListener('click', start)
  byId('new-party').addEventListener('click', newParty)
  loadYouTubeApi()
  render()
  void resumeOrCreate().then((ready) => {
    if (ready === null) {
      failedToStart = true
      render()
      return
    }
    session = ready
    renderJoinCodes(ready)
    connection = connectParty(ready.code, {
      onOpen,
      onMessage,
      onStatus,
      onGone,
    })
    render()
    byId('start').focus()
  })
}

boot()

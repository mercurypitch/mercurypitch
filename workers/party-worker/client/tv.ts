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

import type { PublicItem, PublicPlayed, PublicState, ServerMessage, } from '../src/protocol'
import { displayTitle } from '../src/title-text'
import type { PartyConnection } from './common'
import { byId, connectParty, escapeHtml, setHtml, setText } from './common'
import { describePlayer, ENDED, KEY, PAUSED, PLAYING, setKeepAwakeVideo, stateName, } from './tv-device'
import type { TvSession } from './tv-session'
import { forgetSession, renderBigCode, renderJoinCodes, resumeOrCreate, } from './tv-session'

type Screen =
  | 'loading'
  | 'welcome'
  | 'idle'
  | 'intro'
  | 'playing'
  | 'ended'
  | 'error'

const INTRO_MS = 6000
const SKIP_CONFIRM_MS = 3000
const STALL_MS = 12000
/** With ?debug=1, how often the TV reports its player state. */
const PROBE_MS = 2000
/** How long the host code stays up before the party code comes back. */
const HOST_CODE_MS = 30000
const NOTICE_MS = 8000
const QUEUE_ROWS = 6
/** A TV pointer hides once it rests this long, and OK is a plain key again. */
const POINTER_REST_MS = 4000
/** A click this soon after OK is the same press: some TV pointers send both. */
const CLICK_AFTER_OK_MS = 600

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
/** The button under a pointer that moved in the last POINTER_REST_MS. */
let pointedAction: string | null = null
let pointerShown = false
let pointerTimer = 0
let ignoreClicksUntil = 0
/** Full screen has a history entry, so the remote's Back leaves it. */
let wideEntry = false
let droppingWideEntry = false

/** The lobby shows the code that makes a phone a host. */
let hostCode = false
let hostCodeTimer = 0

const keepAwakeWanted = window.location.search.indexOf('awake=0') === -1
/** Sends the player's state and the remote's keys to the hosts' phones. */
const debug = /[?&]debug=1(&|$)/.test(window.location.search)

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

function newParty(): void {
  forgetSession()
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
  forgetSession()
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
  } else if (loadedId === current.id) {
    followPause()
  } else {
    if (loadedId !== null) unloadPlayer()
    if (introId !== current.id) startIntro(current.id)
  }
}

/** The loaded song follows the party's pause. */
function followPause(): void {
  const paused = party !== null && party.paused
  if (paused === lastPaused) return
  lastPaused = paused
  if (player === null || !playerReady) return
  commanded = paused ? 'pause' : 'play'
  if (paused) player.pauseVideo()
  else player.playVideo()
}

function startIntro(itemId: string): void {
  introId = itemId
  introEndsAt = Date.now() + INTRO_MS
  stopIntroTimer()
  introTimer = window.setInterval(tickIntro, 250)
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

// ── Probe, only with ?debug=1 ────────────────────────────────
// A TV browser has no console to read, so the TV sends its player log to the
// room, which prints it in the server log and shows it on the hosts' phones.

function playerLine(): string {
  return describePlayer(playerReady ? player : null)
}

function probe(line: string): void {
  if (debug) connection?.send({ t: 'log', text: line })
}

function startProbe(): void {
  window.clearInterval(probeTimer)
  if (!debug) return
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
// What a TV remote's OK turns into when the browser shows a pointer.
document.addEventListener('click', (event) => {
  const target = event.target
  const what =
    actionAt(target) ?? (target instanceof Element ? target.tagName : '?')
  probe(
    `click ${Math.round(event.clientX)},${Math.round(event.clientY)} ${what}`,
  )
})
document.addEventListener('visibilitychange', () => {
  probe(`page ${document.visibilityState}`)
  // YouTube's terms allow no play nobody can see: a hidden TV page pauses
  // the party, and the host resumes it.
  if (document.visibilityState === 'hidden' && party !== null && !party.paused)
    askPaused(true)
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
  if (now === 'idle') {
    sendAgain()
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
  probe(`key ${key} ${event.key || ''}`)
  // The arrows hide a TV pointer, so OK stops meaning a click.
  if (key >= KEY.left && key <= KEY.down) forgetPointer()
  const action = keyAction(key)
  if (action === null) return
  event.preventDefault()
  action()
}

function keyAction(key: number): (() => void) | null {
  if (key === KEY.ok) return onOkKey
  if (key === KEY.right || key === KEY.fastForward || key === KEY.nextTrack) {
    return onSkipKey
  }
  if (key === KEY.up || key === KEY.down) {
    return inLobby() ? toggleHostCode : toggleWide
  }
  if (key === KEY.escape) return wide ? exitWide : null
  if (key === KEY.play) return () => askPaused(false)
  if (key === KEY.pause) return () => askPaused(true)
  if (key === KEY.playPause || key === KEY.playPauseTizen) return togglePaused
  return null
}

function togglePaused(): void {
  askPaused(!(party !== null && party.paused))
}

/** OK while a pointer rests on a button acts as that button. A TV pointer can
 * send the key and the click for one press, so the click is then dropped. */
function onOkKey(): void {
  ignoreClicksUntil = Date.now() + CLICK_AFTER_OK_MS
  runAction(pointedAction === null ? 'ok' : pointedAction)
}

function runAction(action: string | null): void {
  if (action === 'ok') onOk()
  else if (action === 'skip') onSkipKey()
  else if (action === 'wide') toggleWide()
  else if (action === 'again') sendAgain()
  else if (action === 'host') toggleHostCode()
}

function inLobby(): boolean {
  const now = screen()
  return now === 'welcome' || now === 'idle'
}

/** The big code turns into the host's for a while, then back by itself. */
function toggleHostCode(): void {
  hostCode = !hostCode
  window.clearTimeout(hostCodeTimer)
  if (hostCode) hostCodeTimer = window.setTimeout(toggleHostCode, HOST_CODE_MS)
  render()
}

/** The newest song that left the stage and can play again. */
function againItem(): PublicPlayed | null {
  if (party === null || party.status !== 'open') return null
  for (const item of party.history) {
    if (item.ended !== 'failed') return item
  }
  return null
}

/** OK on an empty stage brings back the last song, so a skip is never a dead end. */
function sendAgain(): void {
  const again = againItem()
  if (again !== null) connection?.send({ t: 'again', itemId: again.id })
}

function onActionClick(event: Event): void {
  const button = event.currentTarget as HTMLElement
  // Focus stays on the page, not the button, so the keys keep their meaning.
  button.blur()
  if (Date.now() < ignoreClicksUntil) return
  runAction(button.getAttribute('data-action'))
}

function actionAt(target: EventTarget | null): string | null {
  if (!(target instanceof Element)) return null
  const button = target.closest('[data-action]')
  return button === null ? null : button.getAttribute('data-action')
}

function onPointerMove(event: MouseEvent): void {
  pointedAction = actionAt(event.target)
  if (!pointerShown) {
    pointerShown = true
    byId('controls').className = 'controls has-pointer'
    probe('pointer moved')
  }
  window.clearTimeout(pointerTimer)
  pointerTimer = window.setTimeout(forgetPointer, POINTER_REST_MS)
}

function forgetPointer(): void {
  pointedAction = null
  window.clearTimeout(pointerTimer)
  if (pointerShown) {
    pointerShown = false
    byId('controls').className = 'controls'
  }
}

function toggleWide(): void {
  setWide(!wide)
}

function exitWide(): void {
  setWide(false)
}

function setWide(next: boolean): void {
  if (wide === next) return
  wide = next
  if (next && !wideEntry) {
    try {
      window.history.pushState({ partyWide: true }, '')
      wideEntry = true
    } catch {
      // Without the entry, Back leaves the page as before; ↑ ↓ still work.
    }
  } else if (!next && wideEntry) {
    wideEntry = false
    droppingWideEntry = true
    window.history.back()
  }
  render()
}

/** Back on the remote (or the browser) pops the full-screen entry. */
function onPopState(): void {
  if (droppingWideEntry) {
    droppingWideEntry = false
    return
  }
  wideEntry = false
  if (wide) {
    wide = false
    render()
  }
}

/** A click on the YouTube player moves key focus into its frame, where the
 * remote would drive YouTube's shortcuts instead of the party. */
function onWindowBlur(): void {
  window.setTimeout(() => {
    const active = document.activeElement
    if (active instanceof HTMLIFrameElement) {
      active.blur()
      window.focus()
    }
  }, 0)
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
  setHtml(
    'now',
    current === null
      ? '<div class="label">On stage</div><div class="song">Nobody yet</div>'
      : `<div class="label">${paused ? 'Paused' : 'Now singing'}</div>` +
          `<div class="singer">${escapeHtml(current.guestName)}</div>` +
          `<div class="song">${escapeHtml(displayTitle(current.title))}</div>`,
  )
  // The intro already shows this singer and song across the stage.
  byId('now').style.display = now === 'intro' ? 'none' : ''
  const queue = party === null ? [] : party.queue
  if (queue.length === 0) {
    setHtml(
      'next',
      '<div class="label">Up next</div><p class="empty">Nothing yet</p>',
    )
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
  setHtml('next', `<div class="label">Up next</div><ol>${rows}${more}</ol>`)
}

function renderHint(now: Screen): void {
  let text = ''
  let alert = false
  const controls = now === 'intro' || now === 'playing' || inLobby()
  if (noticeText !== '') {
    text = noticeText
    alert = true
  } else if (now === 'welcome' && youTubeMissing) {
    text = 'YouTube didn’t load. Check the TV’s internet connection.'
    alert = true
  } else if (now === 'playing' && stalled) {
    text = 'The song is waiting.'
  }
  setText('hint-text', text)
  // A notice takes the row; the pills come back when it clears.
  const pills = controls && !alert
  byId('hint').className =
    `hint${alert ? ' is-alert' : ''}${pills ? ' has-controls' : ''}`
  if (pills) renderPills(now)
}

function renderPills(now: Screen): void {
  const lobby = inLobby()
  renderAgainPill(now === 'idle')
  byId('pill-host').className = lobby ? 'pill' : 'pill is-hidden'
  setText('pill-host-label', hostCode ? 'Party code' : 'Host code')
  const hide = lobby ? ' is-hidden' : ''
  const playing = now === 'playing'
  const paused = party !== null && party.paused
  const plays = !playing || paused || stalled
  setText('pill-ok-label', okLabel(playing, plays))
  byId('pill-ok').className =
    `pill${plays ? ' shows-play' : ''}${playing && stalled ? ' is-primary' : ''}${hide}`
  const armed = Date.now() < skipArmedUntil
  setText('pill-skip-label', armed ? 'Press again to skip' : 'Skip')
  byId('pill-skip').className = `pill${armed ? ' is-armed' : ''}${hide}`
  setText('pill-wide-label', wide ? 'Show queue' : 'Full screen')
  byId('pill-wide').className =
    `pill${wide ? ' is-on' : ''}${playing ? '' : ' is-hidden'}`
}

function okLabel(playing: boolean, plays: boolean): string {
  if (!playing) return 'Start now'
  return plays ? 'Play' : 'Pause'
}

/** On an empty stage the row offers the last song again, with OK. */
function renderAgainPill(idle: boolean): void {
  const again = idle ? againItem() : null
  byId('pill-again').className = again === null ? 'pill is-hidden' : 'pill'
  setText('pill-again-title', again === null ? '' : displayTitle(again.title))
}

function setKeepAwake(on: boolean): void {
  if (!keepAwakeWanted) return
  if (probeKeepAwake !== on) {
    probeKeepAwake = on
    probe(`keep-awake ${on ? 'on' : 'off'}`)
  }
  setKeepAwakeVideo(on)
}

/** Songs already waiting for the first OK. */
function songsWaiting(): number {
  if (party === null) return 0
  return party.queue.length + (party.current === null ? 0 : 1)
}

/** The lobby's headline. */
function joinTitle(now: Screen): string {
  if (hostCode) return 'Scan to run the party'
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

/** Who is in, by name: "Marta, Ivo and 3 more are in". */
function joinPeople(names: string[]): string {
  const [first, second, third] = names
  if (first === undefined) return ''
  if (second === undefined) return `${first} is in`
  if (third === undefined) return `${first} and ${second} are in`
  return names.length === 3
    ? `${first}, ${second} and ${third} are in`
    : `${first}, ${second} and ${names.length - 2} more are in`
}

function renderLobby(now: Screen, names: string[]): void {
  setText('join-count', joinCount(now))
  setText('join-title', joinTitle(now))
  setText('join-people', joinPeople(names))
  byId('join-alt').style.display = hostCode ? 'none' : ''
  if (session !== null) renderBigCode(session, hostCode)
}

function render(): void {
  const now = screen()
  if (hostCode && !inLobby()) {
    hostCode = false
    window.clearTimeout(hostCodeTimer)
  }
  document.body.className = `screen-${now}${wide && now === 'playing' ? ' is-wide' : ''}`
  if (online) wasOnline = true
  // The mark's waterline in the header shows the connection; the pill says it.
  byId('top').className = online ? 'top is-online' : 'top is-waiting'
  setText(
    'conn',
    online ? 'Connected' : wasOnline ? 'Reconnecting' : 'Connecting',
  )
  const here = party === null ? [] : party.guests.filter((g) => g.online)
  setText(
    'people',
    here.length === 1 ? '1 phone in' : `${here.length} phones in`,
  )
  renderLobby(
    now,
    here.map((g) => g.name),
  )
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
  // A pointer click on a button does what its key does.
  const buttons = document.querySelectorAll('[data-action]')
  for (let index = 0; index < buttons.length; index += 1) {
    buttons[index].addEventListener('click', onActionClick)
  }
  document.addEventListener('mousemove', onPointerMove)
  document.addEventListener('mouseover', onPointerMove)
  window.addEventListener('popstate', onPopState)
  window.addEventListener('blur', onWindowBlur)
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

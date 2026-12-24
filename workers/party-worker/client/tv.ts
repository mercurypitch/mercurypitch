// ============================================================
// Party TV page — the stage: what plays now, and what the remote does
// ============================================================
//
// Runs in the TV's own browser (LG webOS, Samsung Tizen), so it is driven by
// a remote (tv-remote.ts). The first OK press unlocks sound, because browsers
// block audible autoplay until the page gets a key press or a click.
//
// The room says which song is on stage and whether it is paused. This page
// calls the singer up, hands the song to a player and follows the room.

import type { ClientMessage, PublicItem, PublicPlayed, PublicState, ServerMessage, } from '../src/protocol'
import type { PartyConnection } from './common'
import { byId, connectParty, randomHex } from './common'
import { scoreMs } from './score-show'
import type { Trouble } from './song-link'
import { checkTypeface, fillScreen, heapLine, holdScreen, setKeepAwakeVideo, } from './tv-device'
import type { PlayerEvents, StagePlayer } from './tv-player'
import { createReceiver } from './tv-receiver'
import type { RemoteAction } from './tv-remote'
import { bindRemote, keepKeysOnPage } from './tv-remote'
import type { TvSession } from './tv-session'
import { forgetSession, renderJoinCodes, resumeOrCreate } from './tv-session'
import { createSongPlayer } from './tv-song'
import type { ScoreCard, Screen } from './tv-view'
import { renderTv } from './tv-view'
import { createTvVoice } from './tv-voice'
import type { WaitingCard } from './tv-waiting'
import { waitingCard } from './tv-waiting'
import { createYouTubePlayer } from './tv-youtube'
import type { VoicePrint } from './voice-print'

const INTRO_MS = 6000
/** OK this soon after the countdown ran out was meant to start the song. */
const LATE_START_MS = 700
const SKIP_CONFIRM_MS = 3000
const STALL_MS = 12000
/** The player's answer to a quick pause and play has come by then. */
const BY_HAND_MS = 500
const NOTICE_MS = 8000
/** In full screen the buttons step aside this long after the last press. */
const CONTROLS_MS = 4000
/** How long the host code stays up before the party code comes back. */
const HOST_CODE_MS = 30000
/** A TV that got no party asks again this often. */
const RETRY_MS = 5000
/** With ?debug=1, how often the TV reports its player state. */
const PROBE_MS = 2000

const query = window.location.search
const keepAwakeWanted = query.indexOf('awake=0') === -1
/** To try on a TV whose screensaver comes up during a song of ours: the clip
 * that keeps the screen on runs beside the sound. */
const clipBesideSongs = /[?&]awake=2(&|$)/.test(query)
const fullScreenWanted = query.indexOf('full=0') === -1
/** Sends the player's state and the remote's keys to the hosts' phones. */
const debug = /[?&]debug=1(&|$)/.test(query)

let session: TvSession | null = null
let connection: PartyConnection | null = null
let party: PublicState | null = null
let online = false
let wasOnline = false
let started = false
let gone = false
let failedToStart = false

/** Tells this page from another one of the same browser. */
const PAGE = randomHex(8)
/** Another page of this browser has the party now. */
let hasMoved = false
/** Somebody wants it back here, and the room has yet to answer. */
let comesBack = false
/** This page is behind another one, as far as the browser said. */
let isBehind = document.visibilityState === 'hidden'
/** It paused the party because of that, and lets it go on afterwards. */
let holdsPause = false
/** What this page asked for, a pause or its end, until the room says so too:
 * an older word of the room mustn't undo it. */
let asked: { paused: boolean; itemId: string } | null = null

/** The song a player has, once its intro is over. */
let loadedId: string | null = null
let player: StagePlayer | null = null
/** The song whose intro card is up. */
let introId: string | null = null
let introEndsAt = 0
let introTimer = 0
let stallTimer = 0
let startedItselfAt = 0
/** What became of the song on stage, for the room: that it played to its end,
 * or couldn't play. Said again after a reconnect. */
let outcome: Extract<ClientMessage, { t: 'ended' | 'failed' }> | null = null
let scoreCard: ScoreCard | null = null
/** The voices heard since this page opened, by the song in the queue: the best
 * one comes back at the end of the night. */
const prints: Record<string, VoicePrint | undefined> = {}
/** The singer's phone is the microphone. */
let mic = false
let scoreTimer = 0
let stuck = false
/** What the page last told the player. */
let lastPaused = false
let byHandTimer = 0
let probeTimer = 0

/** The first press on skip: which song it was for, and how long it counts. */
let skipArmed = { itemId: '', until: 0 }
let skipTimer = 0
let hostCode = false
let hostCodeTimer = 0
/** Our own stage opens over the whole screen; a video keeps the queue beside
 * it. Either way the remote's last word holds for the songs after. */
const wideFor = { video: false, song: true }
/** Full screen has a history entry, so the remote's Back leaves it. */
let wideEntry = false
let droppingWideEntry = false
let controlsUntil = 0
let controlsTimer = 0

let seenFirstState = false
let shownNoticeId = 0
let noticeText = ''
let noticeTimer = 0

/** A player that gave its song up may still report; only the one on stage counts. */
function eventsOf(self: () => StagePlayer): PlayerEvents {
  const ifActive = (run: () => void): void => {
    if (loadedId !== null && player === self()) run()
  }
  return {
    onReady: () => {
      tickIntro()
      render()
    },
    onPlaying: () => ifActive(onPlaying),
    onPaused: () => ifActive(onPaused),
    onEnded: () => ifActive(onEnded),
    onRefused: () => ifActive(onStuck),
    onFailed: (code) => ifActive(() => onFailed(code)),
    onNote: probe,
  }
}

const youtube = createYouTubePlayer(eventsOf(() => youtube))
const receiver = createReceiver({
  send: (message) => connection?.send(message),
  onChange: render,
  onNote: probe,
})
const songs = createSongPlayer(
  eventsOf(() => songs),
  receiver,
)

const voice = createTvVoice({
  send: (message) => connection?.send(message),
  onPitch: songs.hear,
  onLink: (isOn) => {
    mic = isOn
    songs.listen(isOn)
    render()
  },
  onNote: probe,
})

function playerFor(item: PublicItem): StagePlayer {
  return item.media.kind === 'youtube' ? youtube : songs
}

// ── What is on ───────────────────────────────────────────────

function currentItem(): PublicItem | null {
  return party !== null && party.status === 'open' ? party.current : null
}

/** Why a phone's song isn't here. A TV that lost the room can't tell. */
function troubleOf(item: PublicItem): Trouble | null {
  return online ? receiver.trouble(item) : null
}

/** The next song, when the stage is free and it is still on a phone. */
function waiting(): WaitingCard | null {
  return waitingCard(party, {
    progress: receiver.progress,
    trouble: troubleOf,
  })
}

function isPaused(): boolean {
  if (asked !== null) return asked.paused
  return party !== null && party.paused
}

function screen(): Screen {
  if (failedToStart) return 'error'
  if (gone || (party !== null && party.status === 'ended')) return 'ended'
  if (hasMoved) return 'moved'
  if (session === null) return 'loading'
  if (!started) return 'welcome'
  if (scoreCard !== null) return 'score'
  const current = currentItem()
  // The host code needs the lobby's room.
  if (current === null)
    return hostCode || waiting() === null ? 'idle' : 'waiting'
  return loadedId === current.id ? 'playing' : 'intro'
}

function isSong(): boolean {
  const current = currentItem()
  return current !== null && current.media.kind !== 'youtube'
}

function clipHelps(): boolean {
  return clipBesideSongs && isSong()
}

function isWide(): boolean {
  return isSong() ? wideFor.song : wideFor.video
}

function inLobby(): boolean {
  const now = screen()
  return now === 'welcome' || now === 'idle'
}

/** The newest song that left the stage and can play again. */
function againItem(): PublicPlayed | null {
  if (party === null || party.status !== 'open') return null
  for (const item of party.history) {
    if (item.ended !== 'failed') return item
  }
  return null
}

// ── Room ─────────────────────────────────────────────────────

function onOpen(): void {
  if (session === null || (hasMoved && !comesBack)) return
  const { tvToken } = session
  connection?.send({
    t: 'hello',
    role: 'tv',
    tvToken,
    page: PAGE,
    ready: started,
    behind: isBehind,
    receives: receiver.receives,
    songIds: receiver.songIds(),
  })
}

function onMessage(message: ServerMessage): void {
  if (message.t === 'welcome') {
    probe(
      `connected | ${navigator.userAgent} | ${window.innerWidth}x${window.innerHeight}`,
    )
    // It may have been over while the connection was down.
    if (outcome !== null) connection?.send(outcome)
    receiver.onWelcome()
    return
  }
  if (message.t === 'signal') receiver.onSignal(message.itemId, message.sdp)
  if (message.t === 'voice') voice.onOffer(message.itemId, message.sdp)
  if (message.t === 'retry') receiver.onRetry(message.itemId)
  if (message.t === 'moved') {
    // To this very page: the hello of a connection it gave up came in late.
    if (message.page === PAGE) onOpen()
    else stepAside()
  }
  if (message.t !== 'state') return
  hasMoved = false
  comesBack = false
  party = message.s
  settle()
  letGoOn()
  receiver.follow(party)
  voice.follow(currentItem())
  takeNotice()
  follow()
  render()
}

/** Two pages with one party would take the songs off each other's stage. */
function stepAside(): void {
  hasMoved = true
  comesBack = false
  holdsPause = false
  asked = null
  party = null
  clearScore()
  receiver.follow(null)
  voice.follow(null)
  follow()
  render()
}

function comeBack(): void {
  comesBack = true
  seenFirstState = false
  onOpen()
}

function onStatus(isOnline: boolean): void {
  online = isOnline
  if (online) wasOnline = true
  render()
}

function onGone(): void {
  gone = true
  forgetSession(session)
  unload()
  render()
}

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

// ── Song ─────────────────────────────────────────────────────

/** Follows the party state: a new song gets an intro card, a pause pauses. */
function follow(): void {
  const current = currentItem()
  if (current === null) {
    introId = null
    stopIntro()
    unload()
  } else if (loadedId === current.id) {
    // A phone's Resume starts nothing that nobody sees.
    if (isBehind && !isPaused()) holdsPause = askPaused(true)
    else if (isPaused() !== lastPaused) command(isPaused() ? 'pause' : 'play')
  } else {
    unload()
    if (introId !== current.id) startIntro(current)
  }
}

function command(what: 'play' | 'pause'): void {
  lastPaused = what === 'pause'
  window.clearTimeout(byHandTimer)
  if (what === 'pause') player?.pause()
  else player?.play()
}

function unload(): void {
  if (loadedId === null) return
  probe(`unload | ${describe()}`)
  window.clearInterval(probeTimer)
  window.clearTimeout(stallTimer)
  window.clearTimeout(byHandTimer)
  stuck = false
  outcome = null
  loadedId = null
  player?.stop()
  player = null
}

function startIntro(item: PublicItem): void {
  introId = item.id
  playerFor(item).prepare(item)
  introEndsAt =
    Date.now() + (scoreCard === null ? 0 : scoreMs(scoreCard.score)) + INTRO_MS
  stopIntro()
  introTimer = window.setInterval(tickIntro, 250)
}

function stopIntro(): void {
  window.clearInterval(introTimer)
}

/** The one called up gets the whole count once people can see it. */
function countAnew(): void {
  if (introId !== null && scoreCard === null)
    introEndsAt = Date.now() + INTRO_MS
}

function tickIntro(): void {
  const current = currentItem()
  if (current === null || current.id !== introId) {
    stopIntro()
    return
  }
  render()
  if (Date.now() < introEndsAt || !started) return
  // The host paused before the song began, or nobody sees it: hold the card.
  if (isPaused() || isBehind) return
  const next = playerFor(current)
  if (!next.isReady(current)) return
  stopIntro()
  // introEndsAt is 0 when OK started it.
  startedItselfAt = introEndsAt === 0 ? 0 : Date.now()
  introId = null
  loadedId = current.id
  player = next
  lastPaused = false
  // The clip that keeps the TV awake lets go of the media pipeline first.
  if (keepAwakeWanted && !clipHelps()) setKeepAwakeVideo(false)
  next.load(current)
  probe(`load ${current.id} ${current.title}`)
  if (debug) probeTimer = window.setInterval(() => probe(describe()), PROBE_MS)
  armStallCheck(current.id)
  render()
}

function introLine(): string {
  const current = currentItem()
  if (current === null) return ''
  if (isPaused()) return 'Paused. Press OK to start'
  const left = Math.ceil((introEndsAt - Date.now()) / 1000)
  if (left > 0) return String(left)
  return !isSong() && youtube.isMissing()
    ? 'YouTube didn’t load on this TV'
    : 'Loading'
}

/** Nothing plays this long after it was loaded: the browser wants a press. */
function armStallCheck(itemId: string): void {
  window.clearTimeout(stallTimer)
  stuck = false
  stallTimer = window.setTimeout(() => {
    if (loadedId === itemId && player !== null && player.isStuck()) onStuck()
  }, STALL_MS)
}

function onStuck(): void {
  stuck = true
  render()
}

function onPlaying(): void {
  stuck = false
  window.clearTimeout(stallTimer)
  noticeHand()
  render()
}

function onPaused(): void {
  noticeHand()
  render()
}

/** Somebody may have used the player's own buttons, with a TV's pointer on
 * YouTube say. But the player also answers this page's orders, and late: only
 * what it still does a moment later was somebody's press. */
function noticeHand(): void {
  window.clearTimeout(byHandTimer)
  byHandTimer = window.setTimeout(() => {
    if (player === null || outcome !== null) return
    const standsStill = player.isPaused()
    if (standsStill === isPaused()) return
    // Nothing plays that nobody sees.
    if (isBehind) command('pause')
    else askPaused(standsStill)
  }, BY_HAND_MS)
}

function onEnded(): void {
  const item = currentItem()
  if (loadedId === null || outcome !== null) return
  const score = player === null ? null : player.score()
  outcome = { t: 'ended', itemId: loadedId }
  if (score !== null && item !== null) {
    outcome.score = score
    prints[item.id] = player?.print(voice.face()) ?? undefined
    scoreCard = { item, score }
    window.clearTimeout(scoreTimer)
    scoreTimer = window.setTimeout(clearScore, scoreMs(score))
    render()
  }
  connection?.send(outcome)
}

/** The score has stood long enough, or someone pressed on. */
function clearScore(): void {
  if (scoreCard === null) return
  window.clearTimeout(scoreTimer)
  scoreCard = null
  countAnew()
  render()
}

/** The room skips the song and says why; the notice line shows it. */
function onFailed(code: number): void {
  if (loadedId === null || outcome !== null) return
  outcome = { t: 'failed', itemId: loadedId, code }
  connection?.send(outcome)
}

// ── Probe, only with ?debug=1 ────────────────────────────────
// A TV browser has no console to read, so the TV sends its player log to the
// room, which prints it in the server log and shows it on the hosts' phones.

function probe(line: string): void {
  if (debug) connection?.send({ t: 'log', text: line })
}

function describe(): string {
  return player === null ? 'no song' : player.describe() + heapLine()
}

window.addEventListener('error', (event) => {
  probe(`page error: ${event.message} (${event.filename}:${event.lineno})`)
})
window.addEventListener('unhandledrejection', (event) => {
  probe(`unhandled rejection: ${String(event.reason)}`)
})

// ── Actions ──────────────────────────────────────────────────

function start(): void {
  if (started || session === null) return
  started = true
  if (fullScreenWanted) fillScreen()
  if (keepAwakeWanted) holdScreen()
  connection?.send({ t: 'ready' })
  render()
  tickIntro()
}

function askPaused(paused: boolean): boolean {
  const current = currentItem()
  if (current === null) return false
  holdsPause = false
  asked = { paused, itemId: current.id }
  if (loadedId === current.id) command(paused ? 'pause' : 'play')
  tellPaused(paused)
  return true
}

function tellPaused(paused: boolean): void {
  connection?.send({ t: paused ? 'pause' : 'resume' })
}

/** The room's word counts again once it says what this page asked for, or has
 * another song on. Until then the page asks again each time: the connection
 * may have been dead when it asked. */
function settle(): void {
  if (asked === null || party === null) return
  const isOn = party.current !== null && party.current.id === asked.itemId
  if (!isOn || party.paused === asked.paused) asked = null
  else tellPaused(asked.paused)
}

function newParty(): void {
  forgetSession(session)
  window.location.reload()
}

function onOk(): void {
  const now = screen()
  if (now === 'welcome') start()
  else if (now === 'ended') newParty()
  else if (now === 'moved') comeBack()
  else if (now === 'idle') sendAgain()
  else if (now === 'waiting') tryNow()
  else if (now === 'score') clearScore()
  else if (now === 'intro') {
    if (isPaused()) askPaused(false)
    introEndsAt = 0
    tickIntro()
  } else if (stuck) {
    stuck = false
    command('play')
    render()
  } else if (Date.now() - startedItselfAt > LATE_START_MS)
    askPaused(!isPaused())
}

/** OK on the card of a song that isn't here yet. */
function tryNow(): void {
  const card = waiting()
  if (card !== null) receiver.askAgain(card.item.id)
}

/** OK on an empty stage brings back the last song, so a skip is never a dead end. */
function sendAgain(): void {
  const again = againItem()
  if (again !== null) connection?.send({ t: 'again', itemId: again.id })
}

/** The song a skip is about: the one on stage, or the one it waits for. */
function skipItem(): PublicItem | null {
  return currentItem() ?? waiting()?.item ?? null
}

/** Only for the song it was pressed for: another may have come on since. */
function isSkipArmed(): boolean {
  const item = skipItem()
  return (
    item !== null &&
    item.id === skipArmed.itemId &&
    Date.now() < skipArmed.until
  )
}

function onSkip(): void {
  if (scoreCard !== null) {
    clearScore()
    return
  }
  const item = skipItem()
  if (!started || item === null || inLobby()) return
  window.clearTimeout(skipTimer)
  if (isSkipArmed()) {
    skipArmed.until = 0
    connection?.send({ t: 'skip', itemId: item.id })
  } else {
    skipArmed = { itemId: item.id, until: Date.now() + SKIP_CONFIRM_MS }
    skipTimer = window.setTimeout(render, SKIP_CONFIRM_MS + 50)
  }
  render()
}

/** The big code turns into the host's for a while, then back by itself. */
function toggleHostCode(): void {
  hostCode = !hostCode
  window.clearTimeout(hostCodeTimer)
  if (hostCode) hostCodeTimer = window.setTimeout(toggleHostCode, HOST_CODE_MS)
  render()
}

function onAction(action: RemoteAction): boolean {
  switch (action) {
    case 'ok':
      onOk()
      return true
    case 'skip':
      onSkip()
      return true
    case 'updown':
      if (inLobby() || screen() === 'waiting') toggleHostCode()
      else if (currentItem() === null) return false
      else setWide(!isWide())
      return true
    case 'wide':
      setWide(!isWide())
      return true
    case 'again':
      sendAgain()
      return true
    case 'host':
      toggleHostCode()
      return true
    case 'back':
      if (screen() !== 'playing' || !isWide()) return false
      setWide(false)
      return true
    case 'play':
      return askPaused(false)
    case 'pause':
      return askPaused(true)
    case 'toggle':
      return askPaused(!isPaused())
    default:
      return false
  }
}

/** The buttons come back with any press, and step aside again after it. */
function onTouch(): void {
  // Whoever presses something sees this page, whatever the browser says.
  if (isBehind) {
    isBehind = false
    tellBehind()
  }
  const wereAway = Date.now() >= controlsUntil
  controlsUntil = Date.now() + CONTROLS_MS
  window.clearTimeout(controlsTimer)
  controlsTimer = window.setTimeout(render, CONTROLS_MS + 50)
  if (wereAway) render()
}

function setWide(next: boolean): void {
  if (isSong()) wideFor.song = next
  else wideFor.video = next
  render()
}

/** Adds the history entry when the picture takes the screen, and drops it
 * when the queue comes back some other way than by Back. */
function syncWideEntry(): void {
  if (droppingWideEntry) return
  const wanted = started && currentItem() !== null && isWide()
  if (wanted && !wideEntry) {
    try {
      window.history.pushState({ partyWide: true }, '')
      wideEntry = true
    } catch {
      // Without the entry, Back leaves the page; ↑ ↓ still work.
    }
  } else if (!wanted && wideEntry) {
    wideEntry = false
    droppingWideEntry = true
    window.history.back()
  }
}

/** Back on the remote (or the browser) pops the full-screen entry. */
function onPopState(): void {
  if (droppingWideEntry) {
    droppingWideEntry = false
    syncWideEntry()
    return
  }
  wideEntry = false
  setWide(false)
}

/** The phones say it when nobody can see this page. */
function tellBehind(): void {
  connection?.send({ t: 'behind', is: isBehind })
}

/** In front again, the party goes on, unless somebody had paused it before. */
function letGoOn(): void {
  if (holdsPause && !isBehind) askPaused(false)
}

/** YouTube's terms allow no play nobody can see: a hidden TV page pauses the
 * party until it's in front again. A song called up meanwhile waits. */
function onVisibility(): void {
  probe(`page ${document.visibilityState}`)
  isBehind = document.visibilityState === 'hidden'
  if (isBehind) {
    // Whoever leaves this tab before the room has answered wants another one.
    comesBack = false
    if (!isPaused()) holdsPause = askPaused(true)
  } else {
    letGoOn()
    countAnew()
    if (started && keepAwakeWanted) holdScreen()
  }
  // Last, so that no word from the room still has the old pause in it.
  tellBehind()
}

// ── Page ─────────────────────────────────────────────────────

function notice(now: Screen): string {
  if (noticeText !== '') return noticeText
  return now === 'welcome' && youtube.isMissing()
    ? 'YouTube didn’t load. Check the TV’s internet connection.'
    : ''
}

function render(): void {
  const now = screen()
  if (hostCode && !inLobby()) {
    hostCode = false
    window.clearTimeout(hostCodeTimer)
  }
  renderTv({
    screen: now,
    session,
    party,
    current: currentItem(),
    again: againItem(),
    mic,
    score: scoreCard,
    print: (itemId) => prints[itemId] ?? null,
    online,
    wasOnline,
    wide: isWide(),
    song: isSong(),
    bare:
      !isPaused() && !stuck && noticeText === '' && Date.now() >= controlsUntil,
    hostCode,
    skipArmed: isSkipArmed(),
    stuck,
    notice: notice(now),
    introLine: now === 'intro' ? introLine() : '',
    waiting: now === 'waiting' ? waiting() : null,
    isStuck: (item) => troubleOf(item) !== null,
  })
  // Not beside a page of this browser that plays now.
  if (keepAwakeWanted)
    setKeepAwakeVideo(now !== 'moved' && (now !== 'playing' || clipHelps()))
  syncWideEntry()
}

function begin(): void {
  void resumeOrCreate().then((ready) => {
    failedToStart = ready === null
    if (ready === null) {
      render()
      window.setTimeout(begin, RETRY_MS)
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

bindRemote({ onAction, onTouch, onNote: probe })
keepKeysOnPage()
window.addEventListener('popstate', onPopState)
document.addEventListener('visibilitychange', onVisibility)
checkTypeface()
render()
begin()

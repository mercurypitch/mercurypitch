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
import { activeStageLayout } from '../src/stage-layout'
import type { PartyConnection } from './common'
import { byId, connectParty, randomHex } from './common'
import type { Trouble } from './song-link'
import type { MicSignState } from './stage-api'
import type { ScoreWant } from './tv-after'
import { createAfterSong, createOkGuard, needsBackEntry, scoreCardAction, shouldStageSong, } from './tv-after'
import { createCheerLights } from './tv-cheers'
import { checkTypeface, fillScreen, heapLine, holdScreen, setKeepAwakeVideo, } from './tv-device'
import { tvMicSignState } from './tv-mic-state'
import { stageIsHere } from './tv-on-phone'
import { createOriginal } from './tv-original'
import { createPause } from './tv-pause'
import type { PlayerEvents, StagePlayer } from './tv-player'
import { STALL_MS } from './tv-player'
import { createReceiver } from './tv-receiver'
import type { RemoteAction } from './tv-remote'
import { bindRemote, keepKeysOnPage } from './tv-remote'
import type { TvSession } from './tv-saved'
import { forgetSession, renderJoinCodes, resumeOrCreate } from './tv-session'
import { createSongPlayer } from './tv-song'
import { createTvVideoLyrics } from './tv-video-lyrics'
import { createVideos } from './tv-videos'
import type { Screen } from './tv-view'
import { fitQueue, renderScoreBar, renderTv } from './tv-view'
import { createTvVoice } from './tv-voice'
import type { WaitingCard } from './tv-waiting'
import { waitingCard } from './tv-waiting'
import { createWideEntry } from './tv-wide'
import { createYouTubePlayer } from './tv-youtube'
import type { VoicePrint } from './voice-print'

const INTRO_MS = 6000
/** OK this soon after the countdown ran out was meant to start the song. */
const LATE_START_MS = 700
const SKIP_CONFIRM_MS = 3000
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
/** The song a player has, once its intro is over. */
let loadedId: string | null = null
let player: StagePlayer | null = null
/** A player prepared during the intro, before it is loaded. */
let prepared: StagePlayer | null = null
/** The song whose intro card is up. */
let introId: string | null = null
let introEndsAt = 0
let introTimer = 0
let stallTimer = 0
let startedItselfAt = 0
/** What became of the song on stage, for the room: that it played to its end,
 * or couldn't play. Said again after a reconnect. */
let outcome: Extract<ClientMessage, { t: 'ended' | 'failed' }> | null = null
/** The voices heard since this page opened, by the song in the queue: the best
 * one comes back at the end of the night. */
const prints: Record<string, VoicePrint | undefined> = {}
/** The singer's phone is the microphone. */
let mic = false
let voiceState: MicSignState = 'off'
let stuck = false
let probeTimer = 0

/** The first press on skip: which song it was for, and how long it counts. */
let skipArmed = { itemId: '', until: 0 }
let skipTimer = 0
let hostCode = false
let hostCodeTimer = 0
/** The last song somebody pressed "Try again" for. */
let tried = ''
/** Our own stage opens over the whole screen; a video keeps the queue beside
 * it. Either way the remote's last word holds for the songs after. */
const wideFor = { video: false, song: true }
const wideEntry = createWideEntry(() => {
  if (original.cancel()) return
  if (screen() === 'score') {
    actOnScore('continue')
    return
  }
  setWide(false)
})
const okGuard = createOkGuard()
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
      videos.tell()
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

const send = (message: ClientMessage): void => {
  connection?.send(message)
}
const youtube = createYouTubePlayer(eventsOf(() => youtube))
const videoLyrics = createTvVideoLyrics(youtube.playback, send, probe, fitQueue)
const videos = createVideos({
  send,
  isMissing: youtube.isMissing,
  isHere: youtube.isApiReady,
  fetch: youtube.prepare,
})
const receiver = createReceiver({
  send,
  onChange: render,
  onNote: probe,
})
const lights = createCheerLights()
const original = createOriginal({
  send,
  onChange: render,
  onNote: probe,
})
const songs = createSongPlayer(
  eventsOf(() => songs),
  receiver,
  original,
  // The stage draws on when a card hides it.
  (...frame) => screen() === 'playing' && lights.paintOnStage(...frame),
)

const pause = createPause(send, document.visibilityState === 'hidden')

const voice = createTvVoice({
  send,
  onPitch: (at, midi, level) => songs.hear(at, midi, level),
  onLink: (isOn) => {
    mic = isOn
    songs.listen(isOn)
    render()
  },
  onState: (next) => {
    voiceState = next
    render()
  },
  onNote: probe,
})

/** What the singer who just finished gets, before the next one is up. */
const after = createAfterSong({
  onChange: render,
  onTick: () => renderScoreBar(screen() === 'score' ? after.card() : null),
  onOver: () => {
    follow()
    countAnew()
    render()
  },
  light: lights.up,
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
    noYouTube: youtube.isMissing(),
  })
}

function screen(): Screen {
  if (failedToStart) return 'error'
  if (gone || (party !== null && party.status === 'ended')) return 'ended'
  if (hasMoved) return 'moved'
  if (session === null) return 'loading'
  if (after.card() !== null) return 'score'
  if (!started) return 'welcome'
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
    behind: pause.isBehind(),
    receives: receiver.receives,
    songIds: receiver.songIds(),
    videos: videos.play(),
    after: true,
  })
}

function onMessage(message: ServerMessage): void {
  if (message.t === 'welcome') {
    probe(
      `connected | ${navigator.userAgent} | ${window.innerWidth}x${window.innerHeight}`,
    )
    if (message.noVideos === true) videos.wereRefused()
    // It may have been over while the connection was down.
    if (outcome !== null) connection?.send(outcome)
    receiver.onWelcome()
    original.tellAgain()
    return
  }
  if (message.t === 'signal')
    receiver.onSignal(message.itemId, message.sdp, message.n)
  if (message.t === 'relay')
    receiver.onRelay(message.itemId, message.servers, message.n)
  if (message.t === 'voice' || message.t === 'voiceRelay')
    voice.onMessage(message)
  if (message.t === 'retry') receiver.onRetry(message.itemId)
  if (message.t === 'cheer') after.onCheer(message)
  videoLyrics.onMessage(message)
  if (message.t === 'moved') {
    // To this very page: the hello of a connection it gave up came in late.
    if (message.page === PAGE) onOpen()
    else stepAside()
  }
  if (message.t === 'state') onState(message.s)
}

function onState(now: PublicState): void {
  const isBack = comesBack
  hasMoved = false
  comesBack = false
  party = now
  if (outcome !== null && currentItem()?.id !== outcome.itemId) outcome = null
  after.sync(party)
  videos.follow(party)
  original.follow(party)
  pause.follow(party)
  // OK was pressed before the room's first word was here.
  const isEarly = started && !seenFirstState && !pause.isBehind()
  if (isBack || isEarly) goOn()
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
  party = null
  after.close()
  pause.follow(null)
  receiver.follow(null)
  voice.follow(null)
  follow()
  render()
}

function comeBack(): void {
  comesBack = true
  seenFirstState = false
  // They may have played in the other tab since.
  videos.reset()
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

/** Follows the party state: a new song gets an intro card. */
function follow(): void {
  const current = currentItem()
  if (
    !shouldStageSong(
      current,
      after.card() !== null,
      outcome === null ? null : outcome.itemId,
    )
  ) {
    introId = null
    stopIntro()
    unload()
    return
  }
  if (current === null || loadedId === current.id || introId === current.id)
    return
  unload()
  startIntro(current)
}

function unload(): void {
  if (loadedId !== null) {
    probe(`unload | ${describe()}`)
    window.clearInterval(probeTimer)
    window.clearTimeout(stallTimer)
    pause.ended()
    stuck = false
    outcome = null
    loadedId = null
    player?.stop()
    player = null
  }
  if (prepared !== null) {
    prepared.stop()
    prepared = null
  }
  if (youtube.hasPlayer()) youtube.stop()
}

function startIntro(item: PublicItem): void {
  introId = item.id
  const next = playerFor(item)
  prepared = next
  next.prepare(item)
  introEndsAt = Date.now() + INTRO_MS
  stopIntro()
  introTimer = window.setInterval(tickIntro, 250)
}

function stopIntro(): void {
  window.clearInterval(introTimer)
}

/** The one called up gets the whole count once people can see it. */
function countAnew(): void {
  if (introId !== null && after.card() === null)
    introEndsAt = Date.now() + INTRO_MS
}

function tickIntro(): void {
  const current = currentItem()
  if (current === null || current.id !== introId) {
    stopIntro()
    return
  }
  render()
  if (after.card() !== null || Date.now() < introEndsAt || !started) return
  // The host paused before the song began, or nobody sees it: hold the card.
  if (pause.isPaused() || pause.isBehind()) return
  const next = playerFor(current)
  if (!next.isReady(current)) return
  stopIntro()
  // introEndsAt is 0 when OK started it.
  startedItselfAt = introEndsAt === 0 ? 0 : Date.now()
  introId = null
  loadedId = current.id
  prepared = null
  player = next
  after.next()
  pause.began(next, current.id)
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
  if (pause.isPaused()) return 'Paused. Press OK to start'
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
  if (!isSong()) videos.onPlaying()
  stuck = false
  window.clearTimeout(stallTimer)
  pause.onPlayer(false)
  render()
}

function onPaused(): void {
  pause.onPlayer(true)
  render()
}

function onEnded(): void {
  const item = currentItem()
  if (loadedId === null || outcome !== null) return
  const score = player?.score() ?? null
  const reason =
    score === null ? (player?.finish()?.voice ?? undefined) : undefined
  const endedId = loadedId
  if (item !== null && (score !== null || reason !== undefined))
    prints[item.id] = player?.print(voice.face()) ?? undefined
  // Stop audio, stage, lyrics and remove YouTube's player before the card comes.
  unload()
  videoLyrics.follow(false, null, party)
  outcome = {
    t: 'ended',
    itemId: endedId,
    ...(score !== null && { score }),
    ...(reason !== undefined && { voice: reason }),
  }
  if (item !== null) after.sung(item, score, reason)
  connection?.send(outcome)
}

/** The room skips the song and says why; the notice line shows it. */
function onFailed(code: number): void {
  if (loadedId === null || outcome !== null) return
  if (!isSong() && videos.onFailed(code, loadedId)) {
    // It starts afresh, should the room call the same one up again.
    unload()
    return
  }
  outcome = { t: 'failed', itemId: loadedId, code }
  pause.ended()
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

/** Whoever presses OK here wants the party to go on here. A page that nobody
 * saw any more may have paused it: another tab, or this one before a reload. */
function goOn(): void {
  if (pause.isPaused()) pause.ask(false)
}

function start(): void {
  if (started || session === null) return
  started = true
  goOn()
  if (fullScreenWanted) fillScreen()
  if (keepAwakeWanted) holdScreen()
  connection?.send({ t: 'ready' })
  render()
  tickIntro()
}

function newParty(): void {
  forgetSession(session)
  window.location.reload()
}

function actOnScore(want: ScoreWant): boolean {
  const card = after.card()
  const action = scoreCardAction(card, after.isRoomOwned(), want)
  if (action === null) return false
  if (action === 'noop') return true
  if (!started) start()
  if (action === 'close') {
    after.close()
    return true
  }
  const itemId = card?.room?.itemId
  if (itemId === undefined) return true
  if (action === 'hold') connection?.send({ t: 'hold', itemId })
  else connection?.send({ t: 'continue', itemId })
  return true
}

function onOk(): void {
  if (okGuard.isBlocked()) return
  const now = screen()
  if (now === 'welcome') {
    okGuard.arm()
    start()
  } else if (now === 'ended') {
    okGuard.arm()
    newParty()
  } else if (now === 'moved') {
    okGuard.arm()
    comeBack()
  } else if (now === 'idle') {
    if (againItem() !== null) {
      okGuard.arm()
      sendAgain()
    }
  } else if (now === 'waiting') {
    if (waiting() !== null) {
      okGuard.arm()
      tryNow()
    }
  } else if (now === 'score') {
    const decision = scoreCardAction(
      after.card(),
      after.isRoomOwned(),
      'toggle',
    )
    if (decision !== null && decision !== 'noop') okGuard.arm()
    actOnScore('toggle')
  } else if (now === 'intro') {
    okGuard.arm()
    goOn()
    introEndsAt = 0
    tickIntro()
  } else if (stuck) {
    okGuard.arm()
    stuck = false
    player?.play()
    render()
  } else if (Date.now() - startedItselfAt > LATE_START_MS) {
    pause.ask(!pause.isPaused())
  }
}

/** OK on the card of a song that can't play yet. */
function tryNow(): void {
  const card = waiting()
  if (card === null) return
  tried = card.item.id
  if (card.item.arrival === 'refused') videos.tryAgain()
  else receiver.askAgain(card.item.id)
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
  if (screen() === 'score') {
    actOnScore('continue')
    return
  }
  const item = skipItem()
  if (!started || item === null || inLobby()) return
  window.clearTimeout(skipTimer)
  if (isSkipArmed()) {
    skipArmed.until = 0
    connection?.send({ t: 'skip', itemId: item.id })
    // The next video may be another matter.
    if (item.arrival === 'refused') videos.tryAgain()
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
      if (screen() === 'score') return actOnScore('continue')
      if (screen() !== 'playing' || !isWide()) return false
      setWide(false)
      return true
    case 'play':
      return screen() === 'score' ? actOnScore('play') : pause.ask(false)
    case 'pause':
      return screen() === 'score' ? actOnScore('hold') : pause.ask(true)
    case 'toggle':
      return screen() === 'score'
        ? actOnScore('toggle')
        : pause.ask(!pause.isPaused())
    default:
      return screen() === 'playing' && original.act(action)
  }
}

/** The buttons come back with any press, and step aside again after it. */
function onTouch(): void {
  pause.seen()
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

/** YouTube's terms allow no play nobody can see: a hidden TV page pauses the
 * party until it's in front again. A song called up meanwhile waits. */
function onVisibility(): void {
  probe(`page ${document.visibilityState}`)
  const isHidden = document.visibilityState === 'hidden'
  pause.turn(isHidden)
  // Whoever leaves this tab before the room has answered wants another one.
  if (isHidden) comesBack = false
  else {
    countAnew()
    if (started && keepAwakeWanted) holdScreen()
  }
}

// ── Page ─────────────────────────────────────────────────────

function notice(now: Screen): string {
  if (noticeText !== '') return noticeText
  return now === 'welcome' && youtube.isMissing()
    ? 'YouTube didn’t load. This network may block it.'
    : ''
}

function render(): void {
  const now = screen()
  if (hostCode && !inLobby()) {
    hostCode = false
    window.clearTimeout(hostCodeTimer)
  }
  const orig = original.view()
  const current = currentItem()
  songs.micState(tvMicSignState(party, current, voiceState))
  songs.layout(activeStageLayout(party === null ? undefined : party.layout))
  renderTv({
    screen: now,
    session,
    party,
    current,
    again: againItem(),
    mic,
    after: after.card(),
    print: (itemId) => prints[itemId] ?? null,
    encore: lights.encore,
    online,
    wasOnline,
    wide: isWide(),
    song: isSong(),
    original: orig,
    paused: pause.isPaused(),
    bare:
      !pause.isPaused() &&
      !stuck &&
      noticeText === '' &&
      !orig.hasArrows &&
      Date.now() >= controlsUntil,
    hostCode,
    skipArmed: isSkipArmed(),
    stuck,
    notice: notice(now),
    introLine: now === 'intro' ? introLine() : '',
    waiting: now === 'waiting' ? waiting() : null,
    isTrying: waiting()?.item.id === tried,
    isStuck: (item) => troubleOf(item) !== null,
  })
  videoLyrics.follow(now === 'playing', current, party)
  // Not beside a page of this browser that plays now.
  if (keepAwakeWanted)
    setKeepAwakeVideo(now !== 'moved' && (now !== 'playing' || clipHelps()))
  wideEntry.follow(
    needsBackEntry(now, started, current !== null, isWide(), orig.hasArrows),
  )
}

function begin(): void {
  void resumeOrCreate(stageIsHere).then((ready) => {
    failedToStart = ready === null
    if (ready === null) {
      render()
      window.setTimeout(begin, RETRY_MS)
      return
    }
    session = ready
    youtube.prepare()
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

bindRemote({
  onAction,
  isSliding: () => screen() === 'playing' && original.view().hasArrows,
  onTouch,
  onNote: probe,
})
keepKeysOnPage()
document.addEventListener('visibilitychange', onVisibility)
checkTypeface()
render()
begin()

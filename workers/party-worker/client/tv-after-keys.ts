// ============================================================
// Party TV remote keys and between-songs guards
// ============================================================
//
// Maps TV remote presses across lobby, intro, playing and between-songs end
// cards, guards accidental double OK presses, and owns skip-confirm and
// full-screen control-bar timers.

import type { PublicAfter } from '../src/after-song'
import type { ClientMessage, PublicItem } from '../src/protocol'
import type { RemoteAction } from './tv-remote'

/** Two OK presses this close together count as one after a screen or card change. */
export const OK_GUARD_MS = 700
/** OK this soon after the countdown ran out was meant to start the song. */
const LATE_START_MS = 700
const SKIP_CONFIRM_MS = 3000
/** In full screen the buttons step aside this long after the last press. */
const CONTROLS_MS = 4000

export type ScoreWant = 'toggle' | 'hold' | 'continue' | 'play'
export type ScoreDecision = 'hold' | 'continue' | 'close' | 'noop'
export interface ScoreCardRef {
  item: PublicItem
  room?: PublicAfter
}

/** Decides what a remote press does on an end card. Pause (`hold`) only holds
 * a counting card and never continues or closes; Play only continues. */
export function scoreCardAction(
  card: ScoreCardRef | null,
  roomOwned: boolean,
  want: ScoreWant,
): ScoreDecision | null {
  if (card === null) return null
  if (!roomOwned) return want === 'hold' ? 'noop' : 'close'
  const room = card.room
  const counting = room === undefined || room.kind === 'counting'
  if (want === 'continue') return 'continue'
  if (want === 'hold') return counting ? 'hold' : 'noop'
  if (want === 'play') return counting ? 'noop' : 'continue'
  return counting ? 'hold' : 'continue'
}

export interface OkGuard {
  isBlocked(now?: number): boolean
  arm(now?: number): void
  clear(): void
}

export function createOkGuard(windowMs = OK_GUARD_MS): OkGuard {
  let until = 0
  return {
    isBlocked: (now = Date.now()) => now < until,
    arm: (now = Date.now()) => {
      until = now + windowMs
    },
    clear: () => {
      until = 0
    },
  }
}

/** True only when the TV should open an intro and prepare a player for `current`. */
export function shouldStageSong(
  current: PublicItem | null,
  showingAfter: boolean,
  pendingOutcomeItemId: string | null,
): boolean {
  if (current === null || showingAfter) return false
  return pendingOutcomeItemId === null || pendingOutcomeItemId !== current.id
}

/** True when Back should stay on /tv (full screen, open slider, the scoreboard
 * or any end card). */
export function needsBackEntry(
  screen: string,
  started: boolean,
  hasCurrent: boolean,
  wide: boolean,
  sliding: boolean,
): boolean {
  return (
    screen === 'score' ||
    screen === 'board' ||
    (started && hasCurrent && (wide || sliding))
  )
}

export interface TvRemoteHost {
  screen(): string
  inLobby(): boolean
  isStarted(): boolean
  isOnline(): boolean
  isWide(): boolean
  setWide(next: boolean): void
  isStuck(): boolean
  unstick(): void
  startedItselfAt(): number
  hasCurrent(): boolean
  hasAgain(): boolean
  hasWaiting(): boolean
  skipItem(): PublicItem | null
  afterCard(): ScoreCardRef | null
  isRoomOwned(): boolean
  closeAfter(): void
  start(): void
  newParty(): void
  comeBack(): void
  sendAgain(): void
  tryNow(): void
  startIntroNow(): void
  tryVideosAgain(): void
  toggleHostCode(): void
  /** The scoreboard can come up here: between two songs, once somebody sang. */
  hasBoard(): boolean
  setPaused(paused: boolean): boolean
  togglePause(): boolean
  originalAct(action: RemoteAction): boolean
  onSeen(): void
  send(message: ClientMessage): void
  render(): void
}

export interface TvRemoteActions {
  onAction(action: RemoteAction): boolean
  /** A press has just put the scoreboard up or taken it down. What comes right
   * after it does nothing, and Back doesn't leave the page. */
  isHasty(): boolean
  actOnScore(want: ScoreWant): boolean
  onTouch(): void
  isSkipArmed(): boolean
  areControlsHidden(): boolean
}

export function createTvRemoteActions(host: TvRemoteHost): TvRemoteActions {
  const okGuard = createOkGuard()
  /** Runs from the press that put the scoreboard up or took it down. */
  const boardGuard = createOkGuard()
  /** The first press on skip: which song it was for, and how long it counts. */
  let skipArmed = { itemId: '', until: 0 }
  let skipTimer = 0
  let controlsUntil = 0
  let controlsTimer = 0

  function actOnScore(want: ScoreWant): boolean {
    const card = host.afterCard()
    const action = scoreCardAction(card, host.isRoomOwned(), want)
    if (action === null) return false
    if (action === 'noop') return true
    if (!host.isStarted()) host.start()
    if (action === 'close') {
      host.closeAfter()
      return true
    }
    const itemId = card?.room?.itemId ?? card?.item.id
    if (itemId === undefined) return true
    if (action === 'hold') host.send({ t: 'hold', itemId })
    else host.send({ t: 'continue', itemId })
    return true
  }

  function onOkPlaying(): void {
    if (host.isStuck()) {
      okGuard.arm()
      host.unstick()
      return
    }
    if (Date.now() - host.startedItselfAt() > LATE_START_MS) {
      host.togglePause()
    }
  }

  /** The scoreboard up, or down again. */
  function setBoard(open: boolean): boolean {
    if (open && !host.hasBoard()) return false
    if (!host.isStarted()) host.start()
    host.send({ t: 'scoreboard', open })
    // Without the room nothing comes of it, and Back stays free to leave.
    if (!host.isOnline()) return true
    boardGuard.arm()
    host.render()
    window.setTimeout(host.render, OK_GUARD_MS + 50)
    return true
  }

  function onOk(): void {
    if (okGuard.isBlocked()) return
    switch (host.screen()) {
      case 'board':
        setBoard(false)
        return
      case 'welcome':
        okGuard.arm()
        host.start()
        return
      case 'ended':
        okGuard.arm()
        host.newParty()
        return
      case 'moved':
        okGuard.arm()
        host.comeBack()
        return
      case 'idle':
        if (host.hasAgain()) {
          okGuard.arm()
          host.sendAgain()
        }
        return
      case 'waiting':
        if (host.hasWaiting()) {
          okGuard.arm()
          host.tryNow()
        }
        return
      case 'score': {
        const decision = scoreCardAction(
          host.afterCard(),
          host.isRoomOwned(),
          'toggle',
        )
        if (decision !== null && decision !== 'noop') okGuard.arm()
        actOnScore('toggle')
        return
      }
      case 'intro':
        okGuard.arm()
        host.startIntroNow()
        return
      default:
        onOkPlaying()
    }
  }

  /** Only for the song it was pressed for: another may have come on since. */
  function isSkipArmed(): boolean {
    const item = host.skipItem()
    return (
      item !== null &&
      item.id === skipArmed.itemId &&
      Date.now() < skipArmed.until
    )
  }

  function onSkip(): void {
    if (host.screen() === 'board') {
      setBoard(false)
      return
    }
    if (host.screen() === 'score') {
      actOnScore('continue')
      return
    }
    const item = host.skipItem()
    if (!host.isStarted() || item === null || host.inLobby()) return
    window.clearTimeout(skipTimer)
    if (isSkipArmed()) {
      skipArmed.until = 0
      host.send({ t: 'skip', itemId: item.id })
      // The next video may be another matter.
      if (item.arrival === 'refused') host.tryVideosAgain()
    } else {
      skipArmed = { itemId: item.id, until: Date.now() + SKIP_CONFIRM_MS }
      skipTimer = window.setTimeout(host.render, SKIP_CONFIRM_MS + 50)
    }
    host.render()
  }

  function onBack(): boolean {
    const now = host.screen()
    if (now === 'board') return setBoard(false)
    if (now === 'score') return actOnScore('continue')
    if (now !== 'playing' || !host.isWide()) return false
    host.setWide(false)
    return true
  }

  function onUpDown(): boolean {
    if (host.inLobby() || host.screen() === 'waiting') {
      host.toggleHostCode()
      return true
    }
    if (!host.hasCurrent()) return false
    host.setWide(!host.isWide())
    return true
  }

  function onMediaKey(action: 'play' | 'pause' | 'toggle'): boolean {
    if (host.screen() === 'board') return action === 'pause' || setBoard(false)
    if (host.screen() === 'score') {
      const want: ScoreWant = action === 'pause' ? 'hold' : action
      return actOnScore(want)
    }
    if (action === 'play') return host.setPaused(false)
    if (action === 'pause') return host.setPaused(true)
    return host.togglePause()
  }

  function onAction(action: RemoteAction): boolean {
    // A hasty second press of any key would start the next song, or close what
    // has just come up. Back has used up its step in the history, and the
    // drawing gives it a new one.
    if (boardGuard.isBlocked()) {
      host.render()
      return true
    }
    if (action !== 'ok') okGuard.clear()
    switch (action) {
      case 'ok':
        onOk()
        return true
      case 'skip':
        onSkip()
        return true
      case 'updown':
        return onUpDown()
      case 'wide':
        host.setWide(!host.isWide())
        return true
      case 'again':
        host.sendAgain()
        return true
      case 'host':
        host.toggleHostCode()
        return true
      case 'back':
        return onBack()
      case 'play':
      case 'pause':
      case 'toggle':
        return onMediaKey(action)
      case 'scoreboard':
        return setBoard(host.screen() !== 'board')
      case 'slide':
        // The left arrow: the original singer's slider during a song, the
        // scoreboard between two.
        return host.screen() === 'playing'
          ? host.originalAct(action)
          : setBoard(host.screen() !== 'board')
      default:
        return host.screen() === 'playing' && host.originalAct(action)
    }
  }

  /** The buttons come back with any press, and step aside again after it. */
  function onTouch(): void {
    host.onSeen()
    const wereAway = Date.now() >= controlsUntil
    controlsUntil = Date.now() + CONTROLS_MS
    window.clearTimeout(controlsTimer)
    controlsTimer = window.setTimeout(host.render, CONTROLS_MS + 50)
    if (wereAway) host.render()
  }

  return {
    onAction,
    actOnScore,
    onTouch,
    isSkipArmed,
    areControlsHidden: () => Date.now() >= controlsUntil,
    isHasty: () => boardGuard.isBlocked(),
  }
}

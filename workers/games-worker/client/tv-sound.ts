// ============================================================
// Party Games TV sound — cues, quiz voice, screen-awake clip, and the way back
// ============================================================
//
// Everything on the TV stage that another app can take away. All of it comes
// back when the page does, or with the first press after that. While sound can
// only come with a press, the sound button says so.

import type { CheerSoundKind } from '../../party-shared/client/audio-cues'
import { createAudioCues } from '../../party-shared/client/audio-cues'
import { byId, setHtml, setText } from '../../party-shared/client/dom'
import { partyIconSvg } from '../../party-shared/client/icons'
import { watchReturns } from '../../party-shared/client/page-return'
import { holdScreen, KEY, setKeepAwakeVideo, } from '../../party-shared/client/tv-device'
import type { GamesCopy } from '../src/i18n-hr'
import type { PublicRoomState } from '../src/protocol'
import { createQuizVoicePlayer, shouldUnlockQuizVoiceForAction, shouldUnlockQuizVoiceForKey, } from './tv-quiz-voice'

const KEEP_AWAKE_SRC = '/games/build/keepawake.mp4'
/** From the press of the pointer to its click. */
const CLICK_MS = 2000

export interface TvSoundOptions {
  /** The room on this stage, or null while it shows none. */
  getRoom(): PublicRoomState | null
  getCopy(): GamesCopy
  onQuestionRead(): void
}

export interface TvSound {
  /** For a press that goes on with the game: sound, and a screen that stays on. */
  start(): void
  unlock(): void
  /** For every key. True when the sound button had asked for this OK: it brings
   * the sound back, and must not close a vote as well. */
  takeKey(event: KeyboardEvent): boolean
  /** The same for a click: OK on a remote with a pointer clicks what is under it. */
  takeClick(): boolean
  /** The sound button. */
  toggle(): void
  renderButton(): void
  /** The room has a new state on the stage. */
  follow(isFirst: boolean): void
  playPhase(room: PublicRoomState): void
  playTick(secondsLeft: number): void
  cheer(kind: CheerSoundKind): void
  stopVoice(): void
  isSpeaking(): boolean
  listen(): void
}

export function createTvSound(opts: TvSoundOptions): TvSound {
  let isAwakeWanted = false
  let hasTakenOk = false
  let takenPointerAt = 0

  const cues = createAudioCues({ onChange: renderButton })
  const voice = createQuizVoicePlayer({
    isMuted: cues.isMuted,
    onKeepAwakePause: () => {
      syncClip()
      renderButton()
    },
    onQuestionReadEnded: opts.onQuestionRead,
  })

  /** The muted clip that keeps the screen on. TVs have few video decoders, so it
   * gives way to the voice, and to the app that covers this page. */
  function syncClip(): void {
    const isOn =
      isAwakeWanted &&
      document.visibilityState !== 'hidden' &&
      !voice.needsAudioFocus(opts.getRoom())
    setKeepAwakeVideo(isOn, KEEP_AWAKE_SRC)
  }

  function isAsking(): boolean {
    if (opts.getRoom() === null || cues.isMuted()) return false
    return cues.needsPress() || voice.isBlocked()
  }

  /** Whether this press is for the sound alone. Where one has brought nothing,
   * the next ones go on with the game, and try the sound on the way. */
  function isPressForSound(): boolean {
    return isAsking() && (voice.isBlocked() || !cues.hasPressFailed())
  }

  function renderButton(): void {
    const copy = opts.getCopy()
    const isAsked = isAsking()
    const isOn = !isAsked && !cues.isMuted()
    const isForSound = isPressForSound()
    const asks = isForSound ? copy.pressForSound : copy.noSound
    const button = byId('btn-mute')
    button.className = isAsked ? 'pill is-asking' : 'pill is-icon-only'
    button.setAttribute(
      'aria-label',
      isAsked ? asks : isOn ? copy.unmuteAudio : copy.muteAudio,
    )
    setHtml('btn-mute-icon', partyIconSvg(isOn ? 'soundOn' : 'soundOff'))
    setText('btn-mute-label', isAsked ? asks : '')
    byId('btn-mute-label').hidden = !isAsked
    byId('controls').className = isForSound ? 'controls is-asking' : 'controls'
  }

  function unlock(): void {
    cues.unlock()
    voice.prime()
  }

  /** What every press does for the sound. One that moves the quiz on leaves a
   * question alone that nobody has read aloud yet. */
  function onPress(withVoice: boolean): void {
    unlock()
    if (withVoice) voice.unlock(opts.getRoom())
    voice.recover()
    renderButton()
  }

  function onPointer(event: Event): void {
    const target = event.target instanceof Element ? event.target : null
    const action =
      target?.closest('[data-action]')?.getAttribute('data-action') ?? null
    // The sound button's click has to find the sound as the room heard it.
    if (action === 'mute') return
    const isForSound = isPressForSound()
    if (isForSound) takenPointerAt = Date.now()
    onPress(isForSound || shouldUnlockQuizVoiceForAction(action))
  }

  function onReturn(): void {
    if (isAwakeWanted) holdScreen()
    // It can come back stopped or stuck, and says neither. So it starts over.
    setKeepAwakeVideo(false)
    syncClip()
    voice.recover()
  }

  function playQuizPhase(quiz: NonNullable<PublicRoomState['quiz']>): void {
    if (
      quiz.phase === 'answering' ||
      quiz.phase === 'stake_select' ||
      quiz.phase === 'final_wager'
    ) {
      cues.startChime()
      return
    }
    if (quiz.phase !== 'reveal') return
    const dramatic =
      quiz.stealOutcomes.some((s) => s.succeeded) ||
      quiz.bluffOutcomes.some((b) => b.succeeded) ||
      quiz.chaosRolls.some((r) => r.multiplier === 3 || r.multiplier === 0) ||
      quiz.isFinalQuestion
    if (dramatic) cues.twistHit()
    else cues.revealFanfare()
  }

  function playDebatePhase(
    debate: NonNullable<PublicRoomState['debate']>,
  ): void {
    if (debate.phase === 'twist_reveal') cues.twistHit()
    else if (debate.phase === 'arguing' || debate.phase === 'rebuttal') {
      cues.startChime()
    } else if (debate.phase === 'voting') cues.buzzer()
    else if (
      debate.phase === 'round_result' ||
      debate.phase === 'match_result'
    ) {
      cues.revealFanfare()
    }
  }

  return {
    start(): void {
      unlock()
      holdScreen()
      isAwakeWanted = true
      syncClip()
    },
    unlock,
    takeKey(event: KeyboardEvent): boolean {
      const key = event.keyCode || event.which
      // An OK that is held down repeats, and all of it goes the same way.
      const isAnswer = event.repeat ? hasTakenOk : isPressForSound()
      hasTakenOk = key === KEY.ok && isAnswer
      onPress(hasTakenOk || shouldUnlockQuizVoiceForKey(key))
      return hasTakenOk
    },
    takeClick(): boolean {
      const isForSound = Date.now() - takenPointerAt < CLICK_MS
      takenPointerAt = 0
      return isForSound
    },
    toggle(): void {
      // While the sound waits for a press, this one is to get it back.
      const isWaiting = isAsking() || cues.isLocked()
      if (cues.isMuted() || !isWaiting) cues.setMuted(!cues.isMuted())
      if (!cues.isMuted()) onPress(true)
      voice.sync(opts.getRoom())
      renderButton()
      syncClip()
    },
    renderButton,
    follow(isFirst: boolean): void {
      const room = opts.getRoom()
      if (voice.needsAudioFocus(room)) setKeepAwakeVideo(false)
      voice.sync(room, { initial: isFirst })
      syncClip()
    },
    playPhase(room: PublicRoomState): void {
      if (room.phase === 'scoreboard') cues.revealFanfare()
      if (room.phase !== 'playing') return
      if (room.quiz !== null) playQuizPhase(room.quiz)
      else if (room.debate !== null) playDebatePhase(room.debate)
    },
    playTick(secondsLeft: number): void {
      if (secondsLeft <= 3) cues.urgentTick()
      else cues.tick()
    },
    cheer: cues.cheer,
    stopVoice(): void {
      voice.stop()
      syncClip()
      renderButton()
    },
    isSpeaking: voice.isSpeaking,
    listen(): void {
      // Chrome 53 and Safari 12 have no pointerdown.
      document.addEventListener('pointerdown', onPointer, true)
      document.addEventListener('mousedown', onPointer, true)
      document.addEventListener('touchstart', onPointer, true)
      // Past every listener of the page: that press is over.
      window.addEventListener('click', () => {
        takenPointerAt = 0
      })
      document.addEventListener('visibilitychange', syncClip)
      window.addEventListener('pagehide', voice.stop)
      watchReturns(onReturn)
    },
  }
}

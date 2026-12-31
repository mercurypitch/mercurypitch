// ============================================================
// TV Quiz host voiceover player — Potjera-style synced Croatian MP3 playback
// ============================================================
//
// Uses a single <audio> element with monotonic run-ID cancellation, hard src
// teardown on stop, and a session played-clip set so no question or reveal can
// ever replay twice, leak across "Next question", or fire after answering.

import { KEY } from '../../party-shared/client/tv-device'
import { hasQuizVoice, quizVoiceUrl } from '../games/quiz/voice-demo'
import type { GamesClientMessage, PublicRoomState } from '../src/protocol'

export interface QuizVoiceOptions {
  readonly isMuted: () => boolean
  /** The voice starts or stops, or waits for a press. */
  readonly onKeepAwakePause: (paused: boolean) => void
  readonly onQuestionReadEnded: () => void
  readonly createAudio?: () => HTMLAudioElement
  readonly setTimer?: (fn: () => void, ms: number) => number
  readonly clearTimer?: (id: number) => void
}

export interface QuizVoiceSyncOptions {
  /** True on the very first state frame after page load / reload. */
  readonly initial?: boolean
}

export interface QuizVoicePlayer {
  sync(room: PublicRoomState | null, syncOpts?: QuizVoiceSyncOptions): void
  unlock(room: PublicRoomState | null): void
  /** Synchronously creates & primes the shared <audio> inside a user gesture (Chrome 53 / Safari 12). */
  prime(): void
  /** After a return or a press: brings back a voice that another app cut off. */
  recover(): void
  stop(): void
  isSpeaking(): boolean
  /** The browser refused to read the question aloud before a press. */
  isBlocked(): boolean
  /** True only while a voice clip is playing, queued, or due to play for this room state. */
  needsAudioFocus(room: PublicRoomState | null): boolean
}

const REVEAL_LEAD_MS = 350
/** A clip that plays has moved on within this time. */
const CUT_OFF_MS = 600
/** So long a clip that nobody has heard yet may still be loading. */
const LOAD_MS = 5000

/** True when a TV button action advances the quiz (so tapping it must NOT retry blocked reading). */
export function shouldUnlockQuizVoiceForAction(action: string | null): boolean {
  return action !== 'ok' && action !== 'next'
}

/** True when a TV remote key should retry an autoplay-blocked reading clip. */
export function shouldUnlockQuizVoiceForKey(key: number): boolean {
  return (
    key !== KEY.ok &&
    key !== KEY.right &&
    key !== KEY.colorGreen &&
    key !== KEY.colorYellow &&
    key !== KEY.digit1 &&
    key !== KEY.digit2
  )
}

/** True when sending this TV action must immediately tear down any active voiceover. */
export function shouldStopVoiceBeforeQuizAction(
  msg: GamesClientMessage | null,
): boolean {
  if (msg === null || msg.t !== 'quiz') return false
  const k = msg.action.kind
  return (
    k === 'start_answering' ||
    k === 'close_question' ||
    k === 'next_question' ||
    k === 'finish_game'
  )
}

function isAutoplayError(err: unknown): boolean {
  if (err === null || typeof err !== 'object') return false
  return (err as { name?: unknown }).name === 'NotAllowedError'
}

function hardStopAudio(el: HTMLAudioElement): void {
  try {
    el.pause()
    el.removeAttribute('src')
    el.load()
  } catch {
    // Element may not be attached or ready.
  }
}

function isVoiceInactive(
  room: PublicRoomState | null,
  isMuted: boolean,
): boolean {
  return (
    room === null ||
    room.gameId !== 'quiz' ||
    room.phase !== 'playing' ||
    room.scoreboardOpen ||
    room.quiz === null ||
    room.contentPack === 'en' ||
    !room.quizConfig.voiceHost ||
    isMuted
  )
}

function isOutsideQuizSession(room: PublicRoomState | null): boolean {
  return (
    room === null ||
    room.gameId !== 'quiz' ||
    room.phase !== 'playing' ||
    room.quiz === null
  )
}

function clipKeysFor(room: PublicRoomState): {
  qId: string
  qClipKey: string
  rClipKey: string
} | null {
  const quiz = room.quiz
  if (quiz === null) return null
  const qId = quiz.question.id
  const qBase = `${room.code}:${quiz.roundKey}:${qId}`
  return { qId, qClipKey: `${qBase}:q`, rClipKey: `${qBase}:r` }
}

function setVoicePillUi(speaking: boolean): void {
  if (typeof document === 'undefined') return
  const pill = document.getElementById('tv-voice-pill')
  if (pill === null) return
  pill.hidden = !speaking
  pill.className = speaking ? 'quiz-voice-pill is-speaking' : 'quiz-voice-pill'
}

export function createQuizVoicePlayer(opts: QuizVoiceOptions): QuizVoicePlayer {
  const makeAudio = opts.createAudio ?? (() => document.createElement('audio'))
  const setTimer =
    opts.setTimer ?? ((fn: () => void, ms: number) => window.setTimeout(fn, ms))
  const clearTimer =
    opts.clearTimer ?? ((id: number) => window.clearTimeout(id))

  let audio: HTMLAudioElement | null = null
  let hasAudioSrc = false
  let speaking = false
  let pendingTimer = 0
  let activeRunId = 0
  let playingRunId = 0
  let currentPart: 'q' | 'r' | null = null
  let currentPhase: string | null = null
  let currentClipKey = ''
  /** The clip has been heard, so it no longer waits for the network. */
  let hasBegun = false
  let cutOffTimer = 0
  let lastRoom: PublicRoomState | null = null
  let blockedRetryKey = ''
  /** Clip that is playing or about to play. */
  let activeClipKey = ''
  const playedClips = new Set<string>()

  function clearAudioSrc(el: HTMLAudioElement): void {
    if (!hasAudioSrc) return
    hasAudioSrc = false
    hardStopAudio(el)
  }

  function setSpeaking(next: boolean): void {
    if (speaking === next) return
    speaking = next
    opts.onKeepAwakePause(next)
    setVoicePillUi(next)
  }

  function ensureAudio(): HTMLAudioElement {
    if (audio !== null) return audio
    const el = makeAudio()
    el.preload = 'auto'
    el.addEventListener('playing', () => {
      if (playingRunId !== activeRunId || opts.isMuted()) {
        clearAudioSrc(el)
        setSpeaking(false)
      } else {
        if (!hasBegun) endWait()
        hasBegun = true
      }
    })
    el.addEventListener('ended', () => {
      if (playingRunId !== activeRunId) return
      const finishedPart = currentPart
      const finishedPhase = currentPhase
      currentPart = null
      currentPhase = null
      clearAudioSrc(el)
      setSpeaking(false)
      if (finishedPart === 'q' && finishedPhase === 'reading') {
        opts.onQuestionReadEnded()
      }
    })
    el.addEventListener('error', () => {
      if (playingRunId !== activeRunId) return
      activeRunId += 1
      const failedPart = currentPart
      const failedPhase = currentPhase
      currentPart = null
      currentPhase = null
      clearAudioSrc(el)
      setSpeaking(false)
      if (failedPart === 'q' && failedPhase === 'reading') {
        opts.onQuestionReadEnded()
      }
    })
    audio = el
    return el
  }

  function prime(): void {
    if (hasAudioSrc) return
    const el = ensureAudio()
    try {
      el.load()
    } catch {
      // Ignore if test double or unattached element throws.
    }
  }

  function stop(): void {
    activeRunId += 1
    blockedRetryKey = ''
    activeClipKey = ''
    if (pendingTimer !== 0) {
      clearTimer(pendingTimer)
      pendingTimer = 0
    }
    endWait()
    currentPart = null
    currentPhase = null
    if (audio !== null) clearAudioSrc(audio)
    setSpeaking(false)
  }

  function endWait(): void {
    if (cutOffTimer !== 0) clearTimer(cutOffTimer)
    cutOffTimer = 0
  }

  /** Another app can stop a clip without a word: no 'ended' and no 'error', so
   * the question would be read forever. A question still being read starts over;
   * after that the game has gone on, and the clip is dropped. One that nobody
   * has heard yet may only be on its way, and gets longer. */
  function recover(): void {
    const el = audio
    if (el === null || !speaking || cutOffTimer !== 0) return
    const runId = activeRunId
    const from = el.currentTime
    cutOffTimer = setTimer(
      () => {
        cutOffTimer = 0
        if (runId !== activeRunId || !speaking || el.currentTime !== from)
          return
        const isReading = currentPart === 'q' && currentPhase === 'reading'
        stop()
        if (!isReading) return
        playedClips.delete(currentClipKey)
        sync(lastRoom)
      },
      hasBegun ? CUT_OFF_MS : LOAD_MS,
    )
  }

  function handlePlayRejected(
    el: HTMLAudioElement,
    runId: number,
    clipKey: string,
    phase: string,
    err: unknown,
  ): void {
    if (runId !== activeRunId) return
    const waitsForPress = phase === 'reading' && isAutoplayError(err)
    if (waitsForPress) {
      blockedRetryKey = clipKey
      playedClips.delete(clipKey)
    }
    currentPart = null
    currentPhase = null
    clearAudioSrc(el)
    setSpeaking(false)
    if (phase === 'reading' && !waitsForPress) opts.onQuestionReadEnded()
  }

  function startClip(
    clipKey: string,
    questionId: string,
    part: 'q' | 'r',
    phase: string,
    delayMs: number,
  ): void {
    stop()
    activeClipKey = clipKey
    playedClips.add(clipKey)
    const runId = activeRunId
    const launch = (): void => {
      pendingTimer = 0
      if (runId !== activeRunId || opts.isMuted()) return
      const el = ensureAudio()
      playingRunId = runId
      currentPart = part
      currentPhase = phase
      currentClipKey = clipKey
      hasBegun = false
      setSpeaking(true)
      hasAudioSrc = true
      el.src = quizVoiceUrl(questionId, part)
      el.load()
      const p = el.play()
      if (p !== undefined && typeof p.then === 'function') {
        p.then(
          () => {
            if (playingRunId !== activeRunId || opts.isMuted()) {
              clearAudioSrc(el)
              setSpeaking(false)
            }
          },
          (err: unknown) => handlePlayRejected(el, runId, clipKey, phase, err),
        )
      }
    }
    if (delayMs > 0) {
      pendingTimer = setTimer(launch, delayMs)
    } else {
      launch()
    }
  }

  function syncActivePhase(room: PublicRoomState, initial: boolean): void {
    const quiz = room.quiz
    const keys = clipKeysFor(room)
    if (quiz === null || keys === null) return
    const { qId, qClipKey, rClipKey } = keys

    // Never talk over another question, also when its topic spin was missed.
    const isOwnClip = activeClipKey === qClipKey || activeClipKey === rClipKey
    if (activeClipKey !== '' && !isOwnClip) stop()

    if (
      quiz.phase === 'topic_spin' ||
      quiz.phase === 'stake_select' ||
      quiz.phase === 'final_wager' ||
      !hasQuizVoice(qId)
    ) {
      stop()
      return
    }

    if (initial && (quiz.phase === 'answering' || quiz.phase === 'reveal')) {
      playedClips.add(qClipKey)
      if (quiz.phase === 'reveal') playedClips.add(rClipKey)
      return
    }

    if (quiz.phase === 'reading') {
      if (!playedClips.has(qClipKey) && blockedRetryKey !== qClipKey) {
        startClip(qClipKey, qId, 'q', 'reading', 0)
      }
      return
    }

    if (quiz.phase === 'answering') {
      if (room.quizConfig.waitForRead) {
        playedClips.add(qClipKey)
        stop()
        return
      }
      if (playedClips.has(qClipKey)) return
      if (quiz.answeredCount > 0) {
        playedClips.add(qClipKey)
        return
      }
      startClip(qClipKey, qId, 'q', 'answering', 0)
      return
    }

    if (quiz.phase === 'reveal') {
      playedClips.add(qClipKey)
      if (!playedClips.has(rClipKey)) {
        startClip(rClipKey, qId, 'r', 'reveal', REVEAL_LEAD_MS)
      }
    }
  }

  function handleInactiveReadingInterruption(room: PublicRoomState): void {
    const quiz = room.quiz
    const keys = clipKeysFor(room)
    if (quiz === null || keys === null || quiz.phase !== 'reading') return
    if (room.scoreboardOpen) {
      // Allow reading to resume cleanly once the host closes the scoreboard.
      playedClips.delete(keys.qClipKey)
      return
    }
    if (opts.isMuted()) {
      opts.onQuestionReadEnded()
    }
  }

  function sync(
    room: PublicRoomState | null,
    syncOpts?: QuizVoiceSyncOptions,
  ): void {
    lastRoom = room
    if (isVoiceInactive(room, opts.isMuted())) {
      const wasReading =
        currentPart === 'q' &&
        currentPhase === 'reading' &&
        room !== null &&
        room.gameId === 'quiz' &&
        room.phase === 'playing' &&
        room.quiz?.phase === 'reading'
      stop()
      if (wasReading && room !== null) {
        handleInactiveReadingInterruption(room)
      }
      if (isOutsideQuizSession(room)) playedClips.clear()
      return
    }
    syncActivePhase(room as PublicRoomState, syncOpts?.initial === true)
  }

  function unlock(room: PublicRoomState | null): void {
    if (blockedRetryKey === '' || opts.isMuted() || room === null) return
    if (
      room.gameId !== 'quiz' ||
      room.phase !== 'playing' ||
      room.scoreboardOpen ||
      room.quiz === null ||
      room.quiz.phase !== 'reading'
    ) {
      blockedRetryKey = ''
      return
    }
    const keys = clipKeysFor(room)
    if (keys === null || blockedRetryKey !== keys.qClipKey) {
      blockedRetryKey = ''
      return
    }
    blockedRetryKey = ''
    sync(room)
  }

  function needsAudioFocus(room: PublicRoomState | null): boolean {
    if (speaking || pendingTimer !== 0) return true
    if (isVoiceInactive(room, opts.isMuted()) || room === null) return false
    const quiz = room.quiz
    const keys = clipKeysFor(room)
    if (quiz === null || keys === null || !hasQuizVoice(keys.qId)) return false
    if (quiz.phase === 'reading') {
      return (
        !playedClips.has(keys.qClipKey) && blockedRetryKey !== keys.qClipKey
      )
    }
    if (quiz.phase === 'answering') {
      return (
        !room.quizConfig.waitForRead &&
        quiz.answeredCount === 0 &&
        !playedClips.has(keys.qClipKey)
      )
    }
    if (quiz.phase === 'reveal') {
      return !playedClips.has(keys.rClipKey)
    }
    return false
  }

  return {
    sync,
    unlock,
    prime,
    recover,
    stop,
    isSpeaking: () => speaking,
    isBlocked: () => blockedRetryKey !== '',
    needsAudioFocus,
  }
}

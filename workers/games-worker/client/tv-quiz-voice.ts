// ============================================================
// TV Quiz host voiceover player — Potjera-style synced Croatian MP3 playback
// ============================================================
//
// Uses a single <audio> element with monotonic run-ID cancellation, hard src
// teardown on stop, and a session played-clip set so no question or reveal can
// ever replay twice, leak across "Next question", or fire after answering.

import { hasQuizVoice, quizVoiceUrl } from '../games/quiz/voice-demo'
import type { PublicRoomState } from '../src/protocol'

export interface QuizVoiceOptions {
  readonly isMuted: () => boolean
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
  stop(): void
  isSpeaking(): boolean
}

const REVEAL_LEAD_MS = 350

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
  let speaking = false
  let pendingTimer = 0
  let activeRunId = 0
  let playingRunId = 0
  let currentPart: 'q' | 'r' | null = null
  let currentPhase: string | null = null
  let blockedRetryKey = ''
  const playedClips = new Set<string>()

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
        hardStopAudio(el)
        setSpeaking(false)
      }
    })
    el.addEventListener('ended', () => {
      if (playingRunId !== activeRunId) return
      const finishedPart = currentPart
      const finishedPhase = currentPhase
      currentPart = null
      currentPhase = null
      hardStopAudio(el)
      setSpeaking(false)
      if (finishedPart === 'q' && finishedPhase === 'reading') {
        opts.onQuestionReadEnded()
      }
    })
    el.addEventListener('error', () => {
      if (playingRunId !== activeRunId) return
      currentPart = null
      currentPhase = null
      setSpeaking(false)
    })
    audio = el
    return el
  }

  function stop(): void {
    activeRunId += 1
    blockedRetryKey = ''
    if (pendingTimer !== 0) {
      clearTimer(pendingTimer)
      pendingTimer = 0
    }
    currentPart = null
    currentPhase = null
    if (audio !== null) hardStopAudio(audio)
    setSpeaking(false)
  }

  function handlePlayRejected(
    el: HTMLAudioElement,
    runId: number,
    clipKey: string,
    phase: string,
    err: unknown,
  ): void {
    if (runId !== activeRunId) return
    currentPart = null
    currentPhase = null
    hardStopAudio(el)
    setSpeaking(false)
    if (isAutoplayError(err) && phase === 'reading') {
      blockedRetryKey = clipKey
      playedClips.delete(clipKey)
    }
  }

  function startClip(
    clipKey: string,
    questionId: string,
    part: 'q' | 'r',
    phase: string,
    delayMs: number,
  ): void {
    stop()
    playedClips.add(clipKey)
    const runId = activeRunId
    const launch = (): void => {
      pendingTimer = 0
      if (runId !== activeRunId || opts.isMuted()) return
      const el = ensureAudio()
      playingRunId = runId
      currentPart = part
      currentPhase = phase
      setSpeaking(true)
      el.src = quizVoiceUrl(questionId, part)
      el.load()
      const p = el.play()
      if (p !== undefined && typeof p.then === 'function') {
        p.then(
          () => {
            if (runId !== activeRunId || opts.isMuted()) {
              hardStopAudio(el)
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
    if (quiz === null) return
    const qId = quiz.question.id
    const qBase = `${room.code}:${quiz.questionIndex}:${qId}`
    const qClipKey = `${qBase}:q`
    const rClipKey = `${qBase}:r`

    if (quiz.phase === 'topic_spin' || !hasQuizVoice(qId)) {
      stop()
      return
    }

    if (initial && (quiz.phase === 'answering' || quiz.phase === 'reveal')) {
      playedClips.add(qClipKey)
      if (quiz.phase === 'reveal') playedClips.add(rClipKey)
      return
    }

    if (quiz.phase === 'reading') {
      if (!playedClips.has(qClipKey)) {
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

  function sync(
    room: PublicRoomState | null,
    syncOpts?: QuizVoiceSyncOptions,
  ): void {
    if (isVoiceInactive(room, opts.isMuted())) {
      stop()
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
    const expected = `${room.code}:${room.quiz.questionIndex}:${room.quiz.question.id}:q`
    if (blockedRetryKey !== expected) {
      blockedRetryKey = ''
      return
    }
    blockedRetryKey = ''
    sync(room)
  }

  return {
    sync,
    unlock,
    stop,
    isSpeaking: () => speaking,
  }
}

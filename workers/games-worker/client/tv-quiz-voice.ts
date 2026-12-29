// ============================================================
// TV Quiz host voiceover player — Potjera-style synced Croatian MP3 playback
// ============================================================
//
// Uses a single <audio> element and pauses the keepawake video while voice is
// playing so LG webOS / Samsung Tizen single-media-pipeline TVs never stall.

import { hasQuizVoice, quizVoiceUrl } from '../games/quiz/voice-demo'
import type { PublicRoomState } from '../src/protocol'

export interface QuizVoiceOptions {
  readonly isMuted: () => boolean
  readonly onKeepAwakePause: (paused: boolean) => void
  readonly onQuestionReadEnded: () => void
}

export interface QuizVoicePlayer {
  sync(room: PublicRoomState | null): void
  unlock(room: PublicRoomState | null): void
  stop(): void
  isSpeaking(): boolean
}

const REVEAL_LEAD_MS = 350

export function createQuizVoicePlayer(opts: QuizVoiceOptions): QuizVoicePlayer {
  let audio: HTMLAudioElement | null = null
  let speaking = false
  let pendingTimer = 0
  let lastTriggerKey = ''
  let lastReadQuestionKey = ''
  let currentPart: 'q' | 'r' | null = null
  let currentPhase: string | null = null
  let activeRunId = 0
  let playBlocked = false

  function setSpeaking(next: boolean): void {
    if (speaking === next) return
    speaking = next
    opts.onKeepAwakePause(next)
    const pill = document.getElementById('tv-voice-pill')
    if (pill !== null) {
      pill.hidden = !next
      pill.className = next ? 'quiz-voice-pill is-speaking' : 'quiz-voice-pill'
    }
  }

  function ensureAudio(): HTMLAudioElement {
    if (audio !== null) return audio
    const el = document.createElement('audio')
    el.preload = 'auto'
    el.addEventListener('ended', () => {
      const finishedPart = currentPart
      const finishedPhase = currentPhase
      currentPart = null
      setSpeaking(false)
      if (finishedPart === 'q' && finishedPhase === 'reading') {
        opts.onQuestionReadEnded()
      }
    })
    el.addEventListener('error', () => {
      currentPart = null
      setSpeaking(false)
    })
    audio = el
    return el
  }

  function stop(): void {
    activeRunId += 1
    playBlocked = false
    window.clearTimeout(pendingTimer)
    pendingTimer = 0
    currentPart = null
    if (audio !== null) {
      try {
        audio.pause()
        audio.currentTime = 0
      } catch {
        // Element may not have loaded metadata yet.
      }
    }
    setSpeaking(false)
  }

  function startClip(
    questionId: string,
    part: 'q' | 'r',
    phase: string,
    delayMs: number,
  ): void {
    stop()
    const runId = activeRunId
    const launch = (): void => {
      if (runId !== activeRunId || opts.isMuted()) return
      const el = ensureAudio()
      currentPart = part
      currentPhase = phase
      setSpeaking(true)
      el.src = quizVoiceUrl(questionId, part)
      const p = el.play()
      if (p !== undefined && typeof p.catch === 'function') {
        p.catch(() => {
          if (runId === activeRunId) {
            currentPart = null
            playBlocked = true
            setSpeaking(false)
          }
        })
      }
    }
    if (delayMs > 0) {
      pendingTimer = window.setTimeout(launch, delayMs)
    } else {
      launch()
    }
  }

  function sync(room: PublicRoomState | null): void {
    if (
      room === null ||
      room.gameId !== 'quiz' ||
      room.phase !== 'playing' ||
      room.scoreboardOpen ||
      room.quiz === null ||
      !room.quizConfig.voiceHost ||
      opts.isMuted()
    ) {
      if (speaking || pendingTimer !== 0) stop()
      if (room === null || room.phase !== 'playing' || room.quiz === null) {
        lastTriggerKey = ''
        lastReadQuestionKey = ''
      }
      return
    }

    const quiz = room.quiz
    const qId = quiz.question.id
    const qKey = `${quiz.questionIndex}:${qId}`
    const triggerKey = `${qKey}:${quiz.phase}`
    currentPhase = quiz.phase

    if (quiz.phase === 'topic_spin') {
      if (speaking || pendingTimer !== 0) stop()
      lastTriggerKey = triggerKey
      return
    }

    if (triggerKey === lastTriggerKey) return
    lastTriggerKey = triggerKey

    if (!hasQuizVoice(qId)) {
      stop()
      return
    }

    if (quiz.phase === 'reading') {
      lastReadQuestionKey = qKey
      startClip(qId, 'q', 'reading', 0)
    } else if (quiz.phase === 'answering') {
      // If waitForRead was ON and we already started reading this question, stop
      // the read (host skipped ahead or read already ended) instead of restarting.
      if (lastReadQuestionKey === qKey) {
        stop()
      } else {
        lastReadQuestionKey = qKey
        startClip(qId, 'q', 'answering', 0)
      }
    } else if (quiz.phase === 'reveal') {
      startClip(qId, 'r', 'reveal', REVEAL_LEAD_MS)
    }
  }

  function unlock(room: PublicRoomState | null): void {
    if (!playBlocked || opts.isMuted()) return
    playBlocked = false
    lastTriggerKey = ''
    sync(room)
  }

  return {
    sync,
    unlock,
    stop,
    isSpeaking: () => speaking,
  }
}

import { describe, expect, it, vi } from 'vitest'
import { DEFAULT_DEBATE_CONFIG } from '../games/debate/types'
import { DEFAULT_QUIZ_CONFIG } from '../games/quiz/types'
import type { PublicRoomState } from '../src/protocol'
import { createQuizVoicePlayer } from './tv-quiz-voice'

interface FakeAudio {
  src: string
  preload: string
  playCalls: string[]
  pauseCalls: number
  loadCalls: number
  removeSrcCalls: number
  nextPlayPromise?: () => Promise<void>
  pause(): void
  load(): void
  removeAttribute(name: string): void
  play(): Promise<void>
  addEventListener(event: string, fn: () => void): void
  emit(event: string): void
}

function makeFakeAudio(): FakeAudio {
  const listeners: Record<string, Array<() => void>> = {}
  const el: FakeAudio = {
    src: '',
    preload: '',
    playCalls: [],
    pauseCalls: 0,
    loadCalls: 0,
    removeSrcCalls: 0,
    pause() {
      el.pauseCalls += 1
    },
    load() {
      el.loadCalls += 1
    },
    removeAttribute(name: string) {
      if (name === 'src') {
        el.src = ''
        el.removeSrcCalls += 1
      }
    },
    play() {
      el.playCalls.push(el.src)
      if (el.nextPlayPromise) {
        const fn = el.nextPlayPromise
        el.nextPlayPromise = undefined
        return fn()
      }
      return Promise.resolve()
    },
    addEventListener(event: string, fn: () => void) {
      listeners[event] = listeners[event] ?? []
      listeners[event]!.push(fn)
    },
    emit(event: string) {
      for (const fn of listeners[event] ?? []) fn()
    },
  }
  return el
}

function makeQuizRoom(
  overrides: {
    code?: string
    phase?: PublicRoomState['phase']
    scoreboardOpen?: boolean
    contentPack?: 'hr' | 'en'
    voiceHost?: boolean
    waitForRead?: boolean
    questionIndex?: number
    questionId?: string
    quizPhase?: 'topic_spin' | 'reading' | 'answering' | 'reveal'
    answeredCount?: number
  } = {},
): PublicRoomState {
  return {
    code: overrides.code ?? 'ABCD2345',
    gameId: 'quiz',
    theme: 'obsidian',
    locale: 'hr',
    contentPack: overrides.contentPack ?? 'hr',
    phase: overrides.phase ?? 'playing',
    scoreboardOpen: overrides.scoreboardOpen ?? false,
    tvOnline: true,
    tvReady: true,
    players: [],
    debateConfig: { ...DEFAULT_DEBATE_CONFIG },
    debate: null,
    quizConfig: {
      ...DEFAULT_QUIZ_CONFIG,
      voiceHost: overrides.voiceHost ?? true,
      waitForRead: overrides.waitForRead ?? true,
    },
    quiz: {
      questionIndex: overrides.questionIndex ?? 0,
      totalQuestions: 12,
      topicName: 'Hrvatska',
      phase: overrides.quizPhase ?? 'reading',
      phaseEndsAt: null,
      phaseDurationMs: null,
      question: {
        id: overrides.questionId ?? 'q-aps-1',
        topicId: 'apsurd',
        kind: 'choice',
        prompt: 'Najmanji grad?',
      },
      answeredCount: overrides.answeredCount ?? 0,
      totalPlayersCount: 3,
      optionCounts: [],
      answerRows: [],
      stealOutcomes: [],
      closestEstimateGuestIds: [],
      teamStandings: [],
      myQuiz: null,
    },
    notice: null,
  }
}

function makeFakeClock() {
  let nextId = 1
  const timers = new Map<number, () => void>()
  return {
    setTimer(fn: () => void, _ms: number): number {
      const id = nextId
      nextId += 1
      timers.set(id, fn)
      return id
    },
    clearTimer(id: number): void {
      timers.delete(id)
    },
    flushAll(): void {
      const list = [...timers.entries()]
      timers.clear()
      for (const [, fn] of list) fn()
    },
    pendingCount(): number {
      return timers.size
    },
  }
}

describe('createQuizVoicePlayer', () => {
  it('never replays a question or reveal twice across repeated state frames, scoreboard peeks, or mute toggles', () => {
    const audio = makeFakeAudio()
    const clock = makeFakeClock()
    let muted = false
    const onEnded = vi.fn()
    const player = createQuizVoicePlayer({
      isMuted: () => muted,
      onKeepAwakePause: vi.fn(),
      onQuestionReadEnded: onEnded,
      createAudio: () => audio as unknown as HTMLAudioElement,
      setTimer: clock.setTimer,
      clearTimer: clock.clearTimer,
    })

    const reading = makeQuizRoom({ quizPhase: 'reading' })
    player.sync(reading)
    player.sync(reading)
    expect(audio.playCalls).toEqual(['/games/audio/quiz/q-aps-1-q.mp3'])

    // Audio finishes -> advances to answering once.
    audio.emit('ended')
    expect(onEnded).toHaveBeenCalledTimes(1)

    // Entering answering with waitForRead=true must stop and never restart -q.mp3.
    player.sync(makeQuizRoom({ quizPhase: 'answering' }))
    expect(audio.playCalls).toEqual(['/games/audio/quiz/q-aps-1-q.mp3'])

    // Entering reveal plays -r.mp3 once after delay.
    player.sync(makeQuizRoom({ quizPhase: 'reveal' }))
    clock.flushAll()
    expect(audio.playCalls).toEqual([
      '/games/audio/quiz/q-aps-1-q.mp3',
      '/games/audio/quiz/q-aps-1-r.mp3',
    ])

    // Scoreboard peek + resume or mute + unmute must NOT replay reveal.
    player.sync(makeQuizRoom({ quizPhase: 'reveal', scoreboardOpen: true }))
    player.sync(makeQuizRoom({ quizPhase: 'reveal', scoreboardOpen: false }))
    muted = true
    player.sync(makeQuizRoom({ quizPhase: 'reveal' }))
    muted = false
    player.sync(makeQuizRoom({ quizPhase: 'reveal' }))
    clock.flushAll()
    expect(audio.playCalls).toEqual([
      '/games/audio/quiz/q-aps-1-q.mp3',
      '/games/audio/quiz/q-aps-1-r.mp3',
    ])
  })

  it('hard-stops pending reveal and in-flight play() when host presses Next question', async () => {
    const audio = makeFakeAudio()
    const clock = makeFakeClock()
    let resolvePlay: (() => void) | null = null
    audio.nextPlayPromise = () =>
      new Promise<void>((resolve) => {
        resolvePlay = resolve
      })

    const player = createQuizVoicePlayer({
      isMuted: () => false,
      onKeepAwakePause: vi.fn(),
      onQuestionReadEnded: vi.fn(),
      createAudio: () => audio as unknown as HTMLAudioElement,
      setTimer: clock.setTimer,
      clearTimer: clock.clearTimer,
    })

    // Reveal schedules -r.mp3, launches it while play() is still pending network load.
    player.sync(makeQuizRoom({ quizPhase: 'reveal' }))
    clock.flushAll()
    expect(audio.playCalls).toEqual(['/games/audio/quiz/q-aps-1-r.mp3'])

    // Host presses Next question -> enters topic_spin for question 1 -> stop() clears src.
    player.sync(
      makeQuizRoom({
        questionIndex: 1,
        questionId: 'q-hra-1',
        quizPhase: 'topic_spin',
      }),
    )
    expect(audio.src).toBe('')
    expect(audio.removeSrcCalls).toBeGreaterThan(0)
    const pausesBefore = audio.pauseCalls

    // Stale play() promise resolves late -> must immediately re-stop, never stay playing.
    resolvePlay!()
    await Promise.resolve()
    expect(audio.pauseCalls).toBeGreaterThan(pausesBefore)
    expect(player.isSpeaking()).toBe(false)
  })

  it('does not replay reveal or answering clips on unlock(), and only retries genuine NotAllowedError during reading', async () => {
    const audio = makeFakeAudio()
    const clock = makeFakeClock()
    const notAllowed = Object.assign(new Error('Autoplay blocked'), {
      name: 'NotAllowedError',
    })
    audio.nextPlayPromise = () => Promise.reject(notAllowed)

    const player = createQuizVoicePlayer({
      isMuted: () => false,
      onKeepAwakePause: vi.fn(),
      onQuestionReadEnded: vi.fn(),
      createAudio: () => audio as unknown as HTMLAudioElement,
      setTimer: clock.setTimer,
      clearTimer: clock.clearTimer,
    })

    const reading = makeQuizRoom({ quizPhase: 'reading' })
    player.sync(reading)
    await Promise.resolve()
    await Promise.resolve()
    expect(audio.playCalls).toHaveLength(1)

    // Clicking TV while still in reading retries once.
    player.unlock(reading)
    expect(audio.playCalls).toHaveLength(2)

    // If reveal fails with NotAllowedError, pressing Next question / unlock must NOT replay reveal.
    audio.nextPlayPromise = () => Promise.reject(notAllowed)
    const reveal = makeQuizRoom({ quizPhase: 'reveal' })
    player.sync(reveal)
    clock.flushAll()
    await Promise.resolve()
    await Promise.resolve()
    expect(audio.playCalls).toHaveLength(3)

    player.unlock(reveal)
    clock.flushAll()
    expect(audio.playCalls).toHaveLength(3)
  })

  it('never starts reading during answering when waitForRead is on, players already answered, or TV reloaded mid-round', () => {
    const audio = makeFakeAudio()
    const clock = makeFakeClock()
    const player = createQuizVoicePlayer({
      isMuted: () => false,
      onKeepAwakePause: vi.fn(),
      onQuestionReadEnded: vi.fn(),
      createAudio: () => audio as unknown as HTMLAudioElement,
      setTimer: clock.setTimer,
      clearTimer: clock.clearTimer,
    })

    // Host skipped topic_spin directly to answering while waitForRead=true -> stay silent.
    player.sync(makeQuizRoom({ waitForRead: true, quizPhase: 'answering' }))
    expect(audio.playCalls).toEqual([])

    // waitForRead=false, but someone already submitted an answer -> stay silent.
    player.sync(
      makeQuizRoom({
        questionIndex: 1,
        questionId: 'q-hra-1',
        waitForRead: false,
        quizPhase: 'answering',
        answeredCount: 1,
      }),
    )
    expect(audio.playCalls).toEqual([])

    // TV reloads directly into reveal (initial=true) -> stay silent.
    player.sync(
      makeQuizRoom({
        questionIndex: 2,
        questionId: 'q-jad-2',
        quizPhase: 'reveal',
      }),
      { initial: true },
    )
    clock.flushAll()
    expect(audio.playCalls).toEqual([])
  })
})

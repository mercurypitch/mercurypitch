import { describe, expect, it, vi } from 'vitest'
import { KEY } from '../../party-shared/client/tv-device'
import { DEFAULT_DEBATE_CONFIG } from '../games/debate/types'
import { DEFAULT_QUIZ_CONFIG } from '../games/quiz/types'
import type { PublicRoomState } from '../src/protocol'
import { createQuizVoicePlayer, shouldStopVoiceBeforeQuizAction, shouldUnlockQuizVoiceForAction, shouldUnlockQuizVoiceForKey, } from './tv-quiz-voice'

interface FakeAudio {
  src: string
  currentTime: number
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
    currentTime: 0,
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
    skipCount?: number
    quizPhase?:
      | 'topic_spin'
      | 'stake_select'
      | 'final_wager'
      | 'reading'
      | 'answering'
      | 'reveal'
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
      roundKey: `${overrides.questionIndex ?? 0}.${overrides.skipCount ?? 0}`,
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
      tacticalMode: true,
      tacticalStage: 'plain',
      isFinalQuestion: false,
      isPenultimateWarning: false,
      stakeNotices: [],
      activeBanner: null,
      activeBluffs: [],
      bluffOutcomes: [],
      chaosRolls: [],
      revealHeadline: null,
      preFinalPoints: {},
      finalRevealOrder: [],
      myQuiz: null,
    },
    notice: null,
    seenBySource: null,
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
    let resolvePlay: () => void = () => {}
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

    // Stale play() promise resolves late -> must stay stopped, never resume speaking,
    // and an unexpected late 'playing' event must also stay stopped.
    resolvePlay()
    await Promise.resolve()
    expect(audio.src).toBe('')
    expect(player.isSpeaking()).toBe(false)
    audio.emit('playing')
    expect(audio.src).toBe('')
    expect(player.isSpeaking()).toBe(false)
    expect(audio.pauseCalls).toBe(pausesBefore)
  })

  it('does NOT kill a newly started clip B when an older stale play() from clip A resolves late', async () => {
    const audio = makeFakeAudio()
    const clock = makeFakeClock()
    let resolveClipA: () => void = () => {}
    audio.nextPlayPromise = () =>
      new Promise<void>((resolve) => {
        resolveClipA = resolve
      })

    const player = createQuizVoicePlayer({
      isMuted: () => false,
      onKeepAwakePause: vi.fn(),
      onQuestionReadEnded: vi.fn(),
      createAudio: () => audio as unknown as HTMLAudioElement,
      setTimer: clock.setTimer,
      clearTimer: clock.clearTimer,
    })

    // Clip A starts on question 0 reading; its play() stays pending.
    player.sync(
      makeQuizRoom({
        questionIndex: 0,
        questionId: 'q-aps-1',
        quizPhase: 'reading',
      }),
    )
    expect(audio.playCalls).toEqual(['/games/audio/quiz/q-aps-1-q.mp3'])

    // Clip B starts on question 1 reading immediately before A's promise settles.
    player.sync(
      makeQuizRoom({
        questionIndex: 1,
        questionId: 'q-hra-1',
        quizPhase: 'reading',
      }),
    )
    expect(audio.playCalls).toEqual([
      '/games/audio/quiz/q-aps-1-q.mp3',
      '/games/audio/quiz/q-hra-1-q.mp3',
    ])
    const srcDuringB = audio.src
    const pausesBeforeLateA = audio.pauseCalls

    // Stale clip A promise now resolves -> must NOT stop clip B!
    resolveClipA()
    await Promise.resolve()
    expect(audio.src).toBe(srcDuringB)
    expect(audio.pauseCalls).toBe(pausesBeforeLateA)
    expect(player.isSpeaking()).toBe(true)
  })

  it('advances out of reading on load error, non-autoplay rejection, or mute, and resumes after scoreboard peek', async () => {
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

    // 1. Audio element error during reading advances ONCE even if play() also rejects
    let rejectErrPlay: (err: Error) => void = () => {}
    audio.nextPlayPromise = () =>
      new Promise<void>((_res, rej) => {
        rejectErrPlay = rej
      })
    const q0 = makeQuizRoom({
      questionIndex: 0,
      questionId: 'q-aps-1',
      quizPhase: 'reading',
    })
    player.sync(q0)
    audio.emit('error')
    rejectErrPlay(
      Object.assign(new Error('load failed'), { name: 'AbortError' }),
    )
    await Promise.resolve()
    await Promise.resolve()
    expect(onEnded).toHaveBeenCalledTimes(1)

    // 2. Non-autoplay play() rejection (e.g. NotSupportedError) advances cleanly
    audio.nextPlayPromise = () =>
      Promise.reject(
        Object.assign(new Error('decode failed'), {
          name: 'NotSupportedError',
        }),
      )
    const q1 = makeQuizRoom({
      questionIndex: 1,
      questionId: 'q-hra-1',
      quizPhase: 'reading',
    })
    player.sync(q1)
    await Promise.resolve()
    await Promise.resolve()
    expect(onEnded).toHaveBeenCalledTimes(2)

    // 3. Scoreboard peek during reading stops clip, then closing scoreboard resumes reading
    const q2 = makeQuizRoom({
      questionIndex: 2,
      questionId: 'q-jad-2',
      quizPhase: 'reading',
    })
    player.sync(q2)
    const countBeforePeek = audio.playCalls.length
    player.sync(
      makeQuizRoom({
        questionIndex: 2,
        questionId: 'q-jad-2',
        quizPhase: 'reading',
        scoreboardOpen: true,
      }),
    )
    expect(onEnded).toHaveBeenCalledTimes(2)
    player.sync(q2)
    expect(audio.playCalls.length).toBe(countBeforePeek + 1)

    // 4. Muting mid-read advances cleanly to answering so waitForRead never stalls
    muted = true
    player.sync(q2)
    expect(onEnded).toHaveBeenCalledTimes(3)
  })

  it('tracks needsAudioFocus accurately for keep-awake video, avoids idle reloads, and filters unlock gestures', async () => {
    const audio = makeFakeAudio()
    const clock = makeFakeClock()
    let muted = false
    const notAllowed = Object.assign(new Error('Autoplay blocked'), {
      name: 'NotAllowedError',
    })
    const player = createQuizVoicePlayer({
      isMuted: () => muted,
      onKeepAwakePause: vi.fn(),
      onQuestionReadEnded: vi.fn(),
      createAudio: () => audio as unknown as HTMLAudioElement,
      setTimer: clock.setTimer,
      clearTimer: clock.clearTimer,
    })

    // Muted or EN quiz never suppresses keep-awake video
    expect(
      player.needsAudioFocus(
        makeQuizRoom({ contentPack: 'en', quizPhase: 'reading' }),
      ),
    ).toBe(false)
    muted = true
    expect(player.needsAudioFocus(makeQuizRoom({ quizPhase: 'reading' }))).toBe(
      false,
    )
    muted = false

    // Voiced HR quiz suppresses keep-awake ONLY when speaking or clip is due
    const reading = makeQuizRoom({ quizPhase: 'reading' })
    expect(player.needsAudioFocus(reading)).toBe(true)
    audio.nextPlayPromise = () => Promise.reject(notAllowed)
    player.sync(reading)
    await Promise.resolve()
    await Promise.resolve()
    // Repeated reading state frames while autoplay-blocked must NOT spam play()
    player.sync(reading)
    player.sync(reading)
    expect(audio.playCalls).toHaveLength(1)
    expect(player.needsAudioFocus(reading)).toBe(false)

    // Idle stop() calls must not reload <audio> when no src is loaded
    const loadsBefore = audio.loadCalls
    player.stop()
    player.stop()
    expect(audio.loadCalls).toBe(loadsBefore)

    // Calling prime() AFTER an autoplay-blocked clip still calls load() inside a user gesture
    // so Safari 12 / Chrome 53 unlock the already-created <audio> element!
    player.prime()
    expect(audio.loadCalls).toBe(loadsBefore + 1)

    // After reading finishes and answering starts with waitForRead=true, keep-awake resumes
    player.unlock(reading)
    expect(player.needsAudioFocus(reading)).toBe(true)
    audio.emit('ended')
    const answering = makeQuizRoom({
      quizPhase: 'answering',
      waitForRead: true,
    })
    player.sync(answering)
    expect(player.needsAudioFocus(answering)).toBe(false)

    // Scoreboard / lobby / ended restore keep-awake immediately
    expect(player.needsAudioFocus(makeQuizRoom({ phase: 'scoreboard' }))).toBe(
      false,
    )
    expect(player.needsAudioFocus(makeQuizRoom({ phase: 'ended' }))).toBe(false)

    // Gesture & action filters
    expect(shouldUnlockQuizVoiceForAction('ok')).toBe(false)
    expect(shouldUnlockQuizVoiceForAction('next')).toBe(false)
    expect(shouldUnlockQuizVoiceForAction('mute')).toBe(true)
    expect(shouldUnlockQuizVoiceForAction(null)).toBe(true)
    expect(shouldUnlockQuizVoiceForKey(KEY.ok)).toBe(false)
    expect(shouldUnlockQuizVoiceForKey(KEY.right)).toBe(false)
    expect(shouldUnlockQuizVoiceForKey(KEY.digit1)).toBe(false)
    expect(shouldUnlockQuizVoiceForKey(KEY.digit2)).toBe(false)
    expect(shouldUnlockQuizVoiceForKey(KEY.digit3)).toBe(true)
    expect(
      shouldStopVoiceBeforeQuizAction({
        t: 'quiz',
        action: { kind: 'next_question' },
      }),
    ).toBe(true)
    expect(
      shouldStopVoiceBeforeQuizAction({
        t: 'quiz',
        action: { kind: 'hold_reveal' },
      }),
    ).toBe(false)
    expect(shouldStopVoiceBeforeQuizAction(null)).toBe(false)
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

describe('a voice that another app cut off', () => {
  const READ = '/games/audio/quiz/q-aps-1-q.mp3'
  const notAllowed = (): Promise<void> =>
    Promise.reject(
      Object.assign(new Error('Autoplay blocked'), { name: 'NotAllowedError' }),
    )

  function setUp() {
    const audio = makeFakeAudio()
    const clock = makeFakeClock()
    const onEnded = vi.fn()
    const player = createQuizVoicePlayer({
      isMuted: () => false,
      onKeepAwakePause: vi.fn(),
      onQuestionReadEnded: onEnded,
      createAudio: () => audio as unknown as HTMLAudioElement,
      setTimer: clock.setTimer,
      clearTimer: clock.clearTimer,
    })
    return { audio, clock, onEnded, player }
  }

  it('reads the question again from the start, and the round goes on after it', () => {
    const { audio, clock, onEnded, player } = setUp()
    player.sync(makeQuizRoom({ quizPhase: 'reading' }))
    audio.emit('playing')
    audio.currentTime = 1.4

    player.recover()
    player.recover()
    expect(clock.pendingCount()).toBe(1)
    clock.flushAll()
    expect(audio.playCalls).toEqual([READ, READ])
    expect(player.isSpeaking()).toBe(true)

    audio.emit('playing')
    audio.emit('ended')
    expect(onEnded).toHaveBeenCalledTimes(1)
  })

  it('reads a question that never began, and leaves one alone that was only slow', () => {
    for (const begins of [false, true]) {
      const { audio, clock, player } = setUp()
      player.sync(makeQuizRoom({ quizPhase: 'reading' }))
      player.recover()
      if (begins) {
        audio.emit('playing')
        audio.currentTime = 1.4
      }
      clock.flushAll()
      expect(audio.playCalls).toEqual(begins ? [READ] : [READ, READ])
      expect(player.isSpeaking()).toBe(true)
    }
  })

  it('notices a cut-off also right after a press that came while it was loading', () => {
    const { audio, clock, player } = setUp()
    player.sync(makeQuizRoom({ quizPhase: 'reading' }))
    player.recover()
    audio.emit('playing')
    audio.currentTime = 1.4
    player.recover()
    expect(clock.pendingCount()).toBe(1)
    clock.flushAll()
    expect(audio.playCalls).toEqual([READ, READ])
  })

  it('lets a clip be that plays on', () => {
    const { audio, clock, player } = setUp()
    player.sync(makeQuizRoom({ quizPhase: 'reading' }))
    audio.emit('playing')
    audio.currentTime = 1.4
    player.recover()
    audio.currentTime = 2
    clock.flushAll()
    expect(audio.playCalls).toEqual([READ])
    expect(player.isSpeaking()).toBe(true)
  })

  it('drops the clip where the game has gone on', () => {
    const { audio, clock, onEnded, player } = setUp()
    player.sync(makeQuizRoom({ quizPhase: 'reveal' }))
    clock.flushAll()
    audio.emit('playing')
    audio.currentTime = 1.4
    player.recover()
    clock.flushAll()
    expect(audio.playCalls).toHaveLength(1)
    expect(player.isSpeaking()).toBe(false)
    expect(onEnded).not.toHaveBeenCalled()

    // The next state must not start it again.
    player.sync(makeQuizRoom({ quizPhase: 'reveal' }))
    clock.flushAll()
    expect(audio.playCalls).toHaveLength(1)
  })

  it('leaves the next question alone', () => {
    const { audio, clock, player } = setUp()
    player.sync(makeQuizRoom({ quizPhase: 'reading' }))
    audio.emit('playing')
    player.recover()
    player.sync(
      makeQuizRoom({
        quizPhase: 'reading',
        questionIndex: 1,
        questionId: 'q-hra-1',
      }),
    )
    clock.flushAll()
    expect(audio.playCalls).toEqual([READ, '/games/audio/quiz/q-hra-1-q.mp3'])
  })

  it('waits for a press when the browser wants one first', async () => {
    const { audio, clock, player } = setUp()
    const reading = makeQuizRoom({ quizPhase: 'reading' })
    player.sync(reading)
    audio.emit('playing')
    player.recover()
    audio.nextPlayPromise = notAllowed
    clock.flushAll()
    await Promise.resolve()
    await Promise.resolve()
    expect(player.isBlocked()).toBe(true)

    player.unlock(reading)
    expect(player.isBlocked()).toBe(false)
    expect(audio.playCalls).toEqual([READ, READ, READ])
  })
})

describe('The host skips a question', () => {
  const APS_Q = '/games/audio/quiz/q-aps-1-q.mp3'
  const HRA_Q = '/games/audio/quiz/q-hra-1-q.mp3'

  function makePlayer() {
    const audio = makeFakeAudio()
    const clock = makeFakeClock()
    const onEnded = vi.fn()
    const player = createQuizVoicePlayer({
      isMuted: () => false,
      onKeepAwakePause: vi.fn(),
      onQuestionReadEnded: onEnded,
      createAudio: () => audio as unknown as HTMLAudioElement,
      setTimer: clock.setTimer,
      clearTimer: clock.clearTimer,
    })
    return { audio, onEnded, player }
  }

  it.each(['reading', 'answering'] as const)(
    'stops the voice at once and reads each new question a single time (%s)',
    (quizPhase) => {
      const { audio, onEnded, player } = makePlayer()
      const waitForRead = quizPhase === 'reading'
      const show = (skipCount: number, questionId: string) => {
        const spin = {
          questionId: 'hidden-0',
          quizPhase: 'topic_spin',
        } as const
        player.sync(makeQuizRoom({ skipCount, waitForRead, ...spin }))
        expect(audio.src).toBe('')
        expect(player.isSpeaking()).toBe(false)
        const open = { skipCount, waitForRead, questionId, quizPhase }
        player.sync(makeQuizRoom(open))
        player.sync(makeQuizRoom(open))
        expect(player.isSpeaking()).toBe(true)
      }
      show(0, 'q-aps-1')
      show(1, 'q-hra-1')
      expect(audio.playCalls).toEqual([APS_Q, HRA_Q])
      // Two skips in a small pack bring the first question back: read it again.
      show(2, 'q-aps-1')
      expect(audio.playCalls).toEqual([APS_Q, HRA_Q, APS_Q])
      // Cutting a clip off is not the end of the reading.
      expect(onEnded).not.toHaveBeenCalled()
    },
  )

  it('falls silent when the topic spin was missed and the new question stays unread', () => {
    const { audio, player } = makePlayer()
    const base = { waitForRead: false, quizPhase: 'answering' } as const
    player.sync(makeQuizRoom({ ...base, questionId: 'q-aps-1' }))
    expect(player.isSpeaking()).toBe(true)
    // The TV was offline for a moment; somebody has already answered.
    player.sync(
      makeQuizRoom({
        ...base,
        skipCount: 1,
        questionId: 'q-hra-1',
        answeredCount: 1,
      }),
    )
    expect(audio.src).toBe('')
    expect(player.isSpeaking()).toBe(false)
    expect(audio.playCalls).toEqual([APS_Q])
  })
})

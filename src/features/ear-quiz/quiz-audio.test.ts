import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { QuizQuestion } from '@/lib/ear/quiz-questions'
import { makeQuestion, scoreOfSound } from '@/lib/ear/quiz-questions'
import { TUNE } from '@/lib/ear/quiz-rounds'
import { createQuizPlayer } from './quiz-audio'

const heard = vi.hoisted(() => ({
  tones: [] as { midi: number; s: number; at: number; stop: () => void }[],
  clicks: [] as { at: number; cancel: () => void }[],
}))

vi.mock('@/lib/reference-tone', () => ({
  createGuideToneBus: () => ({}),
  closeGuideToneBus: vi.fn(),
  startReferenceTone: (_: AudioContext, midi: number, s: number) => {
    const tone = { midi, s, at: Date.now(), stop: vi.fn() }
    heard.tones.push(tone)
    return { ...tone, done: Promise.resolve() }
  },
}))
vi.mock('@/features/ear-lab/click-synth', () => ({
  scheduleClick: (_: AudioContext, at: number) => {
    const click = { at, cancel: vi.fn() }
    heard.clicks.push(click)
    return click
  },
}))
vi.mock('@/lib/audio-unlock', () => ({ unlockForPlayback: vi.fn() }))

const CLOCK_AT = 7

/** The page's one clock, for a test to stop and start as a phone would. It
 *  keeps the test's time while it runs. */
class Clock extends EventTarget {
  static last: Clock
  static opensAs = 'running'
  static tells: { step?: number; baseLatency?: number } = {}
  state = Clock.opensAs
  /** How fast it goes, by the page's own time. */
  rate = 1
  /** It tells the time in steps this long, in s, as one with a long buffer
   *  does. 0: it does not. */
  step = Clock.tells.step ?? 0
  /** The buffer it admits to. */
  baseLatency = Clock.tells.baseLatency ?? 0
  #stands = false
  #from = CLOCK_AT
  #since = Date.now()
  constructor() {
    super()
    Clock.last = this
  }
  get currentTime(): number {
    if (this.state !== 'running' || this.#stands) return this.#from
    const at = this.#from + ((Date.now() - this.#since) * this.rate) / 1000
    return this.step === 0 ? at : Math.floor(at / this.step) * this.step
  }
  /** Stands still from here, and goes on saying that it runs. */
  stand(): void {
    this.#from = this.currentTime
    this.#stands = true
  }
  go(): void {
    this.#since = Date.now()
    this.#stands = false
  }
  now(state: string, at = this.currentTime): void {
    this.#from = at
    this.#since = Date.now()
    this.state = state
    this.dispatchEvent(new Event('statechange'))
  }
  readonly suspend = vi.fn(async () => this.now('suspended'))
  readonly resume = vi.fn(async () => this.now('running'))
}

beforeEach(() => {
  vi.useFakeTimers({ now: 0 })
  heard.tones = []
  heard.clicks = []
  Clock.opensAs = 'running'
  Clock.tells = {}
  vi.stubGlobal('AudioContext', Clock)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe("the quiz's sound", () => {
  it.each(['tones', 'tune'] as const)(
    'sounds every note of the %s at the pitch and for the time it was given',
    (round) => {
      // 7 cents, so that a pitch rounded to a key would be told from it.
      const score = scoreOfSound(makeQuestion(round, round === 'tune' ? 5 : 7))
      createQuizPlayer().play(
        score,
        () => undefined,
        () => undefined,
        () => undefined,
      )
      vi.advanceTimersByTime(score.over)
      const asked = score.cues.flatMap(({ note }) => (note ? [note] : []))
      expect(asked.length).toBe(round === 'tune' ? 10 : 2)
      expect(heard.tones.map(({ midi, s }) => [midi, s])).toEqual(
        asked.map(({ midi, ms }) => [midi, ms / 1000]),
      )
      const [low, high] = [...asked.map(({ midi }) => midi)].sort(
        (a, b) => a - b,
      )
      if (round === 'tones') expect(high - low).toBeCloseTo(0.07, 5)
    },
  )

  it('starts each note as its light comes on, and says when the sound is over', () => {
    const score = scoreOfSound(makeQuestion('tones', 50))
    const lights: [number, number][] = []
    const over = vi.fn()
    createQuizPlayer().play(
      score,
      (cue) => lights.push([cue.lit, Date.now()]),
      over,
      () => undefined,
    )
    vi.advanceTimersByTime(score.over - 1)
    expect(over).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(over).toHaveBeenCalledOnce()
    expect(lights).toEqual(score.cues.map((cue) => [cue.lit, cue.at]))
    expect(heard.tones.map((tone) => tone.at)).toEqual([0, 720])
  })

  it('is over at its time, and not at a look that comes just before it', () => {
    // The clock is looked at 80 ms before four notes have been heard twice.
    const score = scoreOfSound(makeQuestion('tune', 4))
    const over = vi.fn()
    createQuizPlayer().play(
      score,
      () => undefined,
      over,
      () => undefined,
    )
    vi.advanceTimersByTime(score.over - 1)
    expect(over).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(over).toHaveBeenCalledOnce()
  })

  it('hands every click to the audio clock at once, at its own displaced time', () => {
    const score = scoreOfSound(makeQuestion('clicks', 40))
    createQuizPlayer().play(
      score,
      () => undefined,
      () => undefined,
      () => undefined,
    )
    expect(heard.clicks.map((click) => click.at)).toEqual(
      score.clicks.map((at) => CLOCK_AT + at),
    )
  })

  it('goes silent when stopped, the clicks still to come included', () => {
    const over = vi.fn()
    const lights = vi.fn()
    const player = createQuizPlayer()
    const stopClicks = player.play(
      scoreOfSound(makeQuestion('clicks', 40)),
      lights,
      over,
      () => undefined,
    )
    const stopTones = player.play(
      scoreOfSound(makeQuestion('tones', 40)),
      lights,
      over,
      () => undefined,
    )
    vi.advanceTimersByTime(100)
    lights.mockClear()
    stopClicks()
    stopTones()
    vi.advanceTimersByTime(10_000)
    expect(over).not.toHaveBeenCalled()
    expect(lights).not.toHaveBeenCalled()
    for (const click of heard.clicks) expect(click.cancel).toHaveBeenCalled()
    for (const tone of heard.tones) expect(tone.stop).toHaveBeenCalled()
  })
})

describe('a clock that is not running', () => {
  /** Plays a question, and keeps what the quiz is told. */
  const playing = (question: QuizQuestion) => {
    const score = scoreOfSound(question)
    const told = { lit: 0, held: false, over: vi.fn() }
    const player = createQuizPlayer()
    const stop = player.play(
      score,
      (cue) => (told.lit = cue.lit),
      told.over,
      (held) => (told.held = held),
    )
    return { score, told, stop, player }
  }
  const playClicks = () => playing(makeQuestion('clicks', 40))

  it('is waited for, and the question starts with it', () => {
    Clock.opensAs = 'suspended'
    const { score, told } = playClicks()
    vi.advanceTimersByTime(300)
    // A clock still waking from the tap is no news.
    expect(told.held).toBe(false)
    vi.advanceTimersByTime(5_000)
    expect(heard.clicks).toEqual([])
    expect(told).toMatchObject({ lit: 0, held: true })

    Clock.last.now('running', 9)
    expect(told.held).toBe(false)
    expect(heard.clicks.map((click) => click.at)).toEqual(
      score.clicks.map((at) => 9 + at),
    )
    vi.advanceTimersByTime(score.over)
    expect(told.over).toHaveBeenCalledOnce()
  })

  it('stopped by a call in the middle of a question, plays it again from the start', () => {
    const { score, told } = playClicks()
    vi.advanceTimersByTime(1_000)
    expect(told.lit).toBe(2)

    Clock.last.now('interrupted', 8)
    // Nothing is left on the clock to sound when it comes back.
    for (const click of heard.clicks) expect(click.cancel).toHaveBeenCalled()
    expect(told).toMatchObject({ lit: 0, held: true })
    vi.advanceTimersByTime(60_000)
    expect(told.over).not.toHaveBeenCalled()

    heard.clicks = []
    Clock.last.now('running', 8)
    expect(told.held).toBe(false)
    expect(heard.clicks.map((click) => click.at)).toEqual(
      score.clicks.map((at) => 8 + at),
    )
    vi.advanceTimersByTime(score.over)
    expect(told.over).toHaveBeenCalledOnce()
  })

  it('though it says so, is stopped and started, and the question with it', async () => {
    const { score, told } = playClicks()
    const clock = Clock.last
    clock.stand()
    vi.advanceTimersByTime(700)
    // Off the clock again before a pad could open on a silence.
    expect(told).toMatchObject({ lit: 0, held: true })
    for (const click of heard.clicks) expect(click.cancel).toHaveBeenCalled()

    heard.clicks = []
    clock.go()
    await vi.advanceTimersByTimeAsync(0)
    expect(clock.suspend).toHaveBeenCalledOnce()
    expect(told.held).toBe(false)
    expect(heard.clicks).toHaveLength(score.clicks.length)
    await vi.advanceTimersByTimeAsync(score.over)
    expect(told.over).toHaveBeenCalledOnce()
  })

  it('and still stands after that, waits for a press of play', async () => {
    const { score, told, player } = playClicks()
    const clock = Clock.last
    clock.stand()
    await vi.advanceTimersByTimeAsync(60_000)
    // Once by itself, and not over and over.
    expect(clock.suspend).toHaveBeenCalledOnce()
    expect(told).toMatchObject({ lit: 0, held: true })
    expect(told.over).not.toHaveBeenCalled()

    clock.go()
    player.wake()
    await vi.advanceTimersByTimeAsync(score.over)
    expect(told.held).toBe(false)
    expect(told.over).toHaveBeenCalledOnce()
  })

  it('and stops after the first look, is caught well before the end', async () => {
    const { score, told } = playing(makeQuestion('tune', TUNE.max))
    const clock = Clock.last
    vi.advanceTimersByTime(1_000)
    clock.stand()
    vi.advanceTimersByTime(400)
    expect(told).toMatchObject({ lit: 0, held: true })

    clock.go()
    await vi.advanceTimersByTimeAsync(0)
    expect(told.held).toBe(false)
    await vi.advanceTimersByTimeAsync(score.over - 1)
    expect(told.over).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(told.over).toHaveBeenCalledOnce()
  })

  it('and stopped just before the last click, is not over until it was heard', () => {
    const { score, told } = playClicks()
    vi.advanceTimersByTime(score.over - 250)
    Clock.last.stand()
    vi.advanceTimersByTime(1_000)
    expect(told.over).not.toHaveBeenCalled()
    expect(told).toMatchObject({ lit: 0, held: true })
  })

  it.each([
    ['clicks', 40, 1_000, 400],
    ['tune', TUNE.max, 2_000, 700],
  ] as const)(
    'and stands for a moment in the %s, plays them again: what came after it came late',
    async (round, size, from, ms) => {
      const { score, told } = playing(makeQuestion(round, size))
      const clock = Clock.last
      await vi.advanceTimersByTimeAsync(from)
      clock.stand()
      await vi.advanceTimersByTimeAsync(ms)
      clock.go()
      // More than was left of it, and less than all of it again.
      await vi.advanceTimersByTimeAsync(score.over - from)
      expect(clock.suspend).toHaveBeenCalledOnce()
      expect(told.over).not.toHaveBeenCalled()
      await vi.advanceTimersByTimeAsync(score.over)
      expect(told).toMatchObject({ lit: 0, held: false })
      expect(told.over).toHaveBeenCalledOnce()
    },
  )

  it('and stands for longer than that, waits for a press though it goes on', async () => {
    const { score, told, player } = playing(makeQuestion('tune', TUNE.max))
    const clock = Clock.last
    await vi.advanceTimersByTimeAsync(2_000)
    clock.stand()
    await vi.advanceTimersByTimeAsync(2_000)
    clock.go()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(told).toMatchObject({ lit: 0, held: true })
    expect(told.over).not.toHaveBeenCalled()

    player.wake()
    await vi.advanceTimersByTimeAsync(score.over)
    expect(told.held).toBe(false)
    expect(told.over).toHaveBeenCalledOnce()
  })

  it.each([0.94, 0.7])(
    'and goes at %f of the time, is waited for to the end of the longest tune',
    (rate) => {
      const { score, told } = playing(makeQuestion('tune', TUNE.max))
      const clock = Clock.last
      clock.rate = rate
      vi.advanceTimersByTime(score.over)
      expect(told.over).not.toHaveBeenCalled()
      vi.advanceTimersByTime(score.over / rate - score.over + 200)
      expect(clock.suspend).not.toHaveBeenCalled()
      expect(told).toMatchObject({ lit: 0, held: false })
      expect(told.over).toHaveBeenCalledOnce()
    },
  )

  it.each([
    ['clicks', 0.15, 0],
    ['clicks', 0.22, 0.22],
    ['clicks', 0.3, 0.3],
    ['tune', 0.15, 0],
    ['tune', 0.22, 0.22],
    ['tune', 0.3, 0.3],
  ] as const)(
    'and goes in steps, is left alone: %s, steps of %f s, a buffer of %f s',
    (round, step, baseLatency) => {
      Clock.tells = { step, baseLatency }
      const { score, told } = playing(
        makeQuestion(round, round === 'tune' ? TUNE.max : 40),
      )
      vi.advanceTimersByTime(score.over + step * 1000 + 200)
      expect(Clock.last.suspend).not.toHaveBeenCalled()
      expect(told).toMatchObject({ lit: 0, held: false })
      expect(told.over).toHaveBeenCalledOnce()
    },
  )

  it.each([0.22, 0.3, 0.45])(
    'and goes in steps of %f s it does not admit to, is started over once in the whole quiz',
    async (step) => {
      Clock.tells = { step }
      const player = createQuizPlayer()
      const told = { held: false, over: vi.fn() }
      for (let n = 1; n <= 6; n++) {
        const score = scoreOfSound(
          n % 2 === 1
            ? makeQuestion('clicks', 40)
            : makeQuestion('tune', TUNE.max),
        )
        player.play(
          score,
          () => undefined,
          told.over,
          (held) => (told.held = held),
        )
        await vi.advanceTimersByTimeAsync(score.over * 2 + 1_000)
        expect(told.held).toBe(false)
        expect(told.over).toHaveBeenCalledTimes(n)
      }
      expect(Clock.last.suspend).toHaveBeenCalledOnce()
    },
  )

  it('and only creeps, stands', async () => {
    const { told } = playClicks()
    Clock.last.rate = 0.15
    await vi.advanceTimersByTimeAsync(60_000)
    expect(told).toMatchObject({ lit: 0, held: true })
    expect(told.over).not.toHaveBeenCalled()
  })

  it('and is late when a call comes, does not end the question played after it', () => {
    const { score, told } = playing(makeQuestion('tune', TUNE.max))
    const clock = Clock.last
    clock.rate = 0.97
    vi.advanceTimersByTime(score.over + 100)
    clock.now('interrupted')
    clock.now('running')
    vi.advanceTimersByTime(1_000)
    expect(told).toMatchObject({ held: false })
    expect(told.over).not.toHaveBeenCalled()
    vi.advanceTimersByTime(score.over / 0.97 - 1_000 + 200)
    expect(told.over).toHaveBeenCalledOnce()
  })

  it('and is stopped to be started when a call takes it, is left to the call', async () => {
    const { told } = playClicks()
    const clock = Clock.last
    clock.stand()
    clock.suspend.mockImplementationOnce(async () => clock.now('interrupted'))
    await vi.advanceTimersByTimeAsync(5_000)
    expect(clock.suspend).toHaveBeenCalledOnce()
    expect(clock.resume).not.toHaveBeenCalled()
    expect(told).toMatchObject({ lit: 0, held: true })
  })

  it('is let be once the question was stopped, before the look or after it', async () => {
    const before = playClicks()
    const clock = Clock.last
    clock.stand()
    vi.advanceTimersByTime(300)
    before.stop()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(clock.suspend).not.toHaveBeenCalled()
    expect(before.told.held).toBe(false)

    const after = playClicks()
    const second = Clock.last
    second.stand()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(second.suspend).toHaveBeenCalledOnce()
    after.stop()
    after.player.wake()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(second.suspend).toHaveBeenCalledOnce()
    expect(after.told.over).not.toHaveBeenCalled()
  })

  it('starts nothing once the question was stopped', () => {
    Clock.opensAs = 'suspended'
    const { told, stop } = playClicks()
    stop()
    Clock.last.now('running')
    vi.advanceTimersByTime(60_000)
    expect(heard.clicks).toEqual([])
    expect(told).toMatchObject({ lit: 0, held: false })
    expect(told.over).not.toHaveBeenCalled()
  })
})

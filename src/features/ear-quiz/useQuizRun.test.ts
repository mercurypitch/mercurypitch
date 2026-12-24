import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { rightChoice } from '@/lib/ear/quiz-questions'
import { QUESTIONS } from '@/lib/ear/quiz-rounds'
import type { QuizPlayer } from './quiz-audio'
import { quizEar, startQuiz } from './quiz-state'
import type { QuizRun, QuizRunOptions } from './useQuizRun'
import { useQuizRun } from './useQuizRun'

/** A player with no sound that keeps the score's time. `hold` stops its clock
 *  as a call would, and starts it again; `sounding` counts the questions
 *  played and not yet taken off. */
function silentPlayer() {
  const played = vi.fn()
  let sounding = 0
  let hold = (_held: boolean): void => undefined
  const player: QuizPlayer = {
    wake: vi.fn(),
    context: () => null,
    play: (score, onCue, onOver, onHeld) => {
      played()
      sounding++
      let timers: ReturnType<typeof setTimeout>[] = []
      const silence = (): void => timers.forEach((timer) => clearTimeout(timer))
      const start = (): void => {
        timers = score.cues.map((cue) => setTimeout(() => onCue(cue), cue.at))
        timers.push(setTimeout(onOver, score.over))
      }
      hold = (held) => {
        silence()
        onHeld(held)
        if (!held) start()
      }
      start()
      let stopped = false
      return () => {
        silence()
        if (!stopped) sounding--
        stopped = true
      }
    },
    close: vi.fn(),
  }
  return {
    player,
    played,
    hold: (held: boolean): void => hold(held),
    sounding: (): number => sounding,
  }
}

let dispose: () => void = () => undefined

function open(options: Partial<QuizRunOptions> = {}) {
  const silent = silentPlayer()
  const run = createRoot((end): QuizRun => {
    dispose = end
    return useQuizRun({ player: silent.player, ...options })
  })
  return { run, ...silent }
}

/** Waits for the answer to be due, and gives the right one or a wrong one. */
function answer(run: QuizRun, right = true): void {
  vi.advanceTimersByTime(20_000)
  expect(run.beat()).toBe('answer')
  const choice = rightChoice(run.question())
  run.answer(right ? choice : choice === 0 ? 1 : 0)
}

/** Answers a whole round and waits out its last reveal. */
function finish(run: QuizRun, right = true): void {
  const { length } = Array.from({ length: QUESTIONS[run.round()] })
  for (let i = 0; i < length; i++) answer(run, right)
  vi.advanceTimersByTime(5_000)
}

let hidden = false

function setHidden(value: boolean): void {
  hidden = value
  document.dispatchEvent(new Event('visibilitychange'))
}

beforeEach(() => {
  vi.useFakeTimers()
  hidden = false
  vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() =>
    hidden ? 'hidden' : 'visible',
  )
})

afterEach(() => {
  dispose()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('useQuizRun', () => {
  it('turns the sound on inside the Start tap', () => {
    const { run, player } = open()
    expect(player.wake).not.toHaveBeenCalled()
    run.start()
    expect(player.wake).toHaveBeenCalledOnce()
    expect(run.screen()).toBe('round')
  })

  it('is finite: 26 questions, a pause after each round, then the result', () => {
    const { run } = open()
    run.start()
    const screens: string[] = []
    let asked = 0
    while (run.screen() !== 'result') {
      asked += QUESTIONS[run.round()]
      finish(run)
      screens.push(`${run.round()} ${run.screen()}`)
      if (run.screen() === 'between') run.nextRound()
    }
    expect(asked).toBe(26)
    expect(screens).toEqual(['tones between', 'clicks between', 'tune result'])
  })

  it('takes one answer, and only once the sound is over', () => {
    const { run } = open()
    run.start()
    vi.advanceTimersByTime(1_000)
    expect(run.beat()).toBe('listen')
    run.answer(0)
    expect(run.picked()).toBeNull()

    vi.advanceTimersByTime(20_000)
    run.answer(0)
    run.answer(1)
    expect(run.picked()).toBe(0)
    expect(run.quiz().marks.tones).toHaveLength(1)
  })

  it('makes the gap smaller after a right answer', () => {
    const { run } = open()
    run.start()
    const gap = (): number => {
      const question = run.question()
      return question.round === 'tones' ? question.cents : Number.NaN
    }
    const first = gap()
    answer(run)
    vi.advanceTimersByTime(20_000)
    expect(gap()).toBeLessThan(first)
  })

  it('plays a question once more when asked, and not twice', () => {
    const { run, played } = open()
    run.start()
    vi.advanceTimersByTime(20_000)
    expect(run.canReplay()).toBe(true)
    run.replay()
    expect(run.beat()).toBe('listen')
    vi.advanceTimersByTime(20_000)
    expect(run.beat()).toBe('answer')
    expect(run.canReplay()).toBe(false)
    run.replay()
    expect(played).toHaveBeenCalledTimes(2)
  })

  it('plays a missed question again with its answer up, then goes on', () => {
    const { run, played } = open()
    run.start()
    answer(run, false)
    expect(run.canReplay()).toBe(true)
    const missed = run.question()
    run.replay()
    expect(played).toHaveBeenCalledTimes(2)
    expect(run.canReplay()).toBe(false)
    // Heard whole, with the answer still up.
    vi.advanceTimersByTime(1_200)
    expect(run.beat()).toBe('reveal')
    expect(run.question()).toBe(missed)
    vi.advanceTimersByTime(20_000)
    expect(run.number()).toBe(2)
    expect(run.beat()).toBe('answer')
  })

  it('does not offer that after a right answer, which moves on sooner', () => {
    const { run } = open()
    const until = (right: boolean): number => {
      answer(run, right)
      expect(run.canReplay()).toBe(!right)
      let ms = 0
      while (run.beat() === 'reveal') {
        vi.advanceTimersByTime(100)
        ms += 100
      }
      return ms
    }
    run.start()
    expect(until(true)).toBe(1_500)
    // The quiz's first miss has a line more to read than the ones after it.
    expect(until(false)).toBe(3_600)
    expect(until(false)).toBe(2_400)
  })

  it('does not ask for the same answer three times running in the tunes', () => {
    const { run } = open()
    run.start()
    finish(run)
    run.nextRound()
    finish(run)
    // A draw that would move the first note every time.
    vi.spyOn(Math, 'random').mockReturnValue(0)
    run.nextRound()
    const answers: number[] = []
    for (let i = 0; i < QUESTIONS.tune; i++) {
      vi.advanceTimersByTime(20_000)
      answers.push(rightChoice(run.question()))
      run.answer(answers[i])
    }
    expect(answers).toEqual([0, 0, 1, 0, 0, 1])
  })

  it('says which playing of the tune is on', () => {
    const { run } = open()
    run.start()
    finish(run)
    run.nextRound()
    finish(run)
    run.nextRound()
    const passes = new Set<number>()
    for (let i = 0; i < 200; i++) {
      vi.advanceTimersByTime(50)
      if (run.lit() > 0) passes.add(run.pass())
    }
    expect([...passes]).toEqual([1, 2])
  })

  it('waits while the page is out of sight, and asks the same question again after', () => {
    const { run, played } = open()
    run.start()
    vi.advanceTimersByTime(1_800)
    expect(played).toHaveBeenCalledOnce()
    const asked = run.question()
    setHidden(true)
    vi.advanceTimersByTime(60_000)
    expect(run.beat()).toBe('listen')
    setHidden(false)
    vi.advanceTimersByTime(20_000)
    expect(run.question()).toBe(asked)
    expect(run.beat()).toBe('answer')
    expect(played).toHaveBeenCalledTimes(2)
  })

  it('plays a question again that was waiting for its answer, since the ear no longer holds it', () => {
    const { run, played } = open()
    run.start()
    vi.advanceTimersByTime(20_000)
    run.replay()
    vi.advanceTimersByTime(20_000)
    expect([run.beat(), run.canReplay()]).toEqual(['answer', false])
    const asked = run.question()

    setHidden(true)
    vi.advanceTimersByTime(600_000)
    setHidden(false)
    // Not open to a guess while it sounds.
    expect(run.beat()).toBe('listen')
    run.answer(0)
    expect(run.picked()).toBeNull()
    vi.advanceTimersByTime(20_000)
    expect(played).toHaveBeenCalledTimes(3)
    expect([run.beat(), run.question()]).toEqual(['answer', asked])
  })

  it('leaves a miss up its time again when the page comes back to it', () => {
    const { run, played } = open()
    run.start()
    answer(run, false)
    const missed = run.question()
    vi.advanceTimersByTime(1_000)
    // Asked to hear it again, and cut off in the middle of it.
    run.replay()
    vi.advanceTimersByTime(300)
    expect(run.canReplay()).toBe(false)
    setHidden(true)
    vi.advanceTimersByTime(60_000)
    setHidden(false)
    vi.advanceTimersByTime(3_500)
    expect([run.beat(), run.question()]).toEqual(['reveal', missed])
    // So it can be heard once more.
    expect(run.canReplay()).toBe(true)
    run.replay()
    expect(played).toHaveBeenCalledTimes(3)
    vi.advanceTimersByTime(20_000)
    expect([run.beat(), run.number()]).toEqual(['answer', 2])
  })

  it('has no quiz where a browser cannot make a sound, and says so', () => {
    const { run, player } = open()
    vi.mocked(player.wake).mockImplementation(() => {
      throw new TypeError('AudioContext is not a constructor')
    })
    expect(run.soundless()).toBe(false)
    expect(run.start()).toBe(false)
    expect([run.screen(), run.soundless()]).toEqual(['landing', true])

    // It can by the next tap, and nothing is said of the last one after it.
    vi.mocked(player.wake).mockReset()
    expect(run.start()).toBe(true)
    run.leave()
    expect([run.screen(), run.soundless()]).toEqual(['landing', false])
  })

  it('opens on the result of a quiz that was finished before', () => {
    const { run, player } = open({ finished: startQuiz() })
    expect(run.screen()).toBe('result')
    expect(player.wake).not.toHaveBeenCalled()
    run.start()
    expect([run.screen(), run.number()]).toEqual(['round', 1])
  })

  it('does not run on to the next question out of sight', () => {
    const { run } = open()
    run.start()
    answer(run)
    setHidden(true)
    vi.advanceTimersByTime(60_000)
    expect(run.beat()).toBe('reveal')
    setHidden(false)
    vi.advanceTimersByTime(20_000)
    expect(run.beat()).toBe('answer')
    expect(run.number()).toBe(2)
  })

  it('stops the sound and forgets the run when the player leaves', () => {
    const { run, sounding } = open()
    run.start()
    answer(run)
    // Into the second question's first tone.
    vi.advanceTimersByTime(2_100)
    expect([run.beat(), run.lit(), sounding()]).toEqual(['listen', 1, 1])
    run.leave()
    expect([run.lit(), sounding()]).toEqual([0, 0])
    vi.advanceTimersByTime(60_000)
    expect([run.screen(), run.lit()]).toEqual(['landing', 0])
    run.start()
    expect(run.quiz().marks.tones).toHaveLength(0)
    expect(run.number()).toBe(1)
  })

  it('takes one question off the clock before it plays the next', () => {
    const { run, played, sounding } = open()
    run.start()
    for (let n = 1; n <= 4; n++) {
      answer(run, n % 2 === 0)
      if (n % 2 === 1) run.replay()
      vi.advanceTimersByTime(20_000)
      expect(sounding()).toBeLessThanOrEqual(1)
    }
    expect(played.mock.calls.length).toBeGreaterThan(5)
  })

  it('waits when the sound is taken away, and scores nothing unheard', () => {
    const { run, player, hold } = open()
    run.start()
    vi.advanceTimersByTime(1_800)
    hold(true)
    vi.advanceTimersByTime(60_000)
    expect([run.beat(), run.held(), run.sounding()]).toEqual([
      'listen',
      true,
      false,
    ])
    run.answer(0)
    expect(run.quiz().marks.tones).toHaveLength(0)

    // "Hear it again" is the press of play that brings the sound back. The
    // question starts over with it, and can still be heard once more.
    expect(run.canReplay()).toBe(true)
    run.replay()
    expect(player.wake).toHaveBeenCalledTimes(2)
    hold(false)
    expect([run.held(), run.sounding()]).toEqual([false, true])
    vi.advanceTimersByTime(20_000)
    expect(run.beat()).toBe('answer')
    expect(run.canReplay()).toBe(true)
  })

  it('reports each round as it ends, and the ear once', () => {
    const onRound = vi.fn()
    const onResult = vi.fn()
    const { run } = open({ onRound, onResult })
    run.start()
    finish(run)
    run.nextRound()
    finish(run)
    run.nextRound()
    expect(onResult).not.toHaveBeenCalled()
    finish(run)
    expect(onRound.mock.calls).toEqual([['tones'], ['clicks'], ['tune']])
    expect(onResult).toHaveBeenCalledOnce()
    expect(quizEar(onResult.mock.calls[0][0])).toMatchObject({ notes: 9 })
  })
})

import { afterEach, describe, expect, it, vi } from 'vitest'
import type { RoundId } from '@/lib/ear/quiz-rounds'
import { QUESTIONS, ROUNDS } from '@/lib/ear/quiz-rounds'
import { forgetQuiz, keepQuiz, keptQuiz } from './quiz-keep'
import type { QuizState } from './quiz-state'
import { answerQuiz, startQuiz } from './quiz-state'

/** A whole quiz with every `nth` question of a round missed. */
function played(nth: number): QuizState {
  const asked = ROUNDS.flatMap((round) =>
    Array.from({ length: QUESTIONS[round] }, (_, i): [RoundId, boolean] => [
      round,
      (i + 1) % nth !== 0,
    ]),
  )
  return asked.reduce(
    (quiz, [round, right]) => answerQuiz(quiz, round, right),
    startQuiz(),
  )
}

/** How this page load came about, as the browser says it. */
function loadedBy(type: string): void {
  vi.spyOn(performance, 'getEntriesByType').mockReturnValue([
    { type } as unknown as PerformanceEntry,
  ])
}

const KEY = 'earQuiz.finished.v1'

afterEach(() => {
  vi.restoreAllMocks()
  sessionStorage.clear()
  history.replaceState(null, '', '/')
})

describe('a finished quiz, kept for its tab', () => {
  it.each(['back_forward', 'reload'])(
    'is the same quiz again on a %s',
    (type) => {
      const quiz = played(3)
      keepQuiz(quiz)
      loadedBy(type)
      expect(keptQuiz()).toEqual(quiz)
    },
  )

  it('is not there for a new visit, nor for a reload of that one', () => {
    keepQuiz(played(3))
    loadedBy('navigate')
    expect(keptQuiz()).toBeNull()
    loadedBy('reload')
    expect(keptQuiz()).toBeNull()
  })

  it("is not taken for an answer to a friend's link, opened later in the same tab", () => {
    const quiz = played(3)
    keepQuiz(quiz)
    loadedBy('reload')
    history.replaceState(null, '', '/ear-quiz?ear=9c-60ms-3n')
    expect(keptQuiz()).toBeNull()
    history.replaceState(null, '', '/ear-quiz')
    expect(keptQuiz()).toEqual(quiz)
  })

  it('is gone once it is forgotten', () => {
    keepQuiz(played(3))
    forgetQuiz()
    loadedBy('reload')
    expect(keptQuiz()).toBeNull()
  })

  it.each([
    ['nothing', ''],
    ['half a quiz', '111111111111-1111'],
    ['a round too long', '1111111111111-11111111-111111'],
    ['something else', '11111111111x-11111111-111111'],
    ['numbers of its own', '{"cents":1}'],
  ])('makes no quiz of %s', (_, text) => {
    sessionStorage.setItem(KEY, text)
    loadedBy('reload')
    expect(keptQuiz()).toBeNull()
  })

  it('is not kept, and breaks nothing, where the browser keeps nothing', () => {
    const refuse = () => {
      throw new DOMException('no storage', 'SecurityError')
    }
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(refuse)
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(refuse)
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(refuse)
    loadedBy('reload')
    keepQuiz(played(3))
    forgetQuiz()
    expect(keptQuiz()).toBeNull()
  })
})

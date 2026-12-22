// ============================================================
// The last quiz finished in this tab, kept for coming back to
// ============================================================
//
// The result's doors open in the same tab, and a phone drops a tab whose
// memory it needs. Back, or a reload, then comes to the result and its card,
// and not to the start with three minutes of listening gone. Any other visit
// starts fresh, and a friend's link is a quiz of its own: a result is kept for
// the address it was made at.
//
// What is kept is the 26 answers, right or not. The same answers make the same
// quiz (quiz-state.ts), so they are given again, and nothing that was stored
// can put a number on the page that the quiz would not have.

import type { RoundId } from '@/lib/ear/quiz-rounds'
import { QUESTIONS, ROUNDS } from '@/lib/ear/quiz-rounds'
import type { QuizState } from './quiz-state'
import { answerQuiz, startQuiz } from './quiz-state'

const key = (): string => `earQuiz.finished.v1${window.location.search}`

/** Storage a browser refuses is a quiz that is not kept, and no more. */
export function keepQuiz(quiz: QuizState): void {
  const answers = ROUNDS.map((round) =>
    quiz.marks[round].map((right) => (right ? '1' : '0')).join(''),
  )
  try {
    sessionStorage.setItem(key(), answers.join('-'))
  } catch {
    // Nothing kept.
  }
}

export function forgetQuiz(): void {
  try {
    sessionStorage.removeItem(key())
  } catch {
    // Nothing was.
  }
}

function stored(): string {
  try {
    return sessionStorage.getItem(key()) ?? ''
  } catch {
    return ''
  }
}

/** The page was reloaded, or come back to. */
function cameBack(): boolean {
  const loads = performance.getEntriesByType?.('navigation') ?? []
  const [load] = loads as PerformanceNavigationTiming[]
  return load?.type === 'reload' || load?.type === 'back_forward'
}

/** The quiz to open on its result, if this visit comes back to one. Any other
 *  visit forgets it, or a reload of that one would bring it back. */
export function keptQuiz(): QuizState | null {
  if (!cameBack()) {
    forgetQuiz()
    return null
  }
  const answers = stored().split('-')
  const whole = ROUNDS.every(
    (round, i) =>
      answers[i]?.length === QUESTIONS[round] && /^[01]+$/u.test(answers[i]),
  )
  if (!whole) return null
  const given = ROUNDS.flatMap((round, i) =>
    [...answers[i]].map((mark): [RoundId, boolean] => [round, mark === '1']),
  )
  return given.reduce(
    (quiz, [round, right]) => answerQuiz(quiz, round, right),
    startQuiz(),
  )
}

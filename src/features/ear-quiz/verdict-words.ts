// ============================================================
// What Merc says once an answer is in: which it was, and by how little
// ============================================================

import type { QuizQuestion } from '@/lib/ear/quiz-questions'
import { rightChoice } from '@/lib/ear/quiz-questions'
import { EAR_QUIZ } from './ear-quiz.messages'
import { pianoStepOf } from './quiz-ear'

export interface Verdict {
  /** Which it was: "Yes, the second." */
  answer: string
  /** By how much: "By about 1/8 of a piano step." */
  by: string
}

function higherBy(cents: number, tell: boolean): string {
  const step = pianoStepOf(cents)
  if (typeof step === 'number') return EAR_QUIZ.higherByPart(step)
  if (step === 'half') return EAR_QUIZ.higherBy('half')
  if (tell && cents === 100) return EAR_QUIZ.higherBy('exact')
  return EAR_QUIZ.higherBy(step === 'wider' ? 'two' : 'one')
}

/** `tell` has a verdict on a whole piano step say what one is, as the quiz's
 *  first question does. */
export function verdictWords(
  question: QuizQuestion,
  right: boolean,
  tell = false,
): Verdict {
  switch (question.round) {
    case 'tones': {
      const which = rightChoice(question) === 0 ? 'first' : 'second'
      return {
        answer: right ? EAR_QUIZ.rightTone(which) : EAR_QUIZ.wrongTone(which),
        by: higherBy(question.cents, tell),
      }
    }
    case 'clicks': {
      const { shiftMs, displacedIndex } = question.pattern
      const which = { n: displacedIndex + 1 }
      return {
        answer: right ? EAR_QUIZ.rightClick(which) : EAR_QUIZ.wrongClick(which),
        by: EAR_QUIZ.clickCame(shiftMs < 0 ? 'early' : 'late', {
          ms: Math.round(Math.abs(shiftMs)),
        }),
      }
    }
    case 'tune': {
      const { first, second, changed } = question.tune
      const which = { n: changed + 1 }
      return {
        answer: right ? EAR_QUIZ.rightNote(which) : EAR_QUIZ.wrongNote(which),
        by: EAR_QUIZ.noteWent(second[changed] > first[changed] ? 'up' : 'down'),
      }
    }
  }
}

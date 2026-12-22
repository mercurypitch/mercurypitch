// ============================================================
// Ear Quiz, between rounds — the reading just made, and the next round
// ============================================================
//
// The next round's rule is said here, where it can be read in peace, and
// again as its first question starts.

import type { JSX } from 'solid-js'
import { Show } from 'solid-js'
import { ROUNDS } from '@/lib/ear/quiz-rounds'
import { EAR_QUIZ } from './ear-quiz.messages'
import styles from './ear-quiz.module.css'
import { EarReading } from './EarReading'
import { MercSays } from './MercSays'
import type { EarReadings } from './quiz-ear'
import type { QuizRun } from './useQuizRun'

export interface QuizBetweenProps {
  run: QuizRun
  theirs: EarReadings | null
}

export function QuizBetween(props: QuizBetweenProps): JSX.Element {
  const at = (): number => ROUNDS.indexOf(props.run.round()) + 1
  return (
    <main
      class={`${styles.lit} ${styles.between}`}
      data-round={props.run.round()}
    >
      <EarReading
        title
        round={props.run.round()}
        quiz={props.run.quiz()}
        theirs={props.theirs}
      />
      <Show when={ROUNDS[at()]}>
        {(next) => (
          <div class={styles.nextUp}>
            <MercSays merc="idle" size={72}>
              <p>{EAR_QUIZ.nextUp(next() === 'tune' ? 'tune' : 'clicks')}</p>
            </MercSays>
            <button
              type="button"
              class={styles.primary}
              data-testid="ear-quiz-next"
              onClick={() => props.run.nextRound()}
            >
              {EAR_QUIZ.startRound({ n: at() + 1 })}
            </button>
          </div>
        )}
      </Show>
    </main>
  )
}

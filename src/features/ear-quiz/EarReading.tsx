// ============================================================
// EarReading — one round's reading: what it is like, its number, its track
// ============================================================
//
// What the ear does comes first and largest: "You hear gaps down to 1/17 of a
// piano step" means something to everybody, and 6 cents to few.

import type { JSX } from 'solid-js'
import { Show } from 'solid-js'
import type { RoundId } from '@/lib/ear/quiz-rounds'
import { EAR_QUIZ } from './ear-quiz.messages'
import styles from './ear-quiz.module.css'
import { EarGauge } from './EarGauge'
import type { EarReadings } from './quiz-ear'
import { atWidest, matchEars, readingOf } from './quiz-ear'
import type { QuizState } from './quiz-state'
import { bandOf, quizEar } from './quiz-state'
import { bandWords, likeWords, matchWords, readingWords } from './reading-words'

export interface EarReadingProps {
  round: RoundId
  quiz: QuizState
  /** The ear this is a match against, if it is one. */
  theirs?: EarReadings | null
  /** Its name is the screen's title, and takes the focus with the screen. */
  title?: boolean
}

export function EarReading(props: EarReadingProps): JSX.Element {
  const ear = (): EarReadings => quizEar(props.quiz)
  /** Drawn for a reading on its own. In a match the two marks are compared,
   *  and one past the widest gap asked has said all there is. */
  const band = () =>
    props.theirs || atWidest(props.round, readingOf(ear(), props.round))
      ? null
      : bandOf(props.quiz, props.round)
  /** The band's words. A tune is a count, and has neither. */
  const banded = (): string | null => {
    const [range, round] = [band(), props.round]
    return range === null || round === 'tune' ? null : bandWords(round, range)
  }
  const says = (): string =>
    props.theirs
      ? EAR_QUIZ.you({ value: matchWords(ear(), props.round) })
      : readingWords(ear(), props.round)
  return (
    <section
      class={styles.reading}
      data-round={props.round}
      data-testid={`ear-reading-${props.round}`}
    >
      <Show
        when={props.title}
        fallback={
          <h2 class={styles.readingName}>
            {EAR_QUIZ.readingName(props.round)}
          </h2>
        }
      >
        <h1 class={styles.readingName} tabindex="-1" data-screen-title>
          {EAR_QUIZ.readingName(props.round)}
        </h1>
      </Show>
      <Show when={props.theirs}>
        {(theirs) => {
          const winner = () => matchEars(ear(), theirs())[props.round]
          return (
            <p class={styles.roundWon} data-won={winner()}>
              {EAR_QUIZ.roundWon(winner())}
            </p>
          )
        }}
      </Show>
      <p class={styles.readingLike}>{likeWords(ear(), props.round, 'yours')}</p>
      <EarGauge
        round={props.round}
        ear={ear()}
        says={says()}
        band={band()}
        theirs={props.theirs}
      />
      <Show when={banded()}>
        {(range) => <p class={styles.readingBand}>{range()}</p>}
      </Show>
    </section>
  )
}

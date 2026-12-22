// ============================================================
// EarGauge — a track with its words: the number at its mark, the two ends
// ============================================================
//
// The number stands on the mark it names, and in a match the other ear's
// under its ring. The ends say what the drawing closes from and to, so nobody
// has to know that fewer cents are finer.

import type { JSX } from 'solid-js'
import { Show } from 'solid-js'
import type { RoundId } from '@/lib/ear/quiz-rounds'
import { EAR_QUIZ } from './ear-quiz.messages'
import styles from './ear-quiz.module.css'
import { EarTrack, markAt } from './EarTrack'
import type { EarReadings } from './quiz-ear'
import { readingOf } from './quiz-ear'
import { matchWords } from './reading-words'

export interface EarGaugeProps {
  round: RoundId
  ear: EarReadings
  /** What stands at the ear's mark: "About 6 cents". */
  says: string
  band?: { low: number; high: number } | null
  /** The other ear of a match. */
  theirs?: EarReadings | null
}

/** Words in the middle of an ear's mark, or at the end of the track they
 *  would run past (ear-quiz.module.css). */
function OnMark(props: {
  round: RoundId
  ear: EarReadings
  says: string
  under?: boolean
}): JSX.Element {
  return (
    <p
      class={styles.onMark}
      classList={{ [styles.underRing]: props.under === true }}
      style={{
        '--at': markAt(props.round, readingOf(props.ear, props.round)).toFixed(
          3,
        ),
      }}
    >
      {props.says}
    </p>
  )
}

export function EarGauge(props: EarGaugeProps): JSX.Element {
  /** A tune's beads are counted, and need no words at their ends. */
  const gap = (): 'tones' | 'clicks' | null =>
    props.round === 'tune' ? null : props.round
  return (
    <div class={styles.gauge}>
      <OnMark round={props.round} ear={props.ear} says={props.says} />
      <EarTrack
        round={props.round}
        ear={props.ear}
        band={props.band}
        theirs={props.theirs}
      />
      <Show when={props.theirs}>
        {(theirs) => (
          <OnMark
            round={props.round}
            ear={theirs()}
            says={EAR_QUIZ.them({ value: matchWords(theirs(), props.round) })}
            under
          />
        )}
      </Show>
      <Show when={gap()}>
        {(round) => (
          <p class={styles.ends}>
            <span>{EAR_QUIZ.easy(round())}</span>
            <span>{EAR_QUIZ.hard(round())}</span>
          </p>
        )}
      </Show>
    </div>
  )
}

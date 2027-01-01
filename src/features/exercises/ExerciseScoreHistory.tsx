// ============================================================
// ExerciseScoreHistory — recent scores chip (canvas corner)
// ============================================================
//
// Replaces the celebration modal + result overlay: the last few scores for
// the current exercise sit unobtrusively in the corner of the panel, updating
// as soon as a run finishes. The most recent is highlighted.

import type { Component } from 'solid-js'
import { createMemo, For, Show } from 'solid-js'
import { percentSign } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { exerciseHistory, getExerciseStats, } from '@/stores/exercise-history-store'
import { exerciseRunRecord, isComparableRun } from './exercise-comparability'
import { EXERCISE_RESULT } from './exercise-result.messages'
import type { ExerciseType } from './types'

const RECENT_COUNT = 3

const scoreTier = (s: number): string =>
  s >= 80 ? 'good' : s >= 50 ? 'ok' : 'poor'

export const ExerciseScoreHistory: Component<{
  type: ExerciseType
  /** The form the setup has chosen (`exerciseRunRecord`'s key): its runs
   *  alone, for a drill sung in more than one. */
  record?: string
}> = (props) => {
  // history() is most-recent-first; take this exercise's latest few, of
  // the runs that compare (whole, and scored the way it scores now) and
  // were sung in the chosen form, which its Best also reads.
  const recent = createMemo(() =>
    exerciseHistory()
      .filter(
        (e) =>
          e.type === props.type &&
          isComparableRun(e) &&
          (props.record === undefined ||
            exerciseRunRecord(e.type, e.metrics).key === props.record),
      )
      .slice(0, RECENT_COUNT),
  )
  const best = createMemo(
    () => getExerciseStats(props.type, props.record).bestScore,
  )

  return (
    <Show when={recent().length > 0}>
      <div class="exercise-score-history" aria-label={EXERCISE_RESULT.scores}>
        <span class="exercise-score-history-title">
          {EXERCISE_RESULT.lastScore}
        </span>
        <span
          class={`exercise-score-latest exercise-score-chip-${scoreTier(recent()[0]!.score)}`}
        >
          {recent()[0]!.score}
          {percentSign()}
        </span>
        <Show when={recent().length > 1}>
          <div class="exercise-score-history-scores">
            <For each={recent().slice(1)}>
              {(entry) => (
                <span
                  class={`exercise-score-chip exercise-score-chip-${scoreTier(entry.score)}`}
                >
                  {entry.score}
                  {percentSign()}
                </span>
              )}
            </For>
          </div>
        </Show>
        <span class="exercise-score-history-best">
          {withSlots(EXERCISE_RESULT.best(slots('percent')), {
            percent: () => (
              <>
                {best()}
                {percentSign()}
              </>
            ),
          })}
        </span>
      </div>
    </Show>
  )
}

// ============================================================
// PathWeekGuide: the card a week of the Ascent opens into
// ============================================================
//
// The guided path, week by week: what a week is for, the drills that serve
// it, and the button that starts today's session. Both views of the Path page
// draw it. What the weeks hold is in path-content.ts, and their words are in
// path-weeks.messages.ts.

import type { Component } from 'solid-js'
import { createMemo, For, onMount, Show } from 'solid-js'
import type { PathWeek } from '@/features/path/path-content'
import { DAYS_PER_WEEK } from '@/features/path/path-content'
import type { WeekState } from '@/features/path/path-progress'
import { ringFill, startAscent } from '@/features/path/path-progress'
import { PATH_WEEK_GUIDE } from '@/features/path/path-week-guide.messages'
import { PATH_WEEKS } from '@/features/path/path-weeks.messages'
import { exerciseInLine } from '@/features/routines/segment-labels'
import { launchRoutineSegment, useDailyRoutine, } from '@/features/routines/use-daily-routine'
import { getZenExercise } from '@/features/zen/exercise-catalog'
import { ascentGuidedAssignmentsForWeek, refreshGuidedContent, } from '@/features/zen/guided-content-store'
import { findIdentificationDrill, findThresholdDrill } from '@/lib/ear/drills'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { showNotification } from '@/stores/notifications-store'
import { openSingingZen, startEarDrill, startExercise } from '@/stores/ui-store'
import styles from './PathWeekGuide.module.css'

function earDrillName(drillId: string): string {
  return (
    findThresholdDrill(drillId)?.name ??
    findIdentificationDrill(drillId)?.name ??
    drillId
  )
}

export interface PathWeekGuideProps {
  week: PathWeek
  state: WeekState
  currentOrder: number
  started: boolean
  themeLabel: string
  /** The day the singer tapped, or null for the day they are actually on. */
  selectedDay?: number | null
}

interface WeekZenExercise {
  exerciseId: string
  exerciseVersion?: number
}

/** A pattern's title, where its edition is at hand. */
const zenTitle = (exercise: WeekZenExercise): string | undefined =>
  getZenExercise(exercise.exerciseId, exercise.exerciseVersion)?.title

function zenTip(exercise: WeekZenExercise): string {
  const title = zenTitle(exercise)
  return title === undefined
    ? PATH_WEEK_GUIDE.zenTipUnnamed
    : PATH_WEEK_GUIDE.zenTip({ exercise: title })
}

export const PathWeekGuide: Component<PathWeekGuideProps> = (props) => {
  const routine = useDailyRoutine()
  const zenExercises = createMemo<readonly WeekZenExercise[]>(() => {
    const published = ascentGuidedAssignmentsForWeek(props.week.order)
    if (published.length > 0) {
      const practiceDay = Math.min(
        DAYS_PER_WEEK,
        ringFill(props.week.order) + 1,
      )
      return published
        .filter(
          (assignment) =>
            assignment.dayNumber === 0 || assignment.dayNumber === practiceDay,
        )
        .map((assignment) => ({
          exerciseId: assignment.exerciseId,
          exerciseVersion: assignment.exerciseVersion,
        }))
    }
    return (props.week.zenExercises ?? []).map((exerciseId) => ({
      exerciseId,
    }))
  })

  onMount(() => {
    void refreshGuidedContent()
  })

  function practiceToday(): void {
    const template = routine.startOrResume()
    const current = routine.currentSegment()
    if (current !== null) {
      launchRoutineSegment(current)
      return
    }

    // Today's routine is already finished, so currentSegment() is null and
    // this button silently did nothing — the singer pressed the day's main
    // CTA and got no response at all. Replay from the top instead.
    //
    // Deliberately NOT routine.reset(): that clears today's completion,
    // and with it the streak credit the singer already earned. An encore
    // should cost them nothing.
    const first = template?.segments?.[0]
    if (first === undefined) return
    showNotification(
      `${PATH_WEEK_GUIDE.routineDone} — ${PATH_WEEK_GUIDE.runningAgain}`,
      'info',
    )
    launchRoutineSegment(first)
  }

  const week = (): number => props.week.order
  const theme = (): string => props.themeLabel
  /**
   * The day the card is about: the one tapped, else the next one to do.
   * ringFill is the count of days COMPLETED, and shown as it was it read
   * "Day 2 of 7" while day 3 was selected.
   */
  const day = (): number =>
    props.selectedDay ?? Math.min(DAYS_PER_WEEK, ringFill(week()) + 1)
  /** About how long today's session takes, in whole minutes. */
  const minutes = (): number =>
    Math.max(1, Math.round(routine.totalDurationSec() / 60) || 8)

  return (
    <div class={`${styles.card} path-week-card`}>
      <div class={styles.kicker}>
        {props.state === 'active'
          ? withSlots(
              PATH_WEEK_GUIDE.kickerDay(
                DAYS_PER_WEEK,
                slots('week', 'theme', 'day', 'n'),
              ),
              { week, theme, day, n: () => DAYS_PER_WEEK },
            )
          : withSlots(PATH_WEEK_GUIDE.kicker(slots('week', 'theme')), {
              week,
              theme,
            })}
      </div>
      <h3 class={styles.cardTitle}>{PATH_WEEKS.title(props.week.theme)}</h3>

      {/* No direction in the locked line below: the card is shared by both
          path views, and they run opposite ways — the plain view's day rail
          reads left to right, the Ascent climbs bottom to top. "One at a
          time" is the rule; which way the row points is decoration, and it
          was wrong on whichever view you were not looking at. */}
      <Show
        when={props.state !== 'locked'}
        fallback={
          <p class={styles.focus}>
            {withSlots(PATH_WEEK_GUIDE.unlocks(slots('week')), {
              week: () => props.week.order - 1,
            })}
          </p>
        }
      >
        <p class={styles.focus}>{PATH_WEEKS.focus(props.week.theme)}</p>

        <p class={styles.coachNote}>
          <svg
            class={styles.coachQuote}
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M7 7h4v4c0 3-1.6 5-4.5 6l-.5-1.4C7.7 14.9 8.5 14 8.5 12H7V7Zm7 0h4v4c0 3-1.6 5-4.5 6l-.5-1.4c1.7-.7 2.5-1.6 2.5-3.6H14V7Z" />
          </svg>
          {PATH_WEEKS.coach(props.week.theme)}
        </p>

        <ul class={styles.goals}>
          <For each={props.week.goals}>
            {(goal) => <li>{PATH_WEEKS.goal(goal)}</li>}
          </For>
        </ul>

        <Show when={props.state === 'active'}>
          <div class={styles.minibar}>
            <div class={styles.miniTrack}>
              <div
                class={styles.miniFill}
                style={{
                  width: `${(ringFill(props.week.order) / DAYS_PER_WEEK) * 100}%`,
                }}
              />
            </div>
            <span class={styles.miniText}>
              {withSlots(
                PATH_WEEK_GUIDE.days(DAYS_PER_WEEK, slots('done', 'n')),
                {
                  done: () => ringFill(props.week.order),
                  n: () => DAYS_PER_WEEK,
                },
              )}
            </span>
          </div>
        </Show>

        <div class={styles.chips}>
          <For each={props.week.exercises}>
            {(exercise) => (
              <button
                type="button"
                class={styles.chip}
                onClick={() => startExercise(exercise)}
                title={PATH_WEEK_GUIDE.practiceDrill({
                  exercise: exerciseInLine(exercise),
                })}
              >
                {exerciseInLine(exercise)}
              </button>
            )}
          </For>
          <For each={props.week.earDrills ?? []}>
            {(drillId) => (
              <button
                type="button"
                class={`${styles.chip} ${styles.earChip}`}
                onClick={() => startEarDrill(drillId)}
                title={PATH_WEEK_GUIDE.earDrillTip({
                  drill: earDrillName(drillId),
                })}
              >
                {withSlots(PATH_WEEK_GUIDE.earDrill(slots('drill')), {
                  drill: () => earDrillName(drillId),
                })}
              </button>
            )}
          </For>
          <For each={zenExercises()}>
            {(exercise) => (
              <button
                type="button"
                class={`${styles.chip} ${styles.zenChip}`}
                onClick={() =>
                  openSingingZen({
                    mode: 'exercise',
                    exerciseId: exercise.exerciseId,
                    ...(exercise.exerciseVersion === undefined
                      ? {}
                      : { exerciseVersion: exercise.exerciseVersion }),
                    source: 'path',
                  })
                }
                title={zenTip(exercise)}
              >
                {withSlots(PATH_WEEK_GUIDE.zen(slots('exercise')), {
                  exercise: () => zenTitle(exercise) ?? exercise.exerciseId,
                })}
              </button>
            )}
          </For>
        </div>

        <Show when={!props.started}>
          <button
            type="button"
            class={`${styles.cta} path-cta`}
            onClick={() => startAscent()}
          >
            {PATH_WEEK_GUIDE.begin}
          </button>
        </Show>
        <Show when={props.started && props.state === 'active'}>
          <button
            type="button"
            class={`${styles.cta} path-cta`}
            onClick={practiceToday}
          >
            {withSlots(
              (routine.isComplete()
                ? PATH_WEEK_GUIDE.practiceAgain
                : PATH_WEEK_GUIDE.practiceToday)(minutes(), slots('n')),
              { n: minutes },
            )}
          </button>
        </Show>
        <Show when={props.started && props.state === 'available'}>
          <p class={styles.replayNote}>
            {withSlots(PATH_WEEK_GUIDE.preview(slots('week')), {
              week: () => props.currentOrder,
            })}
          </p>
        </Show>
        <Show when={props.started && props.state === 'complete'}>
          <p class={styles.replayNote}>{PATH_WEEK_GUIDE.revisit}</p>
        </Show>

        <Show when={props.week.resources.length > 0}>
          <div class={styles.resources}>
            <div class={styles.resHead}>{PATH_WEEK_GUIDE.goDeeper}</div>
            <For each={props.week.resources}>
              {(resource) => (
                <a
                  class={styles.resLink}
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <b>{resource.title}</b>
                  <span>
                    {resource.minutes === undefined
                      ? resource.author
                      : withSlots(
                          PATH_WEEK_GUIDE.byline(
                            resource.minutes,
                            slots('author'),
                          ),
                          { author: () => resource.author },
                        )}
                  </span>
                </a>
              )}
            </For>
          </div>
        </Show>
      </Show>
    </div>
  )
}

export default PathWeekGuide

import type { Component } from 'solid-js'
import { createEffect, createMemo, createSignal, For, Show, untrack, } from 'solid-js'
import { ASCENT_WEEKS, DAYS_PER_WEEK } from '@/features/path/path-content'
import { PATH_PAGE } from '@/features/path/path-page.messages'
import type { WeekState } from '@/features/path/path-progress'
import { pathComplete, pathProgress, ringFill, weekState, } from '@/features/path/path-progress'
import type { PathDayState } from '@/features/path/path-view'
import { buildPathDayNodes } from '@/features/path/path-view'
import { PATH_WEEKS } from '@/features/path/path-weeks.messages'
import { PathViewToggle } from '@/features/path/PathViewToggle'
import { PathWeekGuide } from '@/features/path/PathWeekGuide'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import styles from './PlainPathView.module.css'

function weekStatus(state: WeekState, order: number): string {
  return state === 'active'
    ? PATH_PAGE.daysOf(DAYS_PER_WEEK, { done: ringFill(order) })
    : PATH_PAGE.state(state)
}

function nodeStateClass(state: PathDayState): string {
  if (state === 'complete') return styles.nodeComplete
  if (state === 'current') return styles.nodeCurrent
  if (state === 'available') return styles.nodeAvailable
  return styles.nodeLocked
}

export const PlainPathView: Component = () => {
  const currentOrder = createMemo(() => pathProgress()?.currentWeek ?? 1)
  const started = createMemo(() => pathProgress() !== null)
  const finished = createMemo(() => pathComplete())
  // Which day's card is open. The day buttons all called
  // setSelectedWeek(week.order) and ignored node.day entirely, so every
  // one of the seven did the same thing and the panel never changed —
  // which is exactly what "clicking on days, they are all the same"
  // describes. null means "whatever day the singer is actually on".
  const [selectedDay, setSelectedDay] = createSignal<number | null>(null)
  const [selectedWeek, setSelectedWeek] = createSignal<number | null>(
    untrack(currentOrder),
  )

  /**
   * Bring the open week's guide into view.
   *
   * selectedWeek already defaults to the week the singer is on, so the
   * panel WAS open on arrival — it just sat below the fold with nothing
   * scrolling to it, which is what "the info goes outside of the screen
   * and it doesn't auto scroll in view" describes. Arriving from Home's
   * "Begin your guided path" now glides to week 1 rather than landing
   * above it.
   *
   * requestAnimationFrame because the panel renders in the same tick the
   * signal changes; measuring before paint scrolls to the wrong place.
   */
  createEffect(() => {
    const order = selectedWeek()
    if (order === null) return
    const reduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches
    requestAnimationFrame(() => {
      document.getElementById(`plain-path-week-${order}`)?.scrollIntoView({
        behavior: reduced === true ? 'auto' : 'smooth',
        block: 'center',
      })
    })
  })

  const totalDays = createMemo(() => {
    const progress = pathProgress()
    if (progress === null) return 0
    return Object.values(progress.weekDays).reduce(
      (sum, days) => sum + days.length,
      0,
    )
  })

  return (
    <div class={styles.page}>
      <div class={styles.viewSwitch}>
        <PathViewToggle />
      </div>

      <div class={styles.hero}>
        <div>
          <p class={styles.eyebrow}>{PATH_PAGE.eyebrow}</p>
          <h1>{PATH_PAGE.yourPath}</h1>
          <p class={styles.tagline}>{PATH_PAGE.listTagline}</p>
        </div>
        <div class={styles.heroControl}>
          <Show when={started()}>
            <p class={styles.progressSummary}>
              {withSlots(
                PATH_PAGE.weekOf(ASCENT_WEEKS.length, slots('week', 'n')),
                {
                  week: () => currentOrder(),
                  n: () => ASCENT_WEEKS.length,
                },
              )}
              <span aria-hidden="true"> · </span>
              {withSlots(PATH_PAGE.practiceDays(totalDays(), slots('n')), {
                n: () => totalDays(),
              })}
            </p>
          </Show>
        </div>
      </div>

      <Show when={finished()}>
        <div class={styles.graduation}>
          <span class={styles.graduationMark} aria-hidden="true">
            7/7
          </span>
          <div>
            <h2>{PATH_PAGE.listFinished}</h2>
            <p>{PATH_PAGE.listFinishedText}</p>
          </div>
        </div>
      </Show>

      <div class={styles.weekList}>
        <For each={ASCENT_WEEKS}>
          {(week) => {
            const state = () => weekState(week.order)
            const fill = () => ringFill(week.order)
            const nodes = () => buildPathDayNodes(state(), fill())
            const selected = () => selectedWeek() === week.order

            return (
              <section
                class={`${styles.weekBlock} ${selected() ? styles.weekSelected : ''}`}
                data-week={week.order}
              >
                <div
                  class={`${styles.weekRow} ${state() === 'locked' ? styles.weekLocked : ''}`}
                >
                  <button
                    type="button"
                    class={styles.weekSummary}
                    aria-expanded={selected()}
                    aria-controls={`plain-path-week-${week.order}`}
                    onClick={() => {
                      setSelectedWeek(selected() ? null : week.order)
                      // Reopening a week starts on the day the singer is
                      // actually on, not whichever they last poked.
                      setSelectedDay(null)
                    }}
                  >
                    <span class={styles.weekOrder}>
                      <span>{PATH_PAGE.weekLabel}</span>
                      {String(week.order).padStart(2, '0')}
                    </span>
                    <span class={styles.weekCopy}>
                      <span class={styles.weekTheme}>
                        {PATH_WEEKS.theme(week.theme)}
                      </span>
                      <span class={styles.weekTitle}>
                        {PATH_WEEKS.title(week.theme)}
                      </span>
                      <span class={styles.weekFocus}>
                        {PATH_WEEKS.subtitle(week.theme)}
                      </span>
                    </span>
                    <span
                      class={`${styles.weekState} ${styles[`state${state()[0]!.toUpperCase()}${state().slice(1)}`]}`}
                    >
                      {weekStatus(state(), week.order)}
                    </span>
                  </button>

                  <div class={styles.dayScroller}>
                    <div
                      class={styles.dayRail}
                      role="group"
                      aria-label={PATH_PAGE.weekDays({ week: week.order })}
                    >
                      <For each={nodes()}>
                        {(node) => (
                          <button
                            type="button"
                            class={`${styles.dayNode} ${nodeStateClass(node.state)}`}
                            data-path-day={`${week.order}-${node.day}`}
                            disabled={!node.actionable}
                            aria-current={
                              node.state === 'current' ? 'step' : undefined
                            }
                            aria-label={PATH_PAGE.dayButton(node.state, {
                              week: week.order,
                              day: node.day,
                            })}
                            onClick={() => {
                              setSelectedWeek(week.order)
                              setSelectedDay(node.day)
                            }}
                          >
                            <span class={styles.nodeOrb}>
                              <Show
                                when={node.state === 'complete'}
                                fallback={
                                  <span class={styles.nodeNumber}>
                                    {node.day}
                                  </span>
                                }
                              >
                                <svg
                                  width="17"
                                  height="17"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  stroke-width="2.8"
                                  stroke-linecap="round"
                                  stroke-linejoin="round"
                                  aria-hidden="true"
                                >
                                  <path d="m5 12 4 4 10-10" />
                                </svg>
                              </Show>
                            </span>
                            <span class={styles.dayCaption}>
                              {withSlots(PATH_PAGE.day(slots('day')), {
                                day: () => node.day,
                              })}
                            </span>
                          </button>
                        )}
                      </For>
                    </div>
                  </div>
                </div>

                <Show when={selected()}>
                  <div
                    id={`plain-path-week-${week.order}`}
                    class={styles.weekGuide}
                  >
                    <PathWeekGuide
                      week={week}
                      state={state()}
                      currentOrder={currentOrder()}
                      started={started()}
                      themeLabel={PATH_WEEKS.theme(week.theme)}
                      selectedDay={
                        selectedWeek() === week.order ? selectedDay() : null
                      }
                    />
                  </div>
                </Show>
              </section>
            )
          }}
        </For>
      </div>

      <p class={styles.foot}>{PATH_PAGE.listFoot}</p>
    </div>
  )
}

export default PlainPathView

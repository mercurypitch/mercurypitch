// ============================================================
// DailyRoutinePanel — the Home page's daily practice routine card
// ============================================================
//
// Renders one routine (warm-up, drills, cool-down segments) from
// @/data/routine-templates, tracks per-segment completion, and hands off to
// the exercise runner via `startExercise`. Segment auto-advance is driven from
// exercise-history-store, not from here -- this panel only reflects state.

import type { Component } from 'solid-js'
import { createSignal, For, Show } from 'solid-js'
import type { JSX } from 'solid-js/jsx-runtime'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { IconCheck, IconFire, IconTarget, IconTrophy, IconWater, } from '@/components/exercise-icons'
import { dailyRoutines } from '@/data/routine-templates'
import { manualCompletePrompt, segmentSelfReports, } from '@/features/routines/manual-complete'
import { segmentVariantLabel } from '@/features/routines/segment-labels'
import type { RoutineSegment } from '@/features/routines/types'
import { SHARED_LINKS } from '@/features/routing/shared-links.messages'
import { TAB_CHALLENGES } from '@/features/tabs/constants'
import { EXERCISE_WARMUP } from '@/lib/domain/exercise-contracts'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { copyShareUrl, encodeRoutineForShare } from '@/lib/share-codec'
import { drillName } from '@/stores/drill-name'
import { showNotification } from '@/stores/notifications-store'
import { setActiveTab, startExercise } from '@/stores/ui-store'
import { autoContinueEnabled } from './auto-continue'
import { DAILY_ROUTINE } from './daily-routine.messages'
import styles from './DailyRoutinePanel.module.css'
import { MANUAL_COMPLETE } from './manual-complete.messages'
import { shownRoutineName } from './routine-names'
import type { SegmentKind } from './types'
import type { RoutineLength } from './use-daily-routine'
import { routinePrefs, setRoutinePrefs, useDailyRoutine, } from './use-daily-routine'

const segmentIcons: Record<SegmentKind, () => JSX.Element> = {
  warmup: () => <IconFire size={14} />,
  exercise: () => <IconTarget size={14} />,
  'challenge-prep': () => <IconTrophy size={14} />,
  cooldown: () => <IconWater size={14} />,
}

export const DailyRoutinePanel: Component = () => {
  const routine = useDailyRoutine()
  const [expanded, setExpanded] = createSignal(false)
  const [isSharing, setIsSharing] = createSignal(false)
  const [shareProgress, setShareProgress] = createSignal(0)
  // The segment awaiting a "yes, I sang it elsewhere" confirmation.
  const [confirmSeg, setConfirmSeg] = createSignal<RoutineSegment | null>(null)
  const totalMinutes = (): number => Math.round(routine.totalDurationSec() / 60)

  return (
    <div class={styles.panel}>
      <div
        class={styles.header}
        onClick={() => setExpanded((e) => !e)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') setExpanded((ex) => !ex)
        }}
      >
        <span class={styles.title}>{DAILY_ROUTINE.title}</span>
        <Show when={routine.template() && !routine.isComplete()}>
          <span class={styles.badge}>
            {routine.completedSegments().length}/
            {routine.template()!.segments.length}
          </span>
        </Show>
        <Show when={routine.isComplete()}>
          <span class={`${styles.badge} ${styles.badgeComplete}`}>
            {DAILY_ROUTINE.done}
          </span>
        </Show>
        <svg
          class={`${styles.chevron}${expanded() ? ` ${styles.chevronOpen}` : ''}`}
          viewBox="0 0 24 24"
          width="14"
          height="14"
        >
          <path
            fill="currentColor"
            d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z"
          />
        </svg>
      </div>

      <Show when={expanded()}>
        <div class={styles.body}>
          <Show
            when={routine.template()}
            fallback={
              <div class={styles.empty}>
                <p>{DAILY_ROUTINE.none}</p>
                <div class={styles.prefs}>
                  <label class={styles.pref}>
                    <span>{DAILY_ROUTINE.focus}</span>
                    <select
                      value={routinePrefs().focus}
                      onChange={(e) =>
                        setRoutinePrefs((p) => ({
                          ...p,
                          focus: e.currentTarget.value,
                        }))
                      }
                    >
                      <option value="auto">
                        {`${DAILY_ROUTINE.auto} — ${DAILY_ROUTINE.autoMore}`}
                      </option>
                      <option value="surprise">{DAILY_ROUTINE.surprise}</option>
                      <For each={dailyRoutines}>
                        {(t) => (
                          <option value={t.id}>
                            {shownRoutineName(t.name)}
                          </option>
                        )}
                      </For>
                    </select>
                  </label>
                  <label class={styles.pref}>
                    <span>{DAILY_ROUTINE.length}</span>
                    <select
                      value={routinePrefs().length}
                      onChange={(e) =>
                        setRoutinePrefs((p) => ({
                          ...p,
                          length: e.currentTarget.value as RoutineLength,
                        }))
                      }
                    >
                      <option value="short">
                        {DAILY_ROUTINE.lengthOption('short')}
                      </option>
                      <option value="standard">
                        {DAILY_ROUTINE.lengthOption('standard')}
                      </option>
                      <option value="long">
                        {DAILY_ROUTINE.lengthOption('long')}
                      </option>
                    </select>
                  </label>
                </div>
                <button class={styles.btn} onClick={() => routine.generate()}>
                  {DAILY_ROUTINE.generate}
                </button>
              </div>
            }
          >
            <div class={styles.meta}>
              <span class={styles.name}>
                {shownRoutineName(routine.template()!.name)}
              </span>
              <span class={styles.time}>
                {withSlots(
                  DAILY_ROUTINE.aboutMinutes(totalMinutes(), slots('n')),
                  { n: totalMinutes },
                )}
              </span>
            </div>

            <div class={styles.progressBar}>
              <div
                class={styles.progressFill}
                style={{ width: `${routine.progress()}%` }}
              />
            </div>

            <div class={styles.segments}>
              <For each={routine.segmentStatuses()}>
                {(item) => {
                  const seg = item.seg
                  const done = item.done
                  const current = item.current
                  const segExercise = seg.config.exercise
                  const segNotes = seg.config.notes ?? []
                  const minutes = (): number => Math.round(seg.durationSec / 60)
                  return (
                    <div
                      class={`${styles.segment}${done ? ` ${styles.segmentDone}` : ''}${current ? ` ${styles.segmentCurrent}` : ''}`}
                    >
                      <span class={styles.segmentIcon}>
                        {done ? (
                          <IconCheck size={13} />
                        ) : (
                          segmentIcons[seg.type]()
                        )}
                      </span>
                      <span class={styles.segmentType}>
                        {segExercise == null
                          ? DAILY_ROUTINE.segment(seg.type)
                          : withSlots(
                              DAILY_ROUTINE.segmentDrill({
                                ...slots('segment'),
                                exercise: drillName(segExercise),
                              }),
                              {
                                segment: () => DAILY_ROUTINE.segment(seg.type),
                              },
                            )}
                      </span>
                      {/* Which mode: the warm-up alone has six, and two rows
                          both saying "Warmup" read as a duplicate rather
                          than as sirens then lip trills. */}
                      <Show when={segmentVariantLabel(seg)}>
                        {(variant) => (
                          <span class={styles.segmentVariant}>{variant()}</span>
                        )}
                      </Show>
                      {/* Runs, not just minutes: "5 x" is the difference
                          between practicing long notes and demonstrating one,
                          and the row is where the singer agrees to it. The
                          one they are on says so — a segment that refuses to
                          tick off after a good run is otherwise a bug. */}
                      <Show when={item.reps > 1}>
                        <span
                          class={styles.segmentReps}
                          data-testid="segment-reps"
                        >
                          {current && !done
                            ? DAILY_ROUTINE.runOf(item.reps, {
                                run: Math.min(item.runs + 1, item.reps),
                              })
                            : DAILY_ROUTINE.runs(item.reps)}
                        </span>
                      </Show>
                      <span class={styles.segmentDur}>
                        {withSlots(
                          DAILY_ROUTINE.minutes(minutes(), slots('n')),
                          { n: minutes },
                        )}
                      </span>
                      <Show when={current && !done}>
                        <Show
                          when={segExercise}
                          fallback={
                            <>
                              {seg.type === 'challenge-prep' && (
                                <button
                                  class={styles.segmentStartBtn}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setActiveTab(TAB_CHALLENGES)
                                  }}
                                  title={DAILY_ROUTINE.toChallenges}
                                >
                                  ▶
                                </button>
                              )}
                              {(seg.type === 'warmup' ||
                                seg.type === 'cooldown') && (
                                <button
                                  class={styles.segmentStartBtn}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    // The guided warmup runs this segment's
                                    // pattern (cool-downs map via `mode`).
                                    startExercise(EXERCISE_WARMUP, {
                                      pattern:
                                        seg.config.pattern ?? seg.config.mode,
                                    })
                                  }}
                                  title={
                                    seg.type === 'warmup'
                                      ? DAILY_ROUTINE.startWarmup
                                      : DAILY_ROUTINE.startCooldown
                                  }
                                >
                                  ▶
                                </button>
                              )}
                              <button
                                class={styles.segmentDoneBtn}
                                onClick={(e) => {
                                  e.stopPropagation()
                                  if (segmentSelfReports(seg)) {
                                    setConfirmSeg(seg)
                                    return
                                  }
                                  routine.completeSegment()
                                }}
                                title={DAILY_ROUTINE.markComplete}
                              >
                                <IconCheck size={10} />
                              </button>
                            </>
                          }
                        >
                          <button
                            class={styles.segmentStartBtn}
                            onClick={(e) => {
                              e.stopPropagation()
                              startExercise(segExercise!, { notes: segNotes })
                            }}
                            title={DAILY_ROUTINE.startDrill({
                              exercise: drillName(segExercise!),
                            })}
                          >
                            ▶
                          </button>
                          <button
                            class={styles.segmentDoneBtn}
                            onClick={(e) => {
                              e.stopPropagation()
                              // This branch always has an exercise, so it
                              // always asks: the drill would have recorded
                              // its own score.
                              if (segmentSelfReports(seg)) {
                                setConfirmSeg(seg)
                                return
                              }
                              routine.completeSegment()
                            }}
                            title={DAILY_ROUTINE.markCompleteUnsung}
                          >
                            <IconCheck size={10} />
                          </button>
                        </Show>
                      </Show>
                    </div>
                  )
                }}
              </For>
            </div>

            <Show when={routine.isComplete()}>
              <div class={styles.completeMsg}>{DAILY_ROUTINE.complete}</div>
            </Show>

            {/* Deliberately here and not with the Focus/Length selects: those
                render only in the empty state, and someone who turns the
                countdown off mid-routine has to be able to turn it back on
                the same day. */}
            <label class={styles.autoContinue}>
              <input
                type="checkbox"
                checked={autoContinueEnabled()}
                onChange={(e) =>
                  setRoutinePrefs((p) => ({
                    ...p,
                    autoContinue: e.currentTarget.checked,
                  }))
                }
              />
              <span>{DAILY_ROUTINE.autoContinue}</span>
            </label>

            <div class={styles.actions}>
              <button
                class={`${styles.btn} ${styles.btnSecondary}`}
                onClick={() => routine.reset()}
              >
                {DAILY_ROUTINE.another}
              </button>
              <button
                class={`${styles.btn} ${styles.btnSecondary}`}
                disabled={isSharing()}
                onClick={() => {
                  if (isSharing()) return
                  const t = routine.template()
                  if (!t) return
                  setIsSharing(true)
                  setShareProgress(10)

                  const interval = setInterval(() => {
                    setShareProgress((p) => Math.min(p + 15, 90))
                  }, 150)

                  const encoded = encodeRoutineForShare({
                    id: t.id,
                    name: t.name,
                    description: t.description,
                    segments: t.segments.map((s) => ({
                      type: s.type,
                      durationSec: s.durationSec,
                      config: s.config as Record<string, unknown>,
                    })),
                  })
                  const putAway = (): void => {
                    setIsSharing(false)
                    setShareProgress(0)
                  }
                  void copyShareUrl(encoded).then((ok) => {
                    clearInterval(interval)
                    if (!ok) {
                      putAway()
                      showNotification(SHARED_LINKS.notCopied, 'error')
                      return
                    }
                    setShareProgress(100)
                    setTimeout(putAway, 1000)
                  })
                }}
                title={DAILY_ROUTINE.shareTip}
              >
                {DAILY_ROUTINE.share}
              </button>
            </div>

            <Show when={isSharing()}>
              <div
                style={{
                  display: 'flex',
                  'align-items': 'center',
                  'justify-content': 'center',
                  gap: '8px',
                  'margin-top': '12px',
                  'margin-bottom': '4px',
                  'font-size': '12px',
                  color: 'var(--text-muted)',
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  style={{ transform: 'rotate(-90deg)' }}
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="var(--border)"
                    stroke-width="3"
                    fill="none"
                  />
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="var(--green)"
                    stroke-width="3"
                    fill="none"
                    stroke-dasharray="62.83"
                    stroke-dashoffset={
                      2 * Math.PI * 10 * (1 - shareProgress() / 100)
                    }
                    style={{ transition: 'stroke-dashoffset 0.2s ease' }}
                  />
                </svg>
                <span>
                  {shareProgress() === 100
                    ? DAILY_ROUTINE.linkCopied
                    : DAILY_ROUTINE.linking}
                </span>
              </div>
            </Show>
          </Show>
        </div>
      </Show>

      <ConfirmDialog
        open={confirmSeg() !== null}
        title={manualCompletePrompt(confirmSeg() ?? undefined).title}
        message={manualCompletePrompt(confirmSeg() ?? undefined).message}
        confirmLabel={MANUAL_COMPLETE.yes}
        confirmIcon={<IconCheck size={14} />}
        tone="primary"
        onConfirm={() => {
          routine.completeSegment()
          setConfirmSeg(null)
        }}
        onCancel={() => setConfirmSeg(null)}
      />
    </div>
  )
}

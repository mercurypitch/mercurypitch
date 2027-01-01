// ============================================================
// The day's close: today's three are done. What each one moved, the
// day counted (never a streak), the orb the day lit and its name, on a
// phone that can, a reminder each morning from tomorrow (ReminderRow),
// and the Ear Report as the one filled button, Done under it. No medal,
// no seal: the headline says it. In the drill room's light, as the
// bench mock-ups draw it.
//
// The words are messages: the day's own in day-done.messages.ts, the
// path's in lib/ear/path.messages.ts.
// ============================================================

import type { JSX } from 'solid-js'
import { createUniqueId, For, onMount, Show } from 'solid-js'
import { NoticeSlot } from '@/components/notice-pill/NoticeSlot'
import { MercPresence } from '@/components/room-kit/MercPresence'
import { ROOM_KIT } from '@/components/room-kit/room-kit.messages'
import { IconCheck, IconChevron, IconClose } from '@/features/ear-lab/ear-icons'
import { FACULTY_LABEL, findIdentificationDrill, findThresholdDrill, } from '@/lib/ear/drills'
import type { PathMilestone } from '@/lib/ear/path'
import { pathCount } from '@/lib/ear/path'
import { EAR_PATH } from '@/lib/ear/path.messages'
import { localizeFigures } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { earToday, sprintHistory, todaysSprint } from '@/stores/ear-lab-store'
import styles from './bench.module.css'
import { DAY_DONE } from './day-done.messages'
import { benchDays, orbLine, TODAY_DONE } from './merc-lines'
import { MERC_LINES } from './merc-lines.messages'
import { PathOrbs } from './PathOrbs'
import { remindersOffered } from './reminder'
import { ReminderRow } from './ReminderRow'
import type { TodayMove } from './session'
import { todayMoves } from './session'
import { mercStill } from './stills'

function facultyOf(drillId: string): string {
  const faculty =
    findThresholdDrill(drillId)?.faculty ??
    findIdentificationDrill(drillId)?.faculty
  return faculty === undefined ? '' : FACULTY_LABEL[faculty]
}

function nameOf(drillId: string): string {
  return (
    findThresholdDrill(drillId)?.name ??
    findIdentificationDrill(drillId)?.name ??
    drillId
  )
}

/** After a row's faculty: what kind of number the drill's run left it, or
 *  nothing where it left none. */
function moveKind(move: TodayMove | undefined): string {
  if (move === undefined) return ''
  return move.before === null
    ? ` ${DAY_DONE.firstReading}`
    : ` · ${DAY_DONE.moveKind(move.caption)}`
}

/** A move's number, from the text the day kept: a reading's decimals in the
 *  app language's marks, and its unit beside them ("12.0 ¢"). A rating has
 *  neither, and stays the plain digits every screen writes one in. */
function keptNumber(kept: string | null | undefined): string | null {
  if (kept === null || kept === undefined) return null
  const said = kept.includes('.') ? localizeFigures(kept) : kept
  return said.replaceAll(' ', '\u00a0')
}

export function TodayDone(props: {
  milestones: readonly PathMilestone[]
  /** The milestones lit as the day opened. */
  litAtOpen: readonly string[]
  onReport: () => void
  onClose: () => void
}): JSX.Element {
  let host: HTMLElement | undefined
  const titleId = `merc-day-${createUniqueId()}`
  onMount(() =>
    queueMicrotask(() =>
      host
        ?.querySelector<HTMLElement>('button')
        ?.focus({ preventScroll: true }),
    ),
  )
  const moves = () => todayMoves(earToday())
  const plan = () => todaysSprint()
  const count = () => pathCount(props.milestones)
  const litToday = (): PathMilestone | null =>
    props.milestones.find(
      (milestone) => milestone.lit && !props.litAtOpen.includes(milestone.id),
    ) ?? null
  const pathWords = (): string => {
    const today = litToday()
    if (today !== null) {
      const position = props.milestones.indexOf(today) + 1
      return orbLine(position, today.label)
    }
    const next = props.milestones.find((milestone) => !milestone.lit)
    return next === undefined
      ? EAR_PATH.allLit
      : EAR_PATH.next({ orb: next.label })
  }
  return (
    <section
      class={styles.dayDone}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      ref={host}
      data-testid="merc-today-done"
    >
      <button
        type="button"
        class={styles.sheetClose}
        aria-label={DAY_DONE.close}
        onClick={() => props.onClose()}
      >
        <IconClose size={18} />
      </button>
      <div class={styles.dayHead}>
        <div class={styles.dayMerc}>
          <MercPresence
            state={() => 'celebrate'}
            stillSrc={mercStill('celebrate')}
            size={96}
            testId="merc-day-merc"
          />
        </div>
        <div class={styles.sheetBubble}>
          <p>{TODAY_DONE.merc}</p>
        </div>
      </div>
      <h1 id={titleId} class={styles.dayTitle}>
        {TODAY_DONE.headline}
      </h1>
      <NoticeSlot
        level="sheet"
        class="mp-notice-slot--flow mp-notice-slot--headline"
      />
      <p class={styles.dayCount}>
        {benchDays(Math.max(1, sprintHistory().length))}
      </p>

      <section
        class={`${styles.card} ${styles.moves}`}
        aria-label={DAY_DONE.moves}
      >
        <For each={plan()}>
          {(segment) => {
            const move = () =>
              moves().find((entry) => entry.drillId === segment.drillId)
            const after = () => (
              <span class={styles.moveAfter}>
                {keptNumber(move()?.after) ?? DAY_DONE.done}
              </span>
            )
            return (
              <div class={styles.move}>
                <span class={styles.moveCheck} aria-hidden="true">
                  <IconCheck size={14} />
                </span>
                <span class={styles.moveText}>
                  <b>{nameOf(segment.drillId)}</b>
                  <small>
                    {facultyOf(segment.drillId)}
                    {moveKind(move())}
                  </small>
                </span>
                <Show when={keptNumber(move()?.before)} fallback={after()}>
                  {(before) => (
                    <For
                      each={withSlots(
                        DAY_DONE.moved(slots('before', 'after')),
                        {
                          before: () => (
                            <span class={styles.moveBefore}>{before()}</span>
                          ),
                          after,
                        },
                      )}
                    >
                      {(part) =>
                        // The words between the two are for a screen reader.
                        typeof part === 'string' ? (
                          <span class={styles.srOnly}>{part}</span>
                        ) : (
                          part
                        )
                      }
                    </For>
                  )}
                </Show>
              </div>
            )
          }}
        </For>
      </section>

      <section
        class={styles.card}
        style={{ 'margin-top': '14px' }}
        aria-label={EAR_PATH.title}
      >
        <div class={styles.cardHead}>
          <h2 class={styles.h2}>{EAR_PATH.title}</h2>
          <span class={styles.count}>
            {withSlots(EAR_PATH.count(count().of, slots('lit', 'n')), {
              lit: () => count().lit,
              n: () => count().of,
            })}
          </span>
        </div>
        <PathOrbs
          milestones={props.milestones}
          litToday={litToday()?.id ?? null}
        />
        <p class={styles.pathLine}>{pathWords()}</p>
      </section>

      <Show when={remindersOffered()}>
        <ReminderRow />
      </Show>

      <button
        type="button"
        class={styles.primary}
        style={{ 'margin-top': '18px' }}
        data-testid="merc-day-report"
        onClick={() => props.onReport()}
      >
        {MERC_LINES.earReport}
        <IconChevron size={18} class={styles.onward} />
      </button>
      <p class={styles.reportLine}>{MERC_LINES.reportLine}</p>

      <button
        type="button"
        class={styles.quiet}
        data-testid="merc-day-done"
        onClick={() => props.onClose()}
      >
        {ROOM_KIT.done}
      </button>
    </section>
  )
}

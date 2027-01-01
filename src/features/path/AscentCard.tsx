// ============================================================
// AscentCard — the compact "Your Ascent" card on Home
// ============================================================
// A one-glance bridge to the guided path: the current orb (mini), where
// you are, and one tap into the Path tab. Before the path is started it
// invites instead.

import type { Component } from 'solid-js'
import { Show } from 'solid-js'
import { ASCENT_CARD } from '@/features/path/ascent-card.messages'
import { ASCENT_WEEKS, DAYS_PER_WEEK, getWeek, } from '@/features/path/path-content'
import { pathComplete, pathProgress, ringFill, weekState, } from '@/features/path/path-progress'
import { PATH_WEEKS } from '@/features/path/path-weeks.messages'
import { PathOrb } from '@/features/path/PathOrb'
import { TAB_PATH } from '@/features/tabs/constants'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { setActiveTab } from '@/stores/ui-store'
import styles from './AscentCard.module.css'

export const AscentCard: Component = () => {
  const progress = pathProgress
  const currentWeek = () => progress()?.currentWeek ?? 1
  const title = (): string => {
    const week = getWeek(currentWeek())
    return week === undefined ? '' : PATH_WEEKS.title(week.theme)
  }

  return (
    <button
      class={`${styles.card} home-ascent-card`}
      onClick={() => setActiveTab(TAB_PATH)}
      aria-label={ASCENT_CARD.open}
    >
      <div class={styles.orb}>
        <PathOrb
          fill={ringFill(currentWeek())}
          state={progress() === null ? 'available' : weekState(currentWeek())}
          size={56}
          showFraction={false}
        />
      </div>
      <div class={styles.body}>
        <div class={styles.eyebrow}>{ASCENT_CARD.ascent}</div>
        <Show
          when={progress() !== null}
          fallback={
            <>
              <div class={styles.title}>{ASCENT_CARD.begin}</div>
              <div class={styles.sub}>
                {withSlots(
                  `${ASCENT_CARD.weeks(ASCENT_WEEKS.length, slots('n'))} — ${ASCENT_CARD.lights}`,
                  { n: () => ASCENT_WEEKS.length },
                )}
              </div>
            </>
          }
        >
          <Show
            when={!pathComplete()}
            fallback={
              <>
                <div class={styles.title}>{ASCENT_CARD.finished}</div>
                <div class={styles.sub}>{ASCENT_CARD.finishedText}</div>
              </>
            }
          >
            <div class={styles.title}>
              {withSlots(ASCENT_CARD.week(slots('week', 'title')), {
                week: () => currentWeek(),
                title,
              })}
            </div>
            <div class={styles.sub}>
              {withSlots(ASCENT_CARD.days(DAYS_PER_WEEK, slots('done', 'n')), {
                done: () => ringFill(currentWeek()),
                n: () => DAYS_PER_WEEK,
              })}
            </div>
          </Show>
        </Show>
      </div>
      <svg
        class={styles.chevron}
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M9 6l6 6-6 6" />
      </svg>
    </button>
  )
}

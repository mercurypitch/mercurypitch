// ============================================================
// Exercise timer: how long a run lasts, and how long is left of it
// ============================================================
//
// The row of pills over Start, for a drill a timer can end: no timer, one of
// the presets, or a length of the singer's own (timer-preference.ts keeps the
// choice). And a length as the shell writes one, here and as it counts down.

import type { Component, JSX } from 'solid-js'
import { For, Show } from 'solid-js'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { EXERCISE_SHELL } from './exercise-shell.messages'
import type { TimerMode } from './timer-preference'
import { CUSTOM_MAX_SEC, CUSTOM_MIN_SEC, CUSTOM_STEP_SEC, customTimerSeconds, setCustomTimerSeconds, setTimerMode, timerMode, } from './timer-preference'

/** "45s" under a minute and "1:30" past it: a bare "90s" reads as a typo. */
export const formatRunLength = (seconds: number): string => {
  if (seconds < 60) return EXERCISE_SHELL.seconds({ n: seconds })
  const minutes = Math.floor(seconds / 60)
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`
}

/** "45s" as markup writes it: the figure, and what the message puts by it. */
export const inSeconds = (seconds: () => number): JSX.Element =>
  withSlots(EXERCISE_SHELL.seconds(slots('n')), { n: () => <>{seconds()}</> })

export interface ExerciseTimerToggleProps {
  /** The lengths with a pill of their own, in seconds. */
  presets: readonly number[]
  /** The slider is out. The shell keeps this, so that it stays out between
   *  runs while Custom is the chosen mode. */
  customOpen: boolean
  onCustomOpen: (open: boolean) => void
}

export const ExerciseTimerToggle: Component<ExerciseTimerToggleProps> = (
  props,
) => {
  const choose = (mode: TimerMode): void => {
    setTimerMode(mode)
    props.onCustomOpen(mode === 'custom')
  }

  return (
    <div class="exercise-timer-field">
      <div
        class="exercise-timer-toggle"
        role="group"
        aria-label={EXERCISE_SHELL.timer}
      >
        <button
          type="button"
          class="exercise-timer-segment"
          classList={{ active: timerMode() === 'manual' }}
          onClick={() => choose('manual')}
          title={`${EXERCISE_SHELL.manualTip} — ${EXERCISE_SHELL.manualTipStop}`}
        >
          {EXERCISE_SHELL.manual}
        </button>
        <For each={props.presets}>
          {(sec) => (
            <button
              type="button"
              class="exercise-timer-segment"
              classList={{ active: timerMode() === sec }}
              onClick={() => choose(sec)}
            >
              {inSeconds(() => sec)}
            </button>
          )}
        </For>
        <button
          type="button"
          class="exercise-timer-segment"
          classList={{ active: timerMode() === 'custom' }}
          aria-expanded={props.customOpen}
          onClick={() =>
            timerMode() === 'custom'
              ? props.onCustomOpen(!props.customOpen)
              : choose('custom')
          }
          title={EXERCISE_SHELL.customTip}
        >
          {timerMode() === 'custom'
            ? EXERCISE_SHELL.seconds({ n: customTimerSeconds() })
            : EXERCISE_SHELL.custom}
        </button>
      </div>

      {/* The slider only exists while Custom is the chosen mode: a length
          nothing is going to use is a control that lies about what happens
          when the singer presses Start. */}
      <Show when={timerMode() === 'custom' && props.customOpen}>
        <label class="exercise-timer-custom">
          <input
            type="range"
            min={CUSTOM_MIN_SEC}
            max={CUSTOM_MAX_SEC}
            step={CUSTOM_STEP_SEC}
            value={customTimerSeconds()}
            aria-label={EXERCISE_SHELL.customSlider}
            onInput={(event) =>
              setCustomTimerSeconds(Number(event.currentTarget.value))
            }
          />
          <output class="exercise-timer-custom-value">
            {formatRunLength(customTimerSeconds())}
          </output>
        </label>
      </Show>
    </div>
  )
}

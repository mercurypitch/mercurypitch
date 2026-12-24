// ============================================================
// LayerTop: how far along the run is, and Skip
// ============================================================
//
// One row over every beat. At its left, a bar a step, lit up to the one the
// singer is on, so a first run says from its first frame that it is short.
// At its right, Skip, small, the one way past a step (NativeOnboarding.tsx
// says what it skips on each).
//
// Skip is away, in place, on the screen before the mic's system alert, which
// may offer no way round that alert (skip-ask.tsx), and on the last beat,
// which has nothing after it to skip to. The whole row is under Keep and the
// Cloud offer, whose sheets have a way out of their own. The range run on its
// own, from Keep, has no steps to show.

import type { JSX } from 'solid-js'
import { For, Show } from 'solid-js'
import styles from './NativeOnboarding.module.css'
import { stepLine } from './onboarding-copy'
import type { OnboardingBeat } from './onboarding-words'

/** The run's steps: the note, the range, the voiceprint, the melody. */
export const STEPS = 4

/** Which step a beat belongs to. The last beats are past the melody. */
export function stepOf(beat: OnboardingBeat): number {
  switch (beat) {
    case 'first-note':
      return 1
    case 'range':
      return 2
    case 'reveal':
    case 'keep':
      return 3
    case 'line':
    case 'offer':
    case 'next':
      return STEPS
  }
}

export interface LayerTopProps {
  /** The furthest step the singer has reached, or null for no bars. */
  step: number | null
  /** The whole row stands aside: a sheet is up over the layer. */
  away: boolean
  /**
   * Skip stands aside: the mic's system alert has not been answered, or
   * there is no next step.
   */
  skipAway: boolean
  /** Skip was tapped, and what follows it is being decided. */
  busy: boolean
  /** Skip's word. */
  label: string
  onSkip: () => void
}

export function LayerTop(props: LayerTopProps): JSX.Element {
  const outOfReach = (): boolean => props.away || props.skipAway
  return (
    <div class={styles.top} classList={{ [styles.away]: props.away }}>
      <Show when={props.step} fallback={<span class={styles.steps} />}>
        {(step) => (
          <div
            class={styles.steps}
            role="img"
            aria-label={stepLine(step(), STEPS)}
            data-step={step()}
            data-testid="onboarding-steps"
          >
            <For each={Array.from({ length: STEPS }, (_, index) => index + 1)}>
              {(bar) => (
                <span
                  class={styles.step}
                  classList={{ [styles.stepIn]: bar <= step() }}
                />
              )}
            </For>
          </div>
        )}
      </Show>
      <button
        type="button"
        class={styles.skip}
        classList={{ [styles.away]: outOfReach() }}
        inert={outOfReach()}
        onClick={() => props.onSkip()}
        aria-busy={props.busy ? 'true' : undefined}
        data-testid="onboarding-skip"
      >
        {props.label}
      </button>
    </div>
  )
}

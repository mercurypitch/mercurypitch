// ============================================================
// MicFoot: the mic, what it is doing, and the line under that
// ============================================================
//
// The same foot under every beat that listens: the first note, the range
// and the sung line. The mic opens on a tap and closes by itself, and while
// it is the singer's turn the screen says exactly that: "Listening", over
// "It stops by itself. No need to tap." It said "Listening. Tap to stop",
// which reads as an instruction: singers tapped to finish, and threw the
// take away (the owner's walk, December 2026). What a tap does is still the
// button's name to a screen reader, where a button has to say it.
//
// Once what it listened for is in, the mic's place is a check and "Got it",
// with what was found under it. Nothing there to tap: the next beat comes by
// itself (moment.ts).
//
// While Merc says what to do, or shows it, the mic is not the singer's: it
// looks that, and a tap on it does nothing, so nobody taps his part away by
// mistake. For one who would rather go now there is My turn, at the edge of
// the screen on the caption's row, well away from the mic.
//
// Kept a slot high under the caption whatever it holds, so the mic stays
// put as the words under it change.

import type { JSX } from 'solid-js'
import { onCleanup, Show } from 'solid-js'
import type { MicState } from '@/components/room-kit/mic-state'
import { MicButton } from '@/components/room-kit/RoomControls'
import { CheckIcon, SkipOnIcon } from '../shell/icons'
import { MIC_CLASS } from './beat-swap'
import styles from './NativeOnboarding.module.css'
import { ONBOARDING_COPY } from './onboarding-copy'

export interface MicFootProps {
  state: MicState
  /** The singer's loudness, 0..1: read once a frame by the mic. */
  level: () => number
  /** How much of the take is in, 0..1, for a beat that fills the ring. */
  progress?: number
  /**
   * Reduced motion: the check at the end comes without its pop. The mic
   * reads the setting for itself (mic/MicFace.tsx): its circles stand still
   * and light one by one with the voice.
   */
  still: boolean
  /** Off the singer's turn: the button's name, what a tap does. */
  label: string
  /** Off the singer's turn: the words under the mic. The label, left out. */
  caption?: string
  onTap: () => void
  /** Merc has it: the mic does nothing, and My turn is there. */
  mercHas: boolean
  /** My turn, tapped. */
  onMyTurn: () => void
  /** Under the caption, off the singer's turn. */
  children?: JSX.Element
}

export function MicFoot(props: MicFootProps): JSX.Element {
  const singing = (): boolean => props.state === 'sing'
  const caption = (): string => {
    switch (props.state) {
      case 'sing':
        return ONBOARDING_COPY.micListening
      case 'done':
        return ONBOARDING_COPY.gotIt
      default:
        return props.caption ?? props.label
    }
  }
  let well: HTMLDivElement | undefined
  /** It goes with its tap, or as Merc is done: the mic has the focus it had. */
  const giveFocus = (mine: HTMLButtonElement): void => {
    onCleanup(() => {
      if (document.activeElement !== mine) return
      well?.querySelector('button')?.focus({ preventScroll: true })
    })
  }
  return (
    <>
      <div ref={well} class={`${styles.micWell} ${MIC_CLASS}`}>
        <Show
          when={props.state !== 'done'}
          fallback={
            <span
              class={styles.gotIt}
              classList={{ [styles.still]: props.still }}
              aria-hidden="true"
              data-testid="onboarding-got-it"
            >
              <CheckIcon size={36} />
            </span>
          }
        >
          <MicButton
            state={props.state}
            level={props.level}
            progress={props.progress}
            pulse={false}
            disabled={false}
            away={props.mercHas}
            label={singing() ? ONBOARDING_COPY.listening : props.label}
            onClick={() => props.onTap()}
            testId="onboarding-mic"
          />
        </Show>
      </div>
      <div class={styles.captionRow}>
        <p
          class={styles.caption}
          aria-hidden="true"
          data-testid="onboarding-mic-caption"
        >
          {caption()}
        </p>
        <Show when={props.mercHas}>
          <button
            type="button"
            class={`${styles.secondary} ${styles.small} ${styles.myTurn}`}
            ref={giveFocus}
            onClick={() => props.onMyTurn()}
            data-testid="onboarding-my-turn"
          >
            {ONBOARDING_COPY.myTurn}
            <SkipOnIcon size={16} />
          </button>
        </Show>
      </div>
      <div class={styles.slot}>
        <Show when={singing()} fallback={props.children}>
          <p class={styles.fine} data-testid="onboarding-stops-itself">
            {ONBOARDING_COPY.stopsItself}
          </p>
        </Show>
      </div>
    </>
  )
}

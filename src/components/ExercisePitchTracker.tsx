import type { Component } from 'solid-js'
import { Show } from 'solid-js'
import { PitchOverTimeCanvas } from '@/components/PitchOverTimeCanvas'
import { createPersistedSignal } from '@/lib/storage'
import { EXERCISE_PITCH_TRACKER } from './exercise-pitch-tracker.messages'

export interface ExercisePitchTrackerProps {
  pitchHistory: () => Array<{
    freq: number
    time: number
    cents: number
    clarity?: number
    noteName?: string
  }>
  isActive: () => boolean
  targetNoteMidi?: () => number | undefined
  /** Optional moving guide frequency (Hz) for glide drills. */
  movingTarget?: () => number | null
  /** Targets still to come, nearest first (MIDI) — drawn ahead of the playhead. */
  upcomingTargets?: () => number[]
}

export const ExercisePitchTracker: Component<ExercisePitchTrackerProps> = (
  props,
) => {
  const [visible, setVisible] = createPersistedSignal<boolean>(
    'pitchperfect_exercise_tracker',
    true,
  )

  const toggle = () => setVisible((v) => !v)

  return (
    <>
      <Show when={visible()}>
        <div class="exercise-pitch-tracker">
          <button
            type="button"
            class="exercise-pitch-tracker-toggle"
            onClick={toggle}
            title={EXERCISE_PITCH_TRACKER.hide}
            aria-label={EXERCISE_PITCH_TRACKER.hide}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="4 17 10 11 4 5" />
              <line x1="12" y1="19" x2="20" y2="19" />
            </svg>
          </button>
          <PitchOverTimeCanvas
            samples={props.pitchHistory}
            isDetecting={props.isActive}
            visibleWindowSeconds={10}
            targetNoteMidi={props.targetNoteMidi}
            movingTarget={props.movingTarget}
            upcomingTargets={props.upcomingTargets}
          />
        </div>
      </Show>
      <Show when={!visible()}>
        <button
          type="button"
          class="exercise-pitch-tracker-show"
          onClick={toggle}
        >
          {EXERCISE_PITCH_TRACKER.show}
        </button>
      </Show>
    </>
  )
}

// ============================================================
// DoorSoundsSwitch — the notes of the Room Hall's doors, on or off
// ============================================================
//
// One switch for Home's card and for the full hall: they share the sounds
// (door-sounds.ts). Turned on, it answers with the note of the door one
// stands at.

import type { JSX } from 'solid-js'
import { doorSounds, switchDoorSounds } from './door-sounds'
import styles from './DoorSoundsSwitch.module.css'
import { MUSEUM_ROOMS } from './museum-rooms.messages'

export interface DoorSoundsSwitchProps {
  /** The note of the door one stands at, Hz. */
  readonly note: number
}

export function DoorSoundsSwitch(props: DoorSoundsSwitchProps): JSX.Element {
  return (
    <button
      type="button"
      role="switch"
      class={styles.switch}
      aria-checked={doorSounds()}
      aria-label={MUSEUM_ROOMS.doorSounds}
      title={MUSEUM_ROOMS.doorSounds}
      onClick={() => switchDoorSounds(!doorSounds(), props.note)}
    >
      <span class={styles.knob}>
        <svg
          viewBox="0 0 24 24"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M9 18V6l10-2v11.5" />
          <ellipse cx="6.5" cy="18" rx="2.7" ry="2.2" />
          <ellipse cx="16.5" cy="15.5" rx="2.7" ry="2.2" />
        </svg>
      </span>
    </button>
  )
}

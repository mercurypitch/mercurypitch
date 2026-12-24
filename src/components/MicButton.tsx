// ============================================================
// MicButton — the small mic toggle of an exercise's header and the control
// bars
// ============================================================
//
// Turns the app's microphone on and off, in the look every mic shares
// (mic/MicFace.tsx): hollow and still while it is off, dimmed while it
// opens, circles going out from it while it listens, more of them to a
// voice. The level is the engine's own newest samples, read as the rooms
// read the singer's.

import type { Component } from 'solid-js'
import { useEngines } from '@/contexts/EngineContext'
import { rmsOfTimeData } from '@/lib/mic-level'
import { CONTROL_NAMES } from './control-names.messages'
import { MicFace } from './mic/MicFace'
import styles from './MicButton.module.css'
import type { MicState } from './room-kit/mic-state'
import { levelFromRms } from './room-kit/voice-level'

interface MicButtonProps {
  active: boolean
  /**
   * Asked for and not open yet: the device is starting, or the browser is
   * asking the singer. Only a mic that is open may look like it listens.
   */
  opening?: boolean
  onClick: () => void
  disabled?: boolean
  /**
   * A tour's hook for this bar's mic (`data-tour`). Every bar shares this
   * button, so only a bar a tour points at names one.
   */
  tour?: string
}

export const MicButton: Component<MicButtonProps> = (props) => {
  const { audioEngine } = useEngines()

  /** What a press does, said by the button's name and its tip. */
  const name = () =>
    props.active ? CONTROL_NAMES.micDisable : CONTROL_NAMES.micEnable

  const state = (): MicState => {
    if (props.disabled === true) return 'ready'
    if (props.active) return 'sing'
    return props.opening === true ? 'wait' : 'ready'
  }

  return (
    <button
      type="button"
      id="btn-mic"
      class={styles.toggle}
      onClick={() => props.onClick?.()}
      disabled={props.disabled}
      aria-pressed={props.active}
      data-tour={props.tour}
      aria-label={name()}
      title={name()}
    >
      <MicFace
        small
        state={state()}
        level={() => levelFromRms(rmsOfTimeData(audioEngine.getTimeData()))}
      />
    </button>
  )
}

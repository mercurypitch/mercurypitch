// ============================================================
// MicButton — the small mic toggle of an exercise's header and the control
// bars
// ============================================================
//
// Turns the app's microphone on and off, in the look every mic shares
// (mic/MicFace.tsx): hollow and still while it is off, circles going out
// from it while it listens, more of them to a voice. The level is the
// engine's own newest samples, read as the rooms read the singer's.

import type { Component } from 'solid-js'
import { useEngines } from '@/contexts/EngineContext'
import { rmsOfTimeData } from '@/lib/mic-level'
import { CONTROL_NAMES } from './control-names.messages'
import { MicFace } from './mic/MicFace'
import styles from './MicButton.module.css'
import { levelFromRms } from './room-kit/voice-level'

interface MicButtonProps {
  active: boolean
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
        state={props.active && props.disabled !== true ? 'sing' : 'ready'}
        level={() => levelFromRms(rmsOfTimeData(audioEngine.getTimeData()))}
      />
    </button>
  )
}

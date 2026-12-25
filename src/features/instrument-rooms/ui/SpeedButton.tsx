// ============================================================
// The speed button: a tap steps 1, three quarters, half, and round again
// ============================================================

import type { Component } from 'solid-js'
import type { InstrumentRoom } from '../instrument-room'
import { ROOMS } from '../instrument-rooms.messages'
import ui from './room-ui.module.css'
import { speedKey, SPEEDS } from './RunResult'

export const speedWords: Record<string, string> = {
  '1': '1',
  '0.75': '\u00be',
  '0.5': '\u00bd',
}

export const SpeedButton: Component<{ room: InstrumentRoom }> = (props) => {
  const key = () => speedKey(props.room.run.speed())
  const step = (): void => {
    const at = SPEEDS.findIndex((speed) => speedKey(speed) === key())
    props.room.run.setSpeed(SPEEDS[(at + 1) % SPEEDS.length]!)
  }
  return (
    <button
      type="button"
      class={`${ui.round} ${ui.speed}`}
      aria-label={ROOMS.speed(key())}
      data-testid="room-speed-step"
      onClick={step}
    >
      {speedWords[key()]}
    </button>
  )
}

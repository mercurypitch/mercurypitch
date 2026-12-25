// ============================================================
// The transport of a room: time, play or pause, stop, and one control
// ============================================================

import type { Component, JSX } from 'solid-js'
import { ROOMS } from '../instrument-rooms.messages'
import { PauseGlyph, PlayGlyph, StopGlyph } from './glyphs'
import styles from './room-ui.module.css'

interface RoomTransportProps {
  seconds: number
  playing: boolean
  /** A plate over the stage holds the filled button. */
  quiet: boolean
  onPlay: () => void
  onPause: () => void
  onStop: () => void
  /** Before play: the microphone, where the room listens. */
  before?: JSX.Element
  /** After stop: the room's own control. */
  children: JSX.Element
}

/** "1:12": minutes and seconds into the song as written. */
export const clockText = (seconds: number): string => {
  const whole = Math.max(0, Math.floor(seconds))
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}

export const RoomTransport: Component<RoomTransportProps> = (props) => (
  <div class={styles.transport} data-testid="room-transport">
    <span class={styles.time}>{clockText(props.seconds)}</span>
    {props.before}
    <button
      type="button"
      class={`${styles.round} ${styles.primary}`}
      data-quiet={props.quiet}
      aria-label={props.playing ? ROOMS.pause : ROOMS.play}
      data-testid="room-play"
      onClick={() => (props.playing ? props.onPause() : props.onPlay())}
    >
      {props.playing ? <PauseGlyph /> : <PlayGlyph />}
    </button>
    <button
      type="button"
      class={styles.round}
      aria-label={ROOMS.stop}
      data-testid="room-stop"
      onClick={() => props.onStop()}
    >
      <StopGlyph />
    </button>
    {props.children}
  </div>
)

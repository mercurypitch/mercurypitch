// ============================================================
// Paused: the three ways back into the song
// ============================================================

import type { Component } from 'solid-js'
import { Show } from 'solid-js'
import { RoomButton } from '@/components/room-stage/RoomControls'
import { phraseBefore } from '../instrument-room'
import { ROOMS } from '../instrument-rooms.messages'
import styles from './room-ui.module.css'

interface PausePlateProps {
  /** The bar it paused in, from 0. */
  bar: number
  onFromBar: (bar: number) => void
  onFromTop: () => void
}

export const PausePlate: Component<PausePlateProps> = (props) => (
  <div class={styles.over} data-stage="true">
    <div class={styles.plate} data-testid="room-paused">
      <h2 class={styles.plateTitle}>
        {ROOMS.pausedAt({ bar: props.bar + 1 })}
      </h2>
      <div class={`${styles.ways} ${styles.waysWide}`}>
        <Show when={phraseBefore(props.bar) !== null} fallback={<span />}>
          <RoomButton
            kind="line"
            onClick={() => props.onFromBar(phraseBefore(props.bar) ?? 0)}
            testId="room-back-to"
          >
            {ROOMS.backTo({ bar: (phraseBefore(props.bar) ?? 0) + 1 })}
          </RoomButton>
        </Show>
        <RoomButton
          kind="main"
          onClick={() => props.onFromBar(props.bar)}
          testId="room-play-from"
        >
          {ROOMS.playFrom({ bar: props.bar + 1 })}
        </RoomButton>
      </div>
      <Show when={(phraseBefore(props.bar) ?? 0) > 0}>
        <RoomButton
          kind="word"
          onClick={() => props.onFromTop()}
          testId="room-from-top"
        >
          {ROOMS.fromTheTop}
        </RoomButton>
      </Show>
    </div>
  </div>
)

// ============================================================
// The door of a room: its picture, one sentence, one button
// ============================================================
//
// It asks for nothing. A song that was left in the middle is the way back in,
// and then it is the filled button; without one, Pick a song is.

import type { Component } from 'solid-js'
import { Show } from 'solid-js'
import { RoomButton } from '@/components/room-stage/RoomControls'
import { ROOMS } from '../instrument-rooms.messages'
import styles from './room-ui.module.css'

interface RoomDoorProps {
  name: string
  /** The instrument: the name is its picture's. */
  kind: string
  promise: string
  /** What it takes in, or null where it only plays. */
  reads: string | null
  sends: string
  parked: { readonly song: string; readonly bar: number } | null
  onPick: () => void
  onCarryOn: () => void
}

export const RoomDoor: Component<RoomDoorProps> = (props) => (
  <div class={styles.door} data-testid="room-door">
    <h1 class={styles.doorName}>{props.name}</h1>
    <p class={styles.doorKind}>{props.kind}</p>
    <p class={styles.doorPromise}>{props.promise}</p>
    <ul class={styles.doorFacts}>
      <Show when={props.reads}>{(reads) => <li>{reads()}</li>}</Show>
      <li>{props.sends}</li>
    </ul>
    <div class={styles.doorWays}>
      <RoomButton
        kind={props.parked === null ? 'main' : 'word'}
        onClick={() => props.onPick()}
        testId="room-pick"
      >
        {ROOMS.pickSong}
      </RoomButton>
      <Show when={props.parked}>
        {(parked) => (
          <RoomButton
            kind="main"
            onClick={() => props.onCarryOn()}
            testId="room-carry-on"
          >
            {ROOMS.carryOnWith({ song: parked().song, bar: parked().bar })}
          </RoomButton>
        )}
      </Show>
    </div>
  </div>
)

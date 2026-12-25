// ============================================================
// Listening, on the stage: the microphone's button and its two lines
// ============================================================

import type { Component } from 'solid-js'
import { Show } from 'solid-js'
import type { RoomSong } from '@/lib/room-songs/room-song'
import { nativeShellApi } from '@/stores/native-shell-store'
import type { RoomListening } from '../ear/room-listening'
import type { InstrumentRoom } from '../instrument-room'
import { ROOMS } from '../instrument-rooms.messages'
import { drumsAmong } from '../song-facts'
import { MicGlyph, MicOffGlyph } from './glyphs'
import ui from './room-ui.module.css'

interface ListeningProps {
  room: InstrumentRoom
  listening: RoomListening
}

/** Gone where the microphone stays shut: a dead button says nothing. */
export const MicButton: Component<ListeningProps> = (props) => {
  const { listening } = props
  const isOn = () => listening.isOn(props.room.run)
  return (
    <Show when={listening.ear.state() !== 'shut'}>
      <button
        type="button"
        class={ui.round}
        aria-label={isOn() ? ROOMS.stopListening : ROOMS.listen}
        aria-pressed={isOn()}
        data-testid="room-mic"
        onClick={() => listening.toggle(props.room.run)}
      >
        {isOn() ? <MicGlyph /> : <MicOffGlyph />}
      </button>
    </Show>
  )
}

/** Why nothing is marked, with the way to change it at the line's end. */
export const NotListening: Component<{
  listening: RoomListening
  /** What still works without it. */
  still: string
}> = (props) => {
  const why = () =>
    props.listening.ear.state() === 'shut' ? props.listening.ear.why() : null
  const settings = () =>
    why() === 'permission-denied' ? nativeShellApi()?.openAppSettings : null
  return (
    <Show when={why()}>
      {(kind) => (
        <p class={ui.note} role="status" data-testid="room-not-listening">
          {kind() === 'permission-denied' ? ROOMS.notListening : ROOMS.micBusy}{' '}
          {props.still}{' '}
          <Show when={settings()}>
            {(open) => (
              <button
                type="button"
                class={ui.inline}
                data-testid="room-settings"
                onClick={() => {
                  // Allowed there, the next start may ask again.
                  props.listening.ear.forgive()
                  void open()()
                }}
              >
                {ROOMS.settings}
              </button>
            )}
          </Show>
        </p>
      )}
    </Show>
  )
}

/** What the speaker leaves out while the room listens. */
export const SpeakerFact: Component<{
  listening: RoomListening
  song: RoomSong | null
}> = (props) => {
  const drums = () =>
    props.song !== null &&
    drumsAmong(props.song.song, props.song.backingTrackIds).length > 0
  return (
    <Show when={props.listening.drumsOnly()}>
      <span class={ui.fact} data-testid="room-speaker">
        {ROOMS.speaker(drums() ? 'drums' : 'none')}
      </span>
    </Show>
  )
}

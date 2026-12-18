// ============================================================
// RoomNoiseScreen — Quiet, Home or Noisy
// ============================================================
//
// S6 7a moves the room-noise preset onto the Microphone screen, as a row
// that pushes this list. The three rooms are the named stops of one scale
// (sensitivity-scale.ts): choosing one sets exactly that stop. A position
// set by hand between two stops, with the web's slider, shows as the one in
// force, so the list never reads as if nothing were chosen.

import type { JSX } from 'solid-js'
import { For, Show } from 'solid-js'
import { describeSensitivityPosition, SENSITIVITY_STOPS, sensitivityPresetLabel, } from '@/lib/sensitivity-scale'
import type { SensitivityPreset } from '@/stores/settings-store'
import { applySensitivityPosition, sensitivityPosition, } from '@/stores/settings-store'
import { ROOM_NOISE } from './room-noise.messages'
import { SettingsChoice } from './SettingsList'

/** What each room is for, under its name. */
function roomLine(preset: SensitivityPreset): string {
  switch (preset) {
    case 'quiet':
      return ROOM_NOISE.quietLine
    case 'home':
      return ROOM_NOISE.homeLine
    case 'noisy':
      return ROOM_NOISE.noisyLine
  }
}

export function RoomNoiseScreen(): JSX.Element {
  const between = (): boolean =>
    SENSITIVITY_STOPS.every((stop) => stop.position !== sensitivityPosition())

  return (
    <div class="mp-set" data-testid="room-noise-screen">
      <p class="mp-set__caption">{ROOM_NOISE.caption}</p>
      <div class="mp-set-list" role="radiogroup" aria-label={ROOM_NOISE.group}>
        <For each={SENSITIVITY_STOPS}>
          {(stop) => (
            <SettingsChoice
              id={stop.preset}
              label={sensitivityPresetLabel(stop.preset)}
              sub={roomLine(stop.preset)}
              checked={sensitivityPosition() === stop.position}
              onChoose={() => {
                applySensitivityPosition(stop.position)
              }}
            />
          )}
        </For>
        <Show when={between()}>
          <SettingsChoice
            id="between"
            label={describeSensitivityPosition(sensitivityPosition())}
            sub={ROOM_NOISE.setByHand}
            checked={true}
            onChoose={() => undefined}
          />
        </Show>
      </div>
    </div>
  )
}

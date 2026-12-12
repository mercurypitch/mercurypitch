// ============================================================
// The Developer screen's Free taste section: waive the premium rooms' gate
// on this phone (src/stores/free-taste-store.ts), see each room's runs
// given against its free ones, and make them whole again. Registered in
// main.tsx on a build with the gate and the Developer screen, which is
// every build but the store binary.
// ============================================================

import type { Component } from 'solid-js'
import { For } from 'solid-js'
import { ROOM_NAMES } from '@/lib/free-taste'
import { freeTasteWaived, resetFreeTaste, tasteSubscribed, tasteTable, waiveFreeTaste, } from '@/stores/free-taste-store'
import { SettingsGroup, SettingsRow } from './settings/SettingsList'
import { SettingsSwitch } from './settings/SettingsSwitch'

/** "Leap", "The Warm-up": a row's name starts with a capital. */
function rowName(name: string): string {
  return name.charAt(0).toUpperCase() + name.slice(1)
}

export const FreeTastePanel: Component = () => (
  <SettingsGroup>
    <SettingsRow
      id="free-taste-waive"
      label="Open every room"
      sub="Waives the free taste on this phone: every premium room opens and no run is counted. Turn it off to play the rooms as a singer without the subscription does: their free runs, then the Cloud offer."
      accessory={
        <SettingsSwitch
          checked={freeTasteWaived()}
          label="Open every room"
          testId="dev-free-taste-waive"
          onChange={waiveFreeTaste}
        />
      }
    />
    <For each={tasteTable()}>
      {(room) => (
        <SettingsRow
          id={`free-taste-${room.id}`}
          label={rowName(ROOM_NAMES[room.id])}
          value={`${Math.min(room.used, room.free)} of ${room.free} used`}
        />
      )}
    </For>
    <SettingsRow
      id="free-taste-subscribed"
      label="Cloud subscription"
      value={tasteSubscribed() ? 'Subscribed: no gate' : 'None'}
    />
    <SettingsRow
      id="free-taste-reset"
      label="Give every room its free runs again"
      onPress={resetFreeTaste}
    />
  </SettingsGroup>
)

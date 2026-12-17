// ============================================================
// Every word the alley says, in one place
// ============================================================
//
// The owner's copy (S4 decision 6, 23 Sep 2026), kept apart from the markup
// so a line can be swapped without reading a component. The room NAMES are
// not here: they come from `src/features/rooms/room-names.ts`, the single
// place the header chip, the session pill and now the doors all read, so the
// three cannot disagree.
//
// Two rules the native copy tripwire (`scripts/probe-bundle.mjs`) enforces on
// everything below: "practice" is spelled with a c, and nothing here tells a
// singer what does NOT happen to their voice.
//
// And one alley-copy.test.ts holds it to: nothing here says a room is
// coming. A store build names only what a singer can open today.

import { IS_NATIVE_BUILD, KARAOKE_IMPORT } from '@/lib/native-build'
import type { DoorKey } from './alley-plate'

export const ALLEY_COPY = {
  /** First run only: the welcome's headline and its one supporting line. */
  headline: 'Pick a room. Make a sound.',
  /** The rooms a door opens, by the names their cards wear. No promise. */
  subline: 'Open tonight: Sing, Karaoke, Ear Lab, Piano and Guitar.',
  /**
   * First run with no network: the servers' notice, under the subline
   * (alley-welcome.ts `firstLaunchOfflineWords`).
   */
  offline:
    "You're offline. You can still sing. Signing in waits for a connection.",
  /** A return visit: the compact title in the headline's place. */
  returnTitle: 'Rooms',
  /** The mark's accessible name. */
  brand: 'MercuryPitch',
  /** The group the doors are, for a screen reader. */
  doorsLabel: 'Rooms',
  /** The capsule under a picked door. */
  enter: 'Enter',
} as const

/** What each door is FOR — the activity, as the rail and the tabs say it. */
export const DOOR_ROOM_LABEL: Record<DoorKey, string> = {
  ear: 'Ear Lab',
  piano: 'Piano',
  karaoke: 'Karaoke',
  sing: 'Sing',
  guitar: 'Guitar',
}

/**
 * The one line under a door's name: what its tab does on a phone today, and
 * nothing it does not. The Piano's says nothing of MIDI: an iPhone's web
 * view has no Web MIDI, so a keyboard cannot reach the tab there.
 */
export const DOOR_LINE: Record<DoorKey, string> = {
  sing: 'A live stage for your voice.',
  ear: 'Cents and milliseconds, never a percent.',
  piano: 'Falling notes. Play along.',
  guitar: 'Tuner, fretboard and tab.',
  /**
   * A native build without Cloud has no way to a song of one's own: its
   * room holds the example songs. So its door says what the room does with
   * them, in More's words for it (more-lines.ts `karaokeLine`). A plain
   * conditional on the constants, which that build folds to its own line.
   */
  get karaoke(): string {
    return IS_NATIVE_BUILD && !KARAOKE_IMPORT
      ? 'Sing along with the words.'
      : 'Sing your favorite songs.'
  },
}

/**
 * The door's accessible name, the lab's string: "Sing, Retro Analog Studio.
 * A live stage for your voice."
 */
export function doorLabel(key: DoorKey, name: string): string {
  return `${DOOR_ROOM_LABEL[key]}, ${name}. ${DOOR_LINE[key]}`
}

/** The card's title line: "Sing · Retro Analog Studio". */
export function doorTitle(key: DoorKey, name: string): string {
  return `${DOOR_ROOM_LABEL[key]} · ${name}`
}

// ============================================================
// Every word the alley says, in one place
// ============================================================
//
// The owner's copy (S4 decision 6, 23 Sep 2026), kept apart from the markup
// so a line can be swapped without reading a component. The words
// themselves are the alley's messages (alley.messages.ts), in the app's
// language; this module reads them, each when it is shown, and keeps the
// names the alley has always read them by. The room NAMES are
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

import { IS_NATIVE_BUILD, KARAOKE_IMPORT, PIANO_GUITAR, } from '@/lib/native-build'
import { ALLEY_CLOUD } from './alley.cloud.messages'
import { ALLEY } from './alley.messages'
import type { DoorKey } from './alley-plate'
import { ALLEY_THREE_DOORS } from './alley-three-doors.messages'

export const ALLEY_COPY = {
  /** First run only: the welcome's headline and its one supporting line. */
  get headline(): string {
    return ALLEY.headline
  },
  /** The rooms a door opens, by the names their cards wear. No promise. */
  get subline(): string {
    return PIANO_GUITAR ? ALLEY.subline : ALLEY_THREE_DOORS.subline
  },
  /**
   * First run with no network: the servers' notice, under the subline
   * (alley-welcome.ts `firstLaunchOfflineWords`).
   */
  get offline(): string {
    return ALLEY.offline
  },
  /** A return visit: the compact title in the headline's place. */
  get returnTitle(): string {
    return ALLEY.returnTitle
  },
  /** The mark's accessible name. */
  get brand(): string {
    return ALLEY.brand
  },
  /** The group the doors are, for a screen reader. */
  get doorsLabel(): string {
    return ALLEY.doorsLabel
  },
  /** The capsule under a picked door. */
  get enter(): string {
    return ALLEY.enter
  },
}

/** What each door is FOR — the activity, as the rail and the tabs say it. */
export const DOOR_ROOM_LABEL: Record<DoorKey, string> = {
  get ear(): string {
    return ALLEY.ear
  },
  get piano(): string {
    return ALLEY.piano
  },
  get karaoke(): string {
    return ALLEY.karaoke
  },
  get sing(): string {
    return ALLEY.sing
  },
  get guitar(): string {
    return ALLEY.guitar
  },
}

/**
 * The one line under a door's name: what its tab does on a phone today, and
 * nothing it does not. The Piano's says nothing of MIDI: an iPhone's web
 * view has no Web MIDI, so a keyboard cannot reach the tab there.
 */
export const DOOR_LINE: Record<DoorKey, string> = {
  get sing(): string {
    return ALLEY.singLine
  },
  get ear(): string {
    return ALLEY.earLine
  },
  get piano(): string {
    return ALLEY.pianoLine
  },
  get guitar(): string {
    return ALLEY.guitarLine
  },
  /**
   * A native build without Cloud has no way to a song of one's own: its
   * room holds the example songs. So its door says what the room does with
   * them, in More's words for it (more-lines.ts `karaokeLine`). A plain
   * conditional on the constants, which that build folds to its own line,
   * leaving Cloud's line (alley.cloud.messages.ts) out of it.
   */
  get karaoke(): string {
    return IS_NATIVE_BUILD && !KARAOKE_IMPORT
      ? ALLEY.karaokeLine
      : ALLEY_CLOUD.karaokeLine
  },
}

/**
 * The door's accessible name, the lab's string: "Sing, Retro Analog Studio.
 * A live stage for your voice."
 */
export function doorLabel(key: DoorKey, name: string): string {
  return ALLEY.doorLabel({
    room: DOOR_ROOM_LABEL[key],
    venue: name,
    line: DOOR_LINE[key],
  })
}

/** The card's title line: "Sing · Retro Analog Studio". */
export function doorTitle(key: DoorKey, name: string): string {
  return ALLEY.doorTitle({ room: DOOR_ROOM_LABEL[key], venue: name })
}

// ============================================================
// TV copy: every word the TV chooser and its Settings group say
// ============================================================
//
// One module, so the sheet, Settings and their tests read the same lines.
// The words are messages (tv.messages.ts), read when a line is shown. A
// line that names the device in hand picks its sentence by it
// (device-noun.ts): "my phone" on a phone, "my iPad" on an iPad. A TV is
// called by its own name where the phone heard one (tv-name.ts), and "this
// TV" where it did not.

import { deviceNoun } from '@/lib/device-noun'
import { TV } from './tv.messages'
import type { TvChoice } from './tv-memory'

/** The sheet's fixed words, read when shown. */
export const TV_SHEET = {
  get title(): string {
    return TV.title
  },
  get notNow(): string {
    return TV.notNow
  },
  get recommended(): string {
    return TV.recommended
  },
}

/** Each choice by name, with its line: the sheet and Settings both. */
export function tvChoiceWords(choice: TvChoice): {
  readonly name: string
  readonly line: string
} {
  if (choice === 'stage') {
    return { name: TV.stage, line: TV.stageLine }
  }
  if (choice === 'lyrics') {
    return { name: TV.lyrics, line: TV.lyricsLine }
  }
  return { name: TV.mirror, line: TV.mirrorLine(deviceNoun()) }
}

/** Under the sheet's title: which TV, and that the phone stays the room. */
export function tvConnectedLine(name: string | null): string {
  return name === null
    ? TV.connectedUnnamed(deviceNoun())
    : TV.connected(deviceNoun(), { tv: name })
}

/** The box that keeps the answer for this TV. */
export function tvRememberLabel(name: string | null): string {
  return TV.remember({ tv: name ?? TV.thisTv })
}

/** The quiet third answer: the plain mirror. */
export function tvKeepMirroringLabel(): string {
  return TV.keepMirroring(deviceNoun())
}

/** What Settings calls a remembered TV. */
export function tvSettingsName(name: string | null): string {
  return name ?? TV.unnamed
}

/** Settings, before any TV is remembered: what happens when one connects. */
export function tvNoneYetLine(): string {
  return TV.noneYet(deviceNoun())
}

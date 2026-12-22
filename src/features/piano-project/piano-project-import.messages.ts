// ============================================================
// Why an imported song was not kept, the messages
// ============================================================
//
// TRANSLATOR NOTE. The Piano room keeps a song the player imports from a
// MIDI file, and which of its tracks they chose to play, on the device.
// Where it could not, one of these sentences stands on the small line under
// the song bar, after what was being done: "Import failed: Error: ..." or
// "Track choice not saved: Error: ..." (midi-picker-status.messages.ts). The
// line never wraps, and is cut off at its end where it does not fit.
//
//   a Piano project   what the app keeps of an imported song: its notes, its
//                     tracks and the choice of them; "Piano" is the room's
//                     name

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The song is not one the room can use.
  invalid: 'The imported Piano project failed validation and was not saved.',
  noRoom: 'The Piano project was not saved because device storage is full.',
  // For any other reason.
  notSaved: 'The Piano project could not be saved on this device.',
} as const

export type PianoProjectImportMessages = typeof EN

export const PIANO_PROJECT_IMPORT = /* @__PURE__ */ defineCopy(
  'i18n:piano-project-import',
  EN,
)

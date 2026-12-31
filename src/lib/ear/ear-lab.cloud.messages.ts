// ============================================================
// The Ear Lab with songs of one's own, the messages: the Desk's and the
// Wild's lines, and the Field Book before it has a song
// ============================================================
//
// TRANSLATOR NOTE. Two of the Ear Lab's stations use a song the singer
// brings: Color, whose Desk is a mixing desk, and Wild, whose Field Book
// keeps a page for each song. Only a build in which a singer can bring a
// song shows these: the web app, and a phone's build with Mercury Pitch
// Cloud, which splits a song into its voice and its band. A phone's build
// without Cloud names the example songs instead (station-sheet.messages.ts
// in src/features/ear-lab/merc, and path.messages.ts beside this file).
// "Karaoke" is the Karaoke room's name, kept as it is. Stack, Cadence and
// the Desk are named as the glossary names them.
//
// Read only behind `IS_NATIVE_BUILD && !KARAOKE_IMPORT ? ... : ...`, in the
// function or the getter that says the line, so a build without Cloud
// carries none of these words, in any language.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── Merc's line on a station's sheet ──
  // The Color station: which drill is which, and that the Desk needs a song.
  colorLine:
    'Stack is one chord, Cadence a few in a row. The Desk wants a song of yours.',
  // The Wild station: what its drills are made of. The Field Book reads a
  // song for the notes its sung line lands on, and the drills ask about
  // those.
  wildLine: 'Your own songs, read for the notes your voice lands on.',

  // ── The Field Book with no song yet ──
  // On Wild's sheet, over the way to the Karaoke room.
  noSongs:
    'No songs yet. Import one in the Karaoke room and its page appears here.',

  // ── The Ear Path ──
  // What lights the orb "First page of the Field Book", said after its name
  // on the bench (path.messages.ts).
  firstWildNote: 'A drill on one of your own songs.',
} as const

export type EarLabCloudMessages = typeof EN

export const EAR_LAB_CLOUD = /* @__PURE__ */ defineCopy(
  'i18n:ear-lab-cloud',
  EN,
  {
    es: () => import('./ear-lab.cloud.messages.es'),
    de: () => import('./ear-lab.cloud.messages.de'),
    fr: () => import('./ear-lab.cloud.messages.fr'),
    it: () => import('./ear-lab.cloud.messages.it'),
    hr: () => import('./ear-lab.cloud.messages.hr'),
  },
)

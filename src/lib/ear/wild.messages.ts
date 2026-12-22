// ============================================================
// The Field Book's names, the messages: its three drills, a song's key
// and a move of its root
// ============================================================
//
// TRANSLATOR NOTE. The Ear Lab's sixth station, Wild, asks its questions
// about the songs the singer sings instead of notes the app plays. A song's
// page in the Field Book offers three drills, each a drill of the bench
// taken out to that song: Home names the degree a note lands on, Echo gives
// a phrase back, and Bassline says where the chords' root moves. "In the
// Wild" says the ear meets the same thing outside the lab. The three bench
// drills have their names in src/lib/ear/drills.messages.ts and the station
// in src/features/ear-lab/merc/stations.messages.ts; the glossary has each
// language's words for them, and these three are built on those.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── The three drills ──
  // Each names a room (its title, over the drill), a tile on the song's
  // page, and a rating ("Home in the Wild rating").
  homeInTheWild: 'Home in the Wild',
  echoInTheWild: 'Echo in the Wild',
  basslineInTheWild: 'Bassline in the Wild',

  // ── The key a song was read in ──
  // `{note}` is the tonic as musicians write it with letters, "C" or "F#";
  // it stays as it is in every language.
  key: select({
    major: '{note} major',
    minor: '{note} minor',
  }),

  // ── A move of the root ──
  // From one chord to the next, each a Roman numeral ("I to V"): the name
  // the instrument gives the move, to a screen reader, once it is told.
  rootMove: '{from} to {to}',
} as const

export type EarWildMessages = typeof EN

export const EAR_WILD = /* @__PURE__ */ defineCopy('i18n:ear-wild', EN)

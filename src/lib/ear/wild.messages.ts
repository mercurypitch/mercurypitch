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

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   homeInTheWild, echoInTheWild, basslineInTheWild
 *                 a tile's name on the song's page, between its icon and its
 *                 arrow: 236.2 px of Inter 600 at 17 px (8.54 px a
 *                 character). The room's title has the same font and 245.9
 *                 px
 *   key           in the heading of the song's timeline, one line shared
 *                 with the heading's own words and the song's length
 *                 (lit-field-book.messages.ts): 20 drawn of its 54
 *
 * `{note}` draws 2 characters at the most, "C#": key gets back the 4 it
 * counts over that as written.
 */
const BUDGETS = {
  homeInTheWild: 27,
  echoInTheWild: 27,
  basslineInTheWild: 27,
  key: 24,
} as const

export const EAR_WILD = /* @__PURE__ */ defineCopy(
  'i18n:ear-wild',
  EN,
  {
    es: () => import('./wild.messages.es'),
    de: () => import('./wild.messages.de'),
    fr: () => import('./wild.messages.fr'),
    it: () => import('./wild.messages.it'),
    hr: () => import('./wild.messages.hr'),
  },
  { budgets: BUDGETS },
)

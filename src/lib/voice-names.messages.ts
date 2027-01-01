// ============================================================
// The six voice types by name, the messages
// ============================================================
//
// TRANSLATOR NOTE. A voice type says how high or low a voice sits: from the
// highest, soprano, mezzo-soprano, alto, tenor, baritone and bass. The singer
// picks theirs in Settings or has it measured, and the app names it where it
// says which notes suit them. Write the names musicians use in your language
// ("contralto" for alto in Spanish).
//
// The names are here three times, by where they are read: on their own,
// inside a sentence, and in a list inside a sentence. Your language may say
// the same word in two of them; write each for its own place.
//
// Read by the id the setting keeps (`vocalRangePreset()` in
// src/stores/settings-store.ts): `VOICE_NAMES.nameInLine(preset)`. The ids
// of Voice Mirror's six bands (src/lib/mirror/legend-catalog.ts) are the
// same six with a capital.
//
// A module by itself, importing nothing but the language layer, so that any
// screen can name a voice without the screens that pick one.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // On its own, with a capital: the heading over the famous singers of that
  // voice, the small label over one's name, the value beside "Voice
  // neighborhood" (voice-constellation.messages.ts), and the six voices to
  // pick from under "Which is your voice?" (key-shift.messages.ts).
  name: select({
    soprano: 'Soprano',
    'mezzo-soprano': 'Mezzo-soprano',
    alto: 'Alto',
    tenor: 'Tenor',
    baritone: 'Baritone',
    bass: 'Bass',
  }),
  // Inside a sentence, before what it describes: "This Legend is written
  // above your baritone range" (legend-room.messages.ts), "in a broad
  // baritone neighborhood" (voice-constellation.messages.ts), "is 40% up your
  // baritone range" (under the website's note dial, NoteDial.tsx).
  nameInLine: select({
    soprano: 'soprano',
    'mezzo-soprano': 'mezzo-soprano',
    alto: 'alto',
    tenor: 'tenor',
    baritone: 'baritone',
    bass: 'bass',
  }),
  // Inside a sentence, one or several in a list: "overlaps the broad Bass,
  // Baritone, and Tenor voice types" (voice-constellation.messages.ts). The
  // English has capitals there; write them as your language does inside a
  // sentence.
  nameInList: select({
    soprano: 'Soprano',
    'mezzo-soprano': 'Mezzo-soprano',
    alto: 'Alto',
    tenor: 'Tenor',
    baritone: 'Baritone',
    bass: 'Bass',
  }),
} as const

export type VoiceNamesMessages = typeof EN

/**
 * The longest name that stands alone at 390 px, measured in a store-contents
 * build, in the narrower of its two slots: the buttons of "Which is your
 * voice?", two to a row, 120.5 px of Inter 500 at 13.6 px (6.77 px a
 * character). Over a famous singer's name on a card of Voice Constellation it
 * has 146.5 px of Inter 700 at 9.76 px in capitals (7.05), 20 characters.
 * Inside a sentence a name wraps with it.
 */
const BUDGETS = { name: 17 } as const

export const VOICE_NAMES = /* @__PURE__ */ defineCopy(
  'i18n:voice-names',
  EN,
  {
    es: () => import('./voice-names.messages.es'),
    de: () => import('./voice-names.messages.de'),
    fr: () => import('./voice-names.messages.fr'),
    it: () => import('./voice-names.messages.it'),
    hr: () => import('./voice-names.messages.hr'),
  },
  { budgets: BUDGETS },
)

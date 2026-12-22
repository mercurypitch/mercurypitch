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
// Read as `VOICE_NAMES.nameInLine(preset)`, by the id the setting keeps
// (`vocalRangePreset()` in src/stores/settings-store.ts). A picker writes the
// names on their own, with a capital: those are a `select` of their own with
// the same cases, added here when a picker's words move.
//
// A module by itself, importing nothing but the language layer, so that any
// screen can name a voice without the screens that pick one.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // Inside a sentence, after "your": "This Legend is written above your
  // baritone range" (legend-room.messages.ts).
  nameInLine: select({
    soprano: 'soprano',
    'mezzo-soprano': 'mezzo-soprano',
    alto: 'alto',
    tenor: 'tenor',
    baritone: 'baritone',
    bass: 'bass',
  }),
} as const

export type VoiceNamesMessages = typeof EN

export const VOICE_NAMES = /* @__PURE__ */ defineCopy('i18n:voice-names', EN, {
  es: () => import('./voice-names.messages.es'),
})

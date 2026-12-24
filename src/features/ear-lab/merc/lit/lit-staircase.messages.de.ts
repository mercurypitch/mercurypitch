// ============================================================
// The staircases' words, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A turn is a `Wende`, from merc-lines.messages.de.ts.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LitStaircaseMessages } from './lit-staircase.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-staircase.de', {
  oneRun: 'Die Treppe: {answers}, {turns}, {misses}',
  answers: plural({ one: '{n} Antwort', other: '{n} Antworten' }),
  misses: plural({ one: '{n} daneben', other: '{n} daneben' }),

  threeTracks: 'Die drei Spuren: {readings}',
} satisfies Translation<LitStaircaseMessages>)

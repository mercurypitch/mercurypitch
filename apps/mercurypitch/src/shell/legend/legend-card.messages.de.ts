// ============================================================
// The Legend outside its room, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// `{time}` comes in the dative, "3 Tagen" (duration-words.messages.de.ts).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LegendCardMessages } from './legend-card.messages'

export const MESSAGES = registerCatalog('i18n:legend-card.de', {
  endsIn: 'Endet in {time}',
  closing: 'Geht zu Ende',
  line: 'Alle singen dieselben Töne, so wie sie notiert sind.',
  best: 'Dein Bestwert: {best}\u00a0%',
} satisfies Translation<LegendCardMessages>)

// ============================================================
// Around a take: get ready, and what to sing, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md,
// section 4.9). The task's own title says `Gleite nach oben`. The cue has room
// for its last two words: with the verb it is one letter over the line.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { TakeCuesMessages } from './take-cues.messages'

export const MESSAGES = registerCatalog('i18n:take-cues.de', {
  ready: 'Mach dich bereit\u00a0…',
  yourTurn: select({
    'glide-up': 'Du bist dran. Nach oben.',
    'glide-down': 'Du bist dran. Nach unten.',
    hold: 'Du bist dran. Halte den Ton.',
    match: 'Du bist dran. Sing ihn nach.',
    free: 'Du bist dran. Sing los.',
  }),
  demoListen: 'Hör zu\u00a0…',
  listen: 'hör zu\u00a0…',
  level: 'Eingangspegel des Mikrofons',
} satisfies Translation<TakeCuesMessages>)

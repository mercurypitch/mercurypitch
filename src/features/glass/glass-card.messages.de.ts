// ============================================================
// Break glass with your voice, the card, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md,
// section 4.8). `Ton 2,4 s` is how long the note was held. In capitals an `ß`
// would be `SS`, and none of these has one.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassCardMessages } from './glass-card.messages'

export const MESSAGES = registerCatalog(
  'i18n:glass-card.de',
  {
    // ── Painted on it ──
    name: 'GLASS',
    firstTry: 'AUF ANHIEB ZERSUNGEN',
    onRep: 'IN RUNDE {rep} ZERSUNGEN',
    held: 'DIESMAL HIELT DAS GLAS',
    at: 'bei {note}',
    reps: plural({ one: '{n} Runde', other: '{n} Runden' }),
    lock: 'Ton {seconds}\u00a0s',
    resonance: 'Resonanz {percent}',

    // ── The message it is sent with ──
    shareText: select({
      broke: 'Ich habe das Glas zersungen: {link}',
      held: 'Das Glas steht noch\u00a0… vorerst. {link}',
    }),
  } satisfies Translation<GlassCardMessages>,
  { sameAsEnglish: ['name'] },
)

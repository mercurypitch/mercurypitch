// ============================================================
// Break glass with your voice, the card, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md,
// section 4.8). In capitals `rotto` takes the place of `in frantumi`, which
// leaves the picture on both sides. Under it goes the note, behind its noun:
// "ROTTO ALLA PROVA 3" / "sulla nota E4".

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassCardMessages } from './glass-card.messages'

export const MESSAGES = registerCatalog(
  'i18n:glass-card.it',
  {
    // ── Painted on it ──
    name: 'GLASS',
    firstTry: 'ROTTO AL PRIMO COLPO',
    onRep: 'ROTTO ALLA PROVA {rep}',
    held: 'IL VETRO HA RETTO',
    at: 'sulla nota {note}',
    // No visit has a million, and `di` has no room.
    reps: plural({ one: '{n} prova', many: '{n} prove', other: '{n} prove' }),
    lock: 'nota {seconds}\u00a0s',
    resonance: 'risonanza {percent}',

    // ── The message it is sent with ──
    shareText: select({
      broke: 'Ho mandato in frantumi il vetro con la voce: {link}',
      held: 'Il vetro è ancora in piedi… per ora. {link}',
    }),
  } satisfies Translation<GlassCardMessages>,
  { sameAsEnglish: ['name'] },
)

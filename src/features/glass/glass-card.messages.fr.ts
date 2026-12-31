// ============================================================
// Break glass with your voice, the card, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md,
// section 4.8). Capitals keep their accents, and the small `e` of `3e` stays
// small among them. Under the title goes the note: "BRISÉ AU 3e ESSAI" / "sur
// E4". `tenue 2,4 s` is the note that was held, `la note`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassCardMessages } from './glass-card.messages'

export const MESSAGES = registerCatalog(
  'i18n:glass-card.fr',
  {
    // ── Painted on it ──
    name: 'GLASS',
    firstTry: 'BRISÉ DU PREMIER COUP',
    onRep: 'BRISÉ AU {rep}e ESSAI',
    held: 'LE VERRE A RÉSISTÉ',
    at: 'sur {note}',
    reps: plural({
      one: '{n} essai',
      many: '{n} essais',
      other: '{n} essais',
    }),
    lock: 'tenue {seconds}\u00a0s',
    resonance: 'résonance {percent}',

    // ── The message it is sent with ──
    shareText: select({
      broke: 'J’ai brisé le verre avec ma voix\u00a0: {link}',
      held: 'Le verre tient encore debout… pour l’instant. {link}',
    }),
  } satisfies Translation<GlassCardMessages>,
  { sameAsEnglish: ['name'] },
)

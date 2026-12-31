// ============================================================
// Break glass with your voice, the card, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md,
// section 4.8). The title has 22 characters, so the card says `roto` where
// the page says `hecho añicos`. `Nota 2,4 s` is how long the note was held.
//
// `many` has no `de`: nobody sings a million rounds, and the line has no room
// for it.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassCardMessages } from './glass-card.messages'

export const MESSAGES = registerCatalog(
  'i18n:glass-card.es',
  {
    // ── Painted on it ──
    name: 'GLASS',
    firstTry: 'ROTO A LA PRIMERA',
    onRep: 'ROTO EN LA RONDA {rep}',
    held: 'EL CRISTAL HA AGUANTADO',
    at: 'en {note}',
    reps: plural({
      one: '{n} ronda',
      many: '{n} rondas',
      other: '{n} rondas',
    }),
    lock: 'nota {seconds}\u00a0s',
    resonance: 'resonancia {percent}',

    // ── The message it is sent with ──
    shareText: select({
      broke: 'He hecho añicos un cristal con la voz: {link}',
      held: 'El cristal sigue en pie… por ahora. {link}',
    }),
  } satisfies Translation<GlassCardMessages>,
  { sameAsEnglish: ['name'] },
)

// ============================================================
// Leap, the Ear Lab's interval drill, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// Every interval is feminine but `il tritono`, so each brings its own article.
// The fourth, the fifth and the octave stand without `giusta`, as a musician
// says them.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LeapDrillMessages } from './leap-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-leap-drill.it', {
  // ── On its "?" sheet ──
  measures: '{faculty} · intervallo',
  description:
    'Due note, una distanza. Nomina l’intervallo. È una prova complementare, per il vocabolario: “Casa” allena l’orecchio che ti serve nella musica vera, “Salto” dà un nome alle distanze che ci\u00a0trovi.',

  // ── Before a run ──
  prompt: 'Due note. Nomina la distanza tra loro.',

  // ── The answer is due ──
  question: 'Che intervallo era?',

  // ── An interval in a sentence ──
  inLine: select({
    'leap:m2': 'una seconda minore',
    'leap:M2': 'una seconda maggiore',
    'leap:m3': 'una terza minore',
    'leap:M3': 'una terza maggiore',
    'leap:P4': 'una quarta',
    'leap:TT': 'un tritono',
    'leap:P5': 'una quinta',
    'leap:m6': 'una sesta minore',
    'leap:M6': 'una sesta maggiore',
    'leap:m7': 'una settima minore',
    'leap:M7': 'una settima maggiore',
    'leap:P8': 'un’ottava',
  }),

  // ── After a miss ──
  compareAnswer: select({
    'leap:m2': 'la seconda minore',
    'leap:M2': 'la seconda maggiore',
    'leap:m3': 'la terza minore',
    'leap:M3': 'la terza maggiore',
    'leap:P4': 'la quarta',
    'leap:TT': 'il tritono',
    'leap:P5': 'la quinta',
    'leap:m6': 'la sesta minore',
    'leap:M6': 'la sesta maggiore',
    'leap:m7': 'la settima minore',
    'leap:M7': 'la settima maggiore',
    'leap:P8': 'l’ottava',
  }),
  comparePick: select({
    'leap:m2': 'una seconda minore',
    'leap:M2': 'una seconda maggiore',
    'leap:m3': 'una terza minore',
    'leap:M3': 'una terza maggiore',
    'leap:P4': 'una quarta',
    'leap:TT': 'un tritono',
    'leap:P5': 'una quinta',
    'leap:m6': 'una sesta minore',
    'leap:M6': 'una sesta maggiore',
    'leap:m7': 'una settima minore',
    'leap:M7': 'una settima maggiore',
    'leap:P8': 'un’ottava',
  }),
  // With what it is measured against: `Più ampio` would agree with no word
  // of the line above it.
  wider: select({
    '1': 'Un semitono in più della tua risposta.',
    '2': 'Due semitoni in più della tua risposta.',
    '3': 'Tre semitoni in più della tua risposta.',
    '4': 'Quattro semitoni in più della tua risposta.',
    '5': 'Cinque semitoni in più della tua risposta.',
    '6': 'Sei semitoni in più della tua risposta.',
    '7': 'Sette semitoni in più della tua risposta.',
    '8': 'Otto semitoni in più della tua risposta.',
    '9': 'Nove semitoni in più della tua risposta.',
    '10': 'Dieci semitoni in più della tua risposta.',
    '11': 'Undici semitoni in più della tua risposta.',
  }),
  narrower: select({
    '1': 'Un semitono in meno della tua risposta.',
    '2': 'Due semitoni in meno della tua risposta.',
    '3': 'Tre semitoni in meno della tua risposta.',
    '4': 'Quattro semitoni in meno della tua risposta.',
    '5': 'Cinque semitoni in meno della tua risposta.',
    '6': 'Sei semitoni in meno della tua risposta.',
    '7': 'Sette semitoni in meno della tua risposta.',
    '8': 'Otto semitoni in meno della tua risposta.',
    '9': 'Nove semitoni in meno della tua risposta.',
    '10': 'Dieci semitoni in meno della tua risposta.',
    '11': 'Undici semitoni in meno della tua risposta.',
  }),
} satisfies Translation<LeapDrillMessages>)

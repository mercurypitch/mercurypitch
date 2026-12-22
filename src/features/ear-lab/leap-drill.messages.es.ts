// ============================================================
// Leap, the drill, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// An interval inside a sentence takes its article: `Era una 5.ª justa`,
// `te ha sonado a un tritono`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LeapDrillMessages } from './leap-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-leap-drill.es', {
  // ── On its "?" sheet ──
  measures: '{faculty} · intervalo',
  description:
    'Dos notas, una distancia. Di qué intervalo es. Es una prueba de vocabulario, que acompaña a Casa: Casa entrena el oído que sirve en la música de verdad, y Salto pone nombre a las distancias.',

  // ── Before a run ──
  prompt: 'Dos notas. Di qué distancia hay entre ellas.',

  // ── The answer is due ──
  question: '¿Qué intervalo era?',

  // ── An interval in a sentence ──
  inLine: select({
    'leap:m2': 'una 2.ª menor',
    'leap:M2': 'una 2.ª mayor',
    'leap:m3': 'una 3.ª menor',
    'leap:M3': 'una 3.ª mayor',
    'leap:P4': 'una 4.ª justa',
    'leap:TT': 'un tritono',
    'leap:P5': 'una 5.ª justa',
    'leap:m6': 'una 6.ª menor',
    'leap:M6': 'una 6.ª mayor',
    'leap:m7': 'una 7.ª menor',
    'leap:M7': 'una 7.ª mayor',
    'leap:P8': 'una octava',
  }),

  // ── After a miss ──
  compareAnswer: select({
    'leap:m2': 'la segunda menor',
    'leap:M2': 'la segunda mayor',
    'leap:m3': 'la tercera menor',
    'leap:M3': 'la tercera mayor',
    'leap:P4': 'la cuarta',
    'leap:TT': 'el tritono',
    'leap:P5': 'la quinta',
    'leap:m6': 'la sexta menor',
    'leap:M6': 'la sexta mayor',
    'leap:m7': 'la séptima menor',
    'leap:M7': 'la séptima mayor',
    'leap:P8': 'la octava',
  }),
  comparePick: select({
    'leap:m2': 'una segunda menor',
    'leap:M2': 'una segunda mayor',
    'leap:m3': 'una tercera menor',
    'leap:M3': 'una tercera mayor',
    'leap:P4': 'una cuarta',
    'leap:TT': 'un tritono',
    'leap:P5': 'una quinta',
    'leap:m6': 'una sexta menor',
    'leap:M6': 'una sexta mayor',
    'leap:m7': 'una séptima menor',
    'leap:M7': 'una séptima mayor',
    'leap:P8': 'una octava',
  }),
  wider: select({
    '1': 'Un semitono más que tu respuesta.',
    '2': 'Dos semitonos más que tu respuesta.',
    '3': 'Tres semitonos más que tu respuesta.',
    '4': 'Cuatro semitonos más que tu respuesta.',
    '5': 'Cinco semitonos más que tu respuesta.',
    '6': 'Seis semitonos más que tu respuesta.',
    '7': 'Siete semitonos más que tu respuesta.',
    '8': 'Ocho semitonos más que tu respuesta.',
    '9': 'Nueve semitonos más que tu respuesta.',
    '10': 'Diez semitonos más que tu respuesta.',
    '11': 'Once semitonos más que tu respuesta.',
  }),
  narrower: select({
    '1': 'Un semitono menos que tu respuesta.',
    '2': 'Dos semitonos menos que tu respuesta.',
    '3': 'Tres semitonos menos que tu respuesta.',
    '4': 'Cuatro semitonos menos que tu respuesta.',
    '5': 'Cinco semitonos menos que tu respuesta.',
    '6': 'Seis semitonos menos que tu respuesta.',
    '7': 'Siete semitonos menos que tu respuesta.',
    '8': 'Ocho semitonos menos que tu respuesta.',
    '9': 'Nueve semitonos menos que tu respuesta.',
    '10': 'Diez semitonos menos que tu respuesta.',
    '11': 'Once semitonos menos que tu respuesta.',
  }),
} satisfies Translation<LeapDrillMessages>)

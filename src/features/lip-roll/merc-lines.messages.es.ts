// ============================================================
// Merc's lines in Lip roll, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A note's name is masculine (`el {note}`), a wave feminine (`la ola`).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LipRollMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:lip-roll-merc.es', {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  introRoll: 'Haz vibrar los labios, brrr, y sube y baja con la ola.',
  introFollow: 'Haz vibrar los labios y sigue la ola arriba y abajo.',
  routineRoll: 'Haz vibrar los labios, brrr, y sigue la ola.',
  anySet:
    'Primero canta cualquier nota cómoda. Haré las olas a partir de ella.',
  foundStart: 'La tengo. La primera ola empieza en {note}.',

  // ── Before the first wave: the first note plays, then the wave rolls in ──
  listenReach:
    'Este es el {note}. Haz vibrar los labios cuando la ola llegue a mí.',
  listenRide:
    'Ese es el {note}. Cántalo con los labios vibrando y sube con la ola.',

  // ── Between waves: about the wave just sung ──
  onAir: 'En la ola. Que no se corte el aire.',
  cleanLit: 'La ola entera se ha iluminado.',
  cleanBreaks: 'Arriba y abajo sin cortes.',
  behind: 'Por detrás de la ola. Sube antes.',
  ahead: 'Por delante de la ola. Más despacio.',
  shortTop: 'Por debajo del {top}. Sube hasta arriba del todo.',
  pastTop: 'Por encima del {top}. Da la vuelta antes.',
  jump: 'Un salto cerca de {note}. Pasa por ahí despacio.',
  break:
    'El sonido se ha cortado cerca de {note}. Que no pare el aire al pasar por ahí.',
  breath: 'Respira. La siguiente ola empieza en {note}.',
  tipCheeks:
    'En esa no he oído nada. Labios sueltos y, si no vibran, apoya un dedo en cada mejilla sin apretar.',

  // ── At the result: about the whole run ──
  resultClean: 'Tres olas, sin cortes.',
  resultFlip:
    'La voz salta siempre cerca de {note}. Pasa más despacio por ese punto.',
  resultBreaks:
    'El sonido se corta cerca de {note}. Respira más hondo y que no pare el aire.',
  tipOo: 'Si los labios no vibran, también vale «uuu». Yo sigo el tono.',
  resultShort: 'Las cimas se han quedado cortas. Sube cada ola hasta arriba.',
  result: 'En la ola el {pct} del tiempo.',
  newBest: 'Nueva mejor marca: en la ola el {pct} del tiempo.',
  again: 'Las mismas olas. Respira de nuevo.',

  // ── The mic closed by itself ──
  restOff:
    'Un minuto sin sonido, así que el micrófono está desactivado. Tócalo para empezar otra vez.',
  leftStopped:
    'Esa ronda se ha parado al salir de la app. Toca el micrófono para empezar otra vez.',
} satisfies Translation<LipRollMercMessages>)

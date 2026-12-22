// ============================================================
// Merc's lines in Ng slides, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// The English example, the end of "sing", is `la n de «tengo»`. A note's
// name is masculine (`el {note}`), a slide feminine (`la sirena`).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { NgSlidesMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:ng-slides-merc.es', {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  introSing:
    'Canta ng, como la n de «tengo». Desliza la voz hacia arriba y vuelve.',
  introFollow: 'Canta ng y sigue el arco arriba y abajo.',
  routineSlide: 'Canta ng y desliza la voz sobre el arco.',
  anyBuild:
    'Primero canta cualquier nota cómoda con ng. Haré las sirenas a partir de ella.',
  foundStart: 'La tengo. La primera sirena empieza en {note}.',

  // ── Before the first slide: the first note plays, then the arch rolls in ──
  listenReach: 'Este es el {note}. Cántalo cuando el arco llegue a mí.',
  listenStart: 'Ese es el {note}. Empieza a cantar cuando el arco llegue a mí.',

  // ── Between slides: about the slide just sung ──
  onKeep: 'En la línea. Sigue deslizando la voz.',
  behind: 'Un poco por detrás. Empieza antes la sirena.',
  ahead: 'Por delante de la línea. Haz la sirena más despacio.',
  topFlat: 'Por debajo del {top}. Sube un poco más.',
  topSharp: 'Por encima del {top}. Da la vuelta antes.',
  jump: 'Ha saltado cerca de {note}. Desliza la voz despacio por ahí.',
  break: 'El sonido se ha cortado. Mantenlo hasta el final de la sirena.',
  breath: 'Respira. La siguiente sirena empieza en {note}.',
  silent: 'En esa no te he oído. La siguiente empieza en {note}.',
  cleanSmooth: 'Una sirena fluida.',
  cleanJumps: 'Ningún salto en esa.',

  // ── At the result: about the whole run ──
  resultClean: 'Cinco sirenas, sin saltos.',
  resultFlip:
    'La voz salta siempre cerca de {note}. Pasa más despacio por ese punto.',
  resultTops:
    'Las cimas se han quedado por debajo. Llega del todo a la nota más aguda.',
  resultLate:
    'La voz ha ido por detrás de la línea. Empieza cada sirena un poco antes.',
  result: 'En la línea el {pct} del tiempo.',
  newBest: 'Nueva mejor marca: en la línea el {pct} del tiempo.',
  again: 'Las mismas sirenas. Respira de nuevo.',

  // ── The mic closed by itself ──
  restOff:
    'Un minuto sin sonido, así que el micrófono está desactivado. Tócalo para empezar otra vez.',
  leftStopped:
    'Esa ronda se ha parado al salir de la app. Toca el micrófono para empezar otra vez.',
} satisfies Translation<NgSlidesMercMessages>)

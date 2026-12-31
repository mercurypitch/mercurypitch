// ============================================================
// Merc's lines in Leap, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A song's title stands in « », as Spanish writes one inside a sentence. A
// note's name is masculine (`del {from} sube al {note}`).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { LeapMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:leap-merc.es', {
  // ── As the room opens (said aloud) ──
  introLedges:
    'Yo canto una nota y nombro un salto. Canta mi nota y luego salta a la otra cornisa.',
  introLantern:
    'Cada nota es una cornisa. Canta la mía y luego salta: el farol se enciende cuando llegas.',
  introMatch: 'Canto las dos notas de cada salto. Luego las repites tú.',

  // ── As he calls a leap (shown only) ──
  callSong: '{leap}: el salto con el que empieza «{song}». Aquí va mi nota.',
  callMatch: '{leap}, como empieza «{song}». Las dos notas y luego tú.',
  callPlain: '{leap}. Aquí va mi nota.',

  // ── After a leap landed (shown only) ──
  landedOn: 'Has llegado al {note}.',
  landedLeap: 'Esa era la {size}. Siguiente salto.',
  songOpens: 'Esa es la {size} con la que empieza «{song}».',
  songLanded: 'Logrado. «{song}» empieza con ese salto.',

  // ── After a missed leap (shown only): he sings his note, then the
  // target, up or down from it ──
  missedListen: select({
    up: 'Casi. Escucha: del {from} sube al {note}.',
    down: 'Casi. Escucha: del {from} baja al {note}.',
  }),
  shortOf: select({
    up: 'No ha llegado a la nota. Escucha: del {from} sube al {note}.',
    down: 'No ha llegado a la nota. Escucha: del {from} baja al {note}.',
  }),
  overPast: select({
    up: 'Se ha pasado de la nota. Escucha: del {from} sube al {note}.',
    down: 'Se ha pasado de la nota. Escucha: del {from} baja al {note}.',
  }),
  silentLeap: select({
    up: 'No te he oído. Canta mi nota y luego salta. Escucha: del {from} sube al {note}.',
    down: 'No te he oído. Canta mi nota y luego salta. Escucha: del {from} baja al {note}.',
  }),

  // ── At the result (said aloud) ──
  allLanded:
    'Todos los saltos, logrados. Cuando te resulte fácil, prueba el siguiente nivel.',
  allLandedLast: 'Todos los saltos, logrados.',
  mostLanded: 'Una buena ronda. Toca un salto para volver a escucharlo.',
  someLanded: 'Escucha en tu cabeza la canción de cada salto antes de saltar.',
  noneLearning:
    'Los saltos llevan unas cuantas rondas. En el nivel Aprendiz, yo canto primero las dos notas y tú las repites.',
  bestNew: 'Nueva mejor marca en este nivel.',
  silentRun:
    'En esa ronda no he oído ninguna voz. Toca el micrófono cuando quieras.',
} satisfies Translation<LeapMercMessages>)

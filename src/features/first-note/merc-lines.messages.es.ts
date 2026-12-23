// ============================================================
// Merc in First note, in Spanish (es-ES): his subtitles
// ============================================================
//
// Merc speaks English; his bubble shows these. Each keeps the English
// order and about its length, so it reads while he speaks, and the note he
// names is the one here (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:first-note-merc.es', {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  introStop:
    'Pondré una canción y pararé la banda donde entra la voz. Canta su primera nota.',
  introEntry:
    'Cuando pare la banda, entra en la primera nota, en cualquier octava. La línea aparece cuando entras.',
  introLine:
    'Cuando pare la banda, canta la primera nota. La línea te muestra dónde está.',

  // ── After an entry (shown only) ──
  onStraight: 'Justo en la nota. Aquí llega la voz, contigo.',
  onEar: 'Has entrado en la nota. Escucha cómo se te une la voz.',
  foundThere: 'Ahí está. Ahora la voz entra contigo.',
  foundStart: 'La has encontrado. Escucha cómo empieza la frase.',
  missedWas: 'Era un {note}. Escúchalo, y luego cómo entra la voz.',
  missedListen: 'Esta vez no: {note}. Escucha cómo entra la voz en esa nota.',
  silentSing: 'No te he oído. Cuando pare la banda, canta. Era un {note}.',
  songFailed:
    'Esa canción no ha sonado. Toca el micrófono para intentarlo otra vez.',

  // ── At the result (said aloud) ──
  allOn: 'Todas las entradas en la nota. Oyes dónde te espera una canción.',
  mostBar:
    'Una buena ronda. El último compás de la banda suele llevar la nota de la voz.',
  someHum: 'Tararea con la banda y entra cuando pare.',
  noneLearning:
    'Entrar en una nota pide práctica. En el nivel Aprendiz, la línea aparece desde el principio.',
  bestNew: 'Nueva mejor marca en este nivel.',
  silentRun:
    'En esa ronda no he oído ninguna voz. Toca el micrófono cuando quieras.',
} satisfies Translation<FirstNoteMercMessages>)

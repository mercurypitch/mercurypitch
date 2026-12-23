// ============================================================
// The Karaoke room's score card, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A `toma` is one go at the song, and its replay a `grabación`: here there is
// sound to hear again. Hear Yourself is the room `Escúchate`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeScoreMessages } from './karaoke-score.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-score.es', {
  // ── The card ──
  title: 'Puntuación de karaoke',
  closeScore: 'Cerrar la puntuación',
  verdict: select({
    S: 'Magnífica',
    A: 'Gran toma',
    B: 'Buena toma',
    C: 'Vas por buen camino',
    D: 'Sigue practicando',
  }),
  noScore: 'Esta vez, sin puntuación',
  noScoreWhy: select({
    song: 'El micrófono ha oído más la canción que tu voz. Con auriculares se arregla.',
    little:
      'El micrófono te ha oído cantar muy poco. Acércate, o canta un poco más.',
  }),
  accuracy: 'precisión del tono',
  notesHit: 'notas logradas',
  inTune: 'muestras afinadas',
  deviation: 'desviación media',
  preparing: 'Preparando la grabación',
  keep: 'Guardar en Escúchate',
  keeping: 'Guardando la toma',
  kept: 'Guardada en Escúchate',
  notNow: 'Ahora no',
  close: 'Cerrar',

  // ── What became of the replay ──
  replayHeading: 'Historial privado de tu voz',
  replayPreparing:
    'Preparando en este dispositivo la grabación privada de tu micrófono.',
  replayReady:
    'El audio del micrófono, sin efectos, está listo. No se guarda nada hasta que lo decidas.',
  replayKeeping: 'Guardando esta toma en Escúchate, en este dispositivo.',
  replayKept:
    'Guardada en Escúchate. El audio de la canción no se ha guardado.',
  replayNotKept:
    'No se ha podido guardar la toma. La grabación temporal sigue disponible.',
  replayNoSpace: 'En este dispositivo no queda espacio para la toma.',
  replayUnsupported: select({
    phone:
      'La puntuación ha funcionado, pero este teléfono no puede preparar una grabación.',
    iPad: 'La puntuación ha funcionado, pero este iPad no puede preparar una grabación.',
    tablet:
      'La puntuación ha funcionado, pero esta tableta no puede preparar una grabación.',
  }),
  replayNotStarted:
    'No se ha podido empezar la grabación del micrófono. La puntuación funciona igual.',
  replayEmpty:
    'Tu puntuación está a salvo, pero no se ha grabado ningún audio. Comprueba el micrófono elegido y vuelve a intentarlo.',
  replayUnreadable: select({
    phone:
      'Tu puntuación está a salvo, pero no se ha podido preparar la grabación en este teléfono.',
    iPad: 'Tu puntuación está a salvo, pero no se ha podido preparar la grabación en este iPad.',
    tablet:
      'Tu puntuación está a salvo, pero no se ha podido preparar la grabación en esta tableta.',
  }),
  takeKept: 'Toma guardada en Escúchate, en este dispositivo.',
} satisfies Translation<KaraokeScoreMessages>)

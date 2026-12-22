// ============================================================
// The Storage screen, in Spanish (es-ES): what the app keeps
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// Imported songs are `Tus canciones` on their row, which has 128 px, and
// `canciones importadas` where the line has room.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { StorageMessages } from './storage.messages'

export const MESSAGES = registerCatalog('i18n:storage.es', {
  // ── The total ──
  kept: select({
    phone: 'Lo que Mercury Pitch guarda en este teléfono',
    iPad: 'Lo que Mercury Pitch guarda en este iPad',
    tablet: 'Lo que Mercury Pitch guarda en esta tableta',
  }),
  barTakes: 'Tomas {size}',
  barTakesUnread: 'Tomas ilegibles',
  barVoiceprints: 'huellas vocales {size}',
  barModels: 'modelos {size}',
  barSongs: 'canciones importadas {size}',
  barSongsUnsized: 'canciones importadas de tamaño desconocido',
  barRooms: 'salas guardadas {size}',
  barRoomsNone: 'ninguna sala guardada',

  // ── Takes ──
  takes: 'Tomas',
  takesUnread: 'No se han podido leer las tomas ahora mismo',
  clearTakesLabel: 'Borrar las tomas',
  clearTakes: plural({
    one: '¿Borrar {n} toma?',
    many: '¿Borrar {n} de tomas?',
    other: '¿Borrar {n} tomas?',
  }),
  clearTakesFailed: 'No se han podido borrar las tomas. Siguen todas aquí.',

  // ── Voiceprints ──
  voiceprints: 'Huellas vocales',
  voiceprintCount: plural({
    one: '{n} huella vocal',
    many: '{n} de huellas vocales',
    other: '{n} huellas vocales',
  }),
  clearVoiceprintsLabel: 'Borrar las huellas vocales',
  clearVoiceprints: plural({
    one: '¿Borrar {n} huella vocal?',
    many: '¿Borrar {n} de huellas vocales?',
    other: '¿Borrar {n} huellas vocales?',
  }),

  // ── Models ──
  models: 'Modelos',
  modelsLine: 'El modelo de tono y su motor, parte de la app',

  // ── Imported songs ──
  importedSongs: 'Tus canciones',
  songsNone: select({
    phone: 'Ninguna en este teléfono',
    iPad: 'Ninguna en este iPad',
    tablet: 'Ninguna en esta tableta',
  }),
  songsLine: plural({
    one: '{n} canción. El original sigue en Archivos.',
    many: '{n} de canciones. Los originales siguen en Archivos.',
    other: '{n} canciones. Los originales siguen en Archivos.',
  }),
  removeSongsLabel: 'Eliminar las canciones importadas',
  removeSongs: plural({
    one: '¿Eliminar {n} canción importada?',
    many: '¿Eliminar {n} de canciones importadas?',
    other: '¿Eliminar {n} canciones importadas?',
  }),
  removeSongsText: select({
    phone:
      'Su voz y su música se eliminan de este teléfono. Los originales siguen en Archivos, y las canciones de ejemplo se quedan.',
    iPad: 'Su voz y su música se eliminan de este iPad. Los originales siguen en Archivos, y las canciones de ejemplo se quedan.',
    tablet:
      'Su voz y su música se eliminan de esta tableta. Los originales siguen en Archivos, y las canciones de ejemplo se quedan.',
  }),
  songsStuckPhone: plural({
    one: 'No se ha podido eliminar {n} canción. Sigue en este teléfono.',
    many: 'No se han podido eliminar {n} de canciones. Siguen en este teléfono.',
    other: 'No se han podido eliminar {n} canciones. Siguen en este teléfono.',
  }),
  songsStuckIPad: plural({
    one: 'No se ha podido eliminar {n} canción. Sigue en este iPad.',
    many: 'No se han podido eliminar {n} de canciones. Siguen en este iPad.',
    other: 'No se han podido eliminar {n} canciones. Siguen en este iPad.',
  }),
  songsStuckTablet: plural({
    one: 'No se ha podido eliminar {n} canción. Sigue en esta tableta.',
    many: 'No se han podido eliminar {n} de canciones. Siguen en esta tableta.',
    other: 'No se han podido eliminar {n} canciones. Siguen en esta tableta.',
  }),
  examplesNote:
    'Las canciones de ejemplo no se cuentan aquí: son parte de la app, como las fotografías de sus salas.',

  // ── Cached rooms ──
  cachedRooms: 'Salas guardadas',
  cachedRoomsLine: 'Ninguna todavía: todas las salas vienen con la app',
  clearCachedRoomsLabel: 'Borrar las salas guardadas',

  // ── The buttons ──
  clear: 'Borrar',
  remove: 'Eliminar',

  // ── Start fresh ──
  startFresh: 'Empezar de cero',
  startFreshLine: select({
    phone: 'Una identidad nueva para este teléfono',
    iPad: 'Una identidad nueva para este iPad',
    tablet: 'Una identidad nueva para esta tableta',
  }),
  startFreshTitle: select({
    phone: '¿Empezar de cero en este teléfono?',
    iPad: '¿Empezar de cero en este iPad?',
    tablet: '¿Empezar de cero en esta tableta?',
  }),
  startFreshText: select({
    phone:
      'Este teléfono recibe una identidad nueva. Desde aquí ya no se podrá ver el historial de la anterior.',
    iPad: 'Este iPad recibe una identidad nueva. Desde aquí ya no se podrá ver el historial de la anterior.',
    tablet:
      'Esta tableta recibe una identidad nueva. Desde aquí ya no se podrá ver el historial de la anterior.',
  }),
  // The question says the rest, and the button has half of a narrow alert.
  startFreshYes: 'Empezar',
} satisfies Translation<StorageMessages>)

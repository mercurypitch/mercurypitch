// ============================================================
// A song's card in the Karaoke studio, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// What is said of a song agrees with `la canción`: `Completada`, `Cancelada`. A
// stem is a `pista`, the voice `la voz`, the music without it `la instrumental`.
// To index a song, so that Mercury Sing can find it, is `analizar`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeSongCardMessages } from './karaoke-song-card.messages'

export const MESSAGES = registerCatalog(
  'i18n:karaoke-song-card.es',
  {
    // ── Where the song is from ──
    example: 'Ejemplo',
    yourSong: 'Tu canción',
    compactCopy: 'Copia compacta',
    compactCopyTip:
      'Recibida de otro dispositivo en calidad estándar. El original, en calidad completa, sigue en el dispositivo donde se separó.',

    // ── How far the app has got with it ──
    waiting: 'Pendiente de envío',
    processing: 'Procesando… {percent}',
    finishing: 'Terminando… {percent}, sigue en marcha',
    saving: 'Guardando las pistas…',
    completed: 'Completada',
    failed: 'No se ha podido procesar',
    cancelled: 'Cancelada antes de terminar',
    interrupted: 'Interrumpida antes de terminar',
    notFinished: 'Sin terminar',
    deleteCard: 'Elimina esta tarjeta.',

    // ── When it came, and its size ──
    created: 'Creada',
    onDevice: 'En este dispositivo',
    stemsSize: 'Pistas {size}',
    originalSize: 'archivo original {size}',
    sizeUnknown: 'algunas partes sin medir',

    // ── Its group ──
    group: 'Grupo',
    noGroup: 'Sin grupo',
    chooseGroup: 'Asignar a un grupo',
    leaveGroup: 'Quitar del grupo',
    newGroup: 'Nombre del grupo nuevo',
    makeGroup: 'Crear y asignar',
    groupNotChanged: 'No se ha podido cambiar el grupo.',
    groupNotMade: 'No se ha podido crear y asignar el grupo.',
    groupNotLeft: 'No se ha podido quitar la canción de su grupo.',

    // ── Its stems ──
    stems: 'Pistas disponibles',
    vocal: 'Voz',
    instrumental: 'Inst.',
    midi: 'MIDI',
    pickStem: select({
      vocal: 'Elegir la voz para la mezcla',
      instrumental: 'Elegir la instrumental para la mezcla',
      'vocal-midi': 'Elegir el MIDI para la mezcla',
    }),
    dropStem: select({
      vocal: 'Quitar la voz de la mezcla',
      instrumental: 'Quitar la instrumental de la mezcla',
      'vocal-midi': 'Quitar el MIDI de la mezcla',
    }),
    mercurySing: 'Mercury Sing',
    indexed: 'Mercury Sing puede encontrar esta canción',
    indexAgain: 'Volver a analizar la canción para Mercury Sing',
    index: 'Analizar la canción para Mercury Sing',
    replaceStem: select({
      vocal: 'Cambiar la pista de voz',
      instrumental: 'Cambiar la pista instrumental',
    }),
    addStem: select({
      vocal: 'Añadir una pista de voz',
      instrumental: 'Añadir una pista instrumental',
    }),
    stemReplaced: select({
      vocal: 'Voz cambiada',
      instrumental: 'Instrumental cambiada',
    }),
    stemAdded: select({
      vocal: 'Voz añadida',
      instrumental: 'Instrumental añadida',
    }),
    stemFailed: select({
      vocal: 'No se ha podido actualizar la voz',
      instrumental: 'No se ha podido actualizar la instrumental',
    }),

    // ── What to do with it ──
    singInRoom: 'Cantar en la sala Karaoke',
    mix: 'Mezclar',
    retry: 'Reintentar',
    processAgain: 'Procesar otra vez',
    showMore: 'Ver más',
    showLess: 'Ver menos',

    // ── Deleting it ──
    deleteSong: 'Eliminar esta canción',
    deleteTitle: '¿Eliminar esta canción?',
    deleteText: select({
      phone:
        'Se elimina de este teléfono, con todo lo que se ha creado a partir de la canción. No se puede deshacer.',
      iPad: 'Se elimina de este iPad, con todo lo que se ha creado a partir de la canción. No se puede deshacer.',
      tablet:
        'Se elimina de esta tableta, con todo lo que se ha creado a partir de la canción. No se puede deshacer.',
    }),
    cancel: 'Cancelar',
    delete: 'Eliminar',
    deleted: 'Se ha eliminado la canción',
    notFullyDeleted:
      'Esta canción no se ha eliminado del todo: puede volver a aparecer al abrir la app de nuevo. Elimínala otra vez.',
  } satisfies Translation<KaraokeSongCardMessages>,
  { sameAsEnglish: ['midi', 'mercurySing'] },
)

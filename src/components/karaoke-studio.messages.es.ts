// ============================================================
// The Karaoke studio: the bar, the options, the songs and their groups, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// A set of songs is a `grupo`. A stem is a `pista`, as in the Karaoke room: the
// singer's own is `la voz`, the music without it `la instrumental`. What the
// singer brought in is `importado`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeStudioMessages } from './karaoke-studio.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-studio.es', {
  // ── The bar at the top ──
  group: 'Grupo',
  allSongs: 'Todas las canciones',
  groupShown: 'Grupo: {group}',

  // ── The options ──
  options: 'Opciones del estudio',
  view: 'Vista',
  show: 'Mostrar',
  viewSing: 'Cantar',
  viewSongs: 'Canciones',
  more: 'Más',
  guide: 'Guía',
  settings: 'Ajustes',

  // ── The songs ──
  yourSongs: 'Tus canciones',
  collapse: 'Plegar',
  expand: 'Desplegar',
  noSongs: 'Aún no hay canciones',
  noSongsInGroup: 'Este grupo aún no tiene canciones',
  noSongsInGroupText:
    'Para añadir una, abre «Ver más» en la tarjeta de la canción y elige este grupo.',
  searchHint: 'Buscar canciones por nombre…',
  found: plural({
    one: '{n} encontrada',
    many: '{n} encontradas',
    other: '{n} encontradas',
  }),
  clearSearch: 'Borrar la búsqueda',
  cannotSing:
    'A esta canción le falta la voz o la música, así que la sala no puede reproducirla.',

  // ── Deleting every song ──
  deleteAllTip: 'Eliminar todas las canciones',
  deleteAllTitle: '¿Eliminar todas las canciones?',
  deleteAllText: select({
    phone:
      'Todo lo que has importado se elimina de este teléfono. Las canciones de ejemplo se quedan en la sala Karaoke. No se puede deshacer.',
    iPad: 'Todo lo que has importado se elimina de este iPad. Las canciones de ejemplo se quedan en la sala Karaoke. No se puede deshacer.',
    tablet:
      'Todo lo que has importado se elimina de esta tableta. Las canciones de ejemplo se quedan en la sala Karaoke. No se puede deshacer.',
  }),
  cancel: 'Cancelar',
  deleteAll: 'Eliminar todas',
  allDeleted: 'Se han eliminado todas las canciones',

  // ── The groups ──
  all: 'Todas',
  newGroup: 'Crear un grupo',
  // "Nombre del grupo" is wider than the field.
  groupName: 'Nombre',
  saveGroup: 'Guardar',
  rename: 'Cambiar nombre',
  deleteGroupAndSongs: 'Eliminar el grupo y sus canciones',

  // ── Deleting a group ──
  deleteGroup: 'Eliminar grupo',
  deleteGroupTitle: '¿Eliminar «{group}»?',
  emptyGroupGoes: 'El grupo está vacío y se eliminará.',
  groupSongsGo: plural({
    one: 'Se eliminará para siempre {n} canción, con sus pistas guardadas.',
    many: 'Se eliminarán para siempre {n} de canciones, con sus pistas guardadas.',
    other:
      'Se eliminarán para siempre {n} canciones, con sus pistas guardadas.',
  }),
  cannotUndo: 'No se puede deshacer.',
  deletingGroup: 'Eliminando…',
  groupNotDeleted:
    'No se ha podido eliminar el grupo. Tus canciones siguen ahí.',

  // ── The songs on the other devices ──
  elsewhere: plural({
    one: '{n} canción en tus otros dispositivos',
    many: '{n} de canciones en tus otros dispositivos',
    other: '{n} canciones en tus otros dispositivos',
  }),
  elsewhereText: select({
    phone:
      'Su audio no está en este teléfono: solo suena en el dispositivo donde se separó.',
    iPad: 'Su audio no está en este iPad: solo suena en el dispositivo donde se separó.',
    tablet:
      'Su audio no está en esta tableta: solo suena en el dispositivo donde se separó.',
  }),
  hasLyrics: 'letra',
  // Beside a size, on one line: the word for "synced" has no room there.
  standardCopy: 'copia de calidad estándar',
  highCopy: 'copia de alta calidad',
} satisfies Translation<KaraokeStudioMessages>)

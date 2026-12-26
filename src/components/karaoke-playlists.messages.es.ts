// ============================================================
// The Karaoke playlists and their editor, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// A playlist is a `lista`, a set of songs in the library a `grupo`. Whoever sings
// an entry is its `cantante`, one word for every singer.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { KaraokePlaylistsMessages } from './karaoke-playlists.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-playlists.es', {
  // ── The list ──
  title: 'Listas de karaoke',
  add: 'Nueva',
  addTip: 'Crear otra lista',
  none: 'Aún no hay listas',
  noneText:
    'Crea una lista para poner en orden las canciones de una sesión de karaoke.',
  create: 'Crear lista',
  newName: 'Nueva lista',

  // ── One playlist's card ──
  songs: plural({
    one: '{n} canción',
    many: '{n} de canciones',
    other: '{n} canciones',
  }),
  startTip: 'Cantar la primera canción de esta lista en la sala Karaoke',
  edit: 'Editar canciones y grupos',
  rename: 'Cambiar nombre',
  delete: 'Eliminar lista',
  save: 'Guardar',
  cancel: 'Cancelar',

  // ── Deleting one ──
  deleteTitle: '¿Eliminar la lista?',
  deleteText:
    '¿Eliminar {playlist}? Solo se elimina la lista. Tus canciones y grabaciones siguen en la biblioteca.',

  // ── The editor: what is in the playlist ──
  autoSave: 'Los cambios se guardan solos',
  inPlaylist: 'En la lista ({n})',
  detailed: 'Detallada',
  detailedTip: 'Mostrar los controles para reordenar',
  compact: 'Compacta',
  compactTip: 'Lista compacta (sin los controles para reordenar)',
  empty: 'Añade abajo grupos o canciones para montar la lista.',
  songTag: 'CANCIÓN',
  groupTag: 'GRUPO',
  unknownSong: 'Canción desconocida',
  unknownGroup: 'Grupo desconocido',
  moveUp: 'Subir',
  moveDown: 'Bajar',
  remove: 'Quitar',
  groupSinger: '¿Quién las canta todas?',
  singer: '¿Quién canta?',
  pickGroup:
    'Elige este grupo y después toca las canciones de abajo que quieras añadir',
  groupPicked:
    'Elegido. Las canciones de abajo que toques se añaden aquí. Toca el grupo otra vez para soltarlo.',

  // ── The editor: what can be added ──
  addTitle: 'Añadir canciones y grupos',
  dropdowns: 'Desplegables',
  dropdownsTip: 'Cambiar a listas desplegables',
  pills: 'Botones',
  pillsTip: 'Cambiar a botones',
  groupsHeading: 'Grupos',
  songsHeading: 'Canciones',
  pickHint: 'Toca un grupo de arriba para añadirle canciones',
  addingInto: 'Se añaden a: {group}',
  noSongs: 'Aún no hay canciones disponibles.',
  addGroup: '+ Añadir un grupo…',
  addSong: '+ Añadir una canción…',
  groupNotUpdated: 'No se ha podido actualizar el grupo.',

  // ── Starting it ──
  start: 'Cantar la primera canción en Karaoke',
  songGone: 'Karaoke: canción no disponible, se pasa a la siguiente…',
} satisfies Translation<KaraokePlaylistsMessages>)

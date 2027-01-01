// ============================================================
// The plus on the karaoke stage, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { TonightMessages } from './tonight.messages'

export const MESSAGES = registerCatalog('i18n:tonight.es', {
  add: 'Añadir una canción',
  close: 'Cerrar',
  sheet: 'Añadir una canción y dirigir la noche',
  addTab: 'Añadir canción',
  nextTab: 'Siguientes',
  find: 'Buscar una canción',
  noMatch: 'Ninguna canción con ese\u00a0nombre',
  gone: 'Esa canción ya no está\u00a0aquí',
  noSongs: 'Aún no hay canciones aquí. Vuelve atrás para añadir\u00a0una.',
  playlists: 'Tus listas',
  inList: 'En la lista',
  onStage: 'En el escenario',
  empty: 'Después de esta, nada\u00a0todavía',
  next: 'Siguiente canción',
  back: 'Atrás',
  who: '¿Quién canta?',
  name: 'Nombre',
  addToList: 'Añadir a la lista',
  singNow: 'Cantarla ya',
  moveUp: 'Subir',
  takeOff: 'Quitar de la lista',
  lastSong: 'Esa era la última\u00a0canción',
  endList: 'Terminar la lista',
  leaveTitle: '¿Terminar la lista?',
  stillWaiting: plural({
    one: 'Todavía espera {n} canción.',
    many: 'Todavía esperan {n} de canciones.',
    other: 'Todavía esperan {n} canciones.',
  }),
  stay: 'Seguir cantando',
} satisfies Translation<TonightMessages>)

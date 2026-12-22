// ============================================================
// Mercury Sing in the Karaoke room: finding a song by singing, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// To find a song is `encontrar`, as in Settings. A song is feminine, so what is
// said of one is too: `Demasiado larga`, `¿Es esta?`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeFindMessages } from './karaoke-find.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-find.es', {
  // ── What the sheet is doing, under its title ──
  starting: 'Preparando el micrófono.',
  listening:
    'Canta un trozo de cualquier canción de la lista, la parte que quieras.',
  quiet: 'Has dejado de cantar, así que ya no se escucha.',
  // The button asks the app to listen: "Volver a escuchar" would be the singer's
  // own listening.
  listenAgain: 'Volver a cantar',
  micDenied: 'Merc necesita el micrófono para oírte.',
  noSongs: 'Aún no hay canciones que encontrar.',
  joining: 'Se une a tu voz.',

  // ── The songs it listens for ──
  listeningFor: 'Busca entre estas',
  fromTheTop: 'Toca una canción y suena desde el principio.',

  // ── A song in that list it cannot find yet: a line under its title ──
  readying: 'Preparándola para encontrarla, {percent}',
  willReady: 'Preparándola para encontrarla',
  readyAfterSinging: 'Se prepara cuando dejas de cantar',
  readyAfterMic: 'Se prepara cuando el micrófono queda libre',
  readyAfterSong: 'Se prepara cuando pausas la canción',
  looking: 'Buscando sus notas',
  readyNext: 'Lista para la próxima vez que cantes',
  // "Here", which fits an iPad too.
  tooLong: 'Demasiado larga para encontrarla aquí',
  noSinging: 'No tiene voz por la que encontrarla',
  unreadable: 'No se ha podido leer',
  turnNotesOn: 'Activa sus notas una vez para encontrarla cantando',

  // ── The songs that come closest ──
  closest: 'Las más parecidas',
  fromWhereYouAre: 'Toca tu canción y suena desde donde vas.',
  thisOne: '¿Es esta?',

  // ── A notice ──
  songGone: 'Esa canción ya no está en la sala.',
} satisfies Translation<KaraokeFindMessages>)

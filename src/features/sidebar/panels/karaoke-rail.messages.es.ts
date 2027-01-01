// ============================================================
// Karaoke's sections in the side panel, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A setlist and the playlist of the page beside it are one thing, `una lista`.
// How a song stands agrees with `la canción`. A list never has a million
// things in it, so `many` says what `other` says.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeRailMessages } from './karaoke-rail.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-rail.es', {
  // ── The songs ──
  songs: 'Biblioteca de canciones',
  noSongs: 'Aún no hay canciones. Sube una para empezar.',
  noSongsIn: 'Aún no hay nada en «{group}».',
  openTip: 'Abrir «{song}» en el escenario',
  waitingTip: '{song}: {state}, aún no se puede cantar',
  state: select({
    idle: 'en espera',
    uploading: 'subiendo',
    processing: 'procesando',
    finalizing: 'terminando',
    error: 'error',
    cancelled: 'cancelada',
    interrupted: 'interrumpida',
  }),

  // ── The setlists ──
  setlists: 'Listas de karaoke',
  items: plural({
    one: '{n} elemento',
    many: '{n} elementos',
    other: '{n} elementos',
  }),
  startTip: 'Empezar «{setlist}» en el estudio',
  start: 'Empezar la lista «{setlist}»',

  // ── The setlist being sung ──
  setlist: 'Lista de karaoke',
  next: 'Siguiente · {song}',
} satisfies Translation<KaraokeRailMessages>)

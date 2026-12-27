// ============================================================
// Mercury Sing in the Karaoke room, in Italian (it-IT): finding a song by
// singing
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// What the app does has a noun or a subject, and what the singer does is an
// order, so `Canta di nuovo` is the button and `Il file non si è aperto` the
// reason. Every adjective agrees with `la canzone`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeFindMessages } from './karaoke-find.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-find.it', {
  // ── What the sheet is doing, under its title ──
  starting: 'Il microfono si\u00a0prepara.',
  listening:
    'Canta un passaggio di una canzone dell’elenco, quello che\u00a0vuoi.',
  quiet: 'Merc non ascolta più: hai smesso di\u00a0cantare.',
  // The button asks the app to listen: `Riascolta` would be the singer's own
  // listening.
  listenAgain: 'Canta di nuovo',
  micDenied: 'A Merc serve il microfono per\u00a0sentirti.',
  noSongs: 'Non ci sono ancora canzoni da\u00a0trovare.',
  joining: 'La canzone ti raggiunge.',

  // ── The songs it listens for ──
  listeningFor: 'Merc cerca tra queste canzoni',
  fromTheTop: 'Tocca una canzone per avviarla dall’inizio.',

  // ── A song in that list it cannot find yet: a line under its title ──
  readying: 'Preparazione per Mercury\u00a0Sing: {percent}',
  willReady: 'Preparazione per Mercury\u00a0Sing',
  readyAfterSinging: 'Si prepara quando smetti di\u00a0cantare',
  readyAfterMic: 'Si prepara quando il microfono è\u00a0libero',
  // Another song than the row's: the one on the stage.
  readyAfterSong: 'Si prepara quando metti in pausa la canzone in\u00a0corso',
  looking: 'Ricerca delle sue note',
  readyNext: 'Pronta: canta di nuovo per\u00a0trovarla',
  tooLong: 'Troppo lunga per trovarla\u00a0cantando',
  noSinging: 'Nessuna voce trovata in questa\u00a0canzone',
  unreadable: 'Il file non si è\u00a0aperto',
  turnNotesOn: 'Attiva una volta le sue note per trovarla\u00a0cantando',

  // ── The songs that come closest ──
  closest: 'Le più simili',
  fromWhereYouAre: 'Tocca la tua canzone: parte dal punto in cui\u00a0sei.',
  // `Riproduci` is the player's word, for the song that is open.
  play: 'Avvia',
  thisOne: 'È questa?',

  // ── A notice ──
  songGone: 'Quella canzone non è più nella\u00a0stanza.',
} satisfies Translation<KaraokeFindMessages>)

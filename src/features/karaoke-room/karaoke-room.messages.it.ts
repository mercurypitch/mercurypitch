// ============================================================
// The Karaoke room's sheets and its notices, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeRoomMessages } from './karaoke-room.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-room.it', {
  // ── The options: the sheet behind the gear ──
  options: 'Opzioni del karaoke',
  lyrics: 'Testo',
  // On a phone of 320 px it breaks at a soft hyphen.
  textSize: 'Dimen\u00adsio\u00adni testo',
  showNotes: 'Mostra le note sopra il\u00a0testo',
  hasNotes: 'Le note di questa canzone sono\u00a0pronte',
  readsNotes:
    'Se attivi questa opzione, l’app analizza il canto per trovare le\u00a0note',
  playing: 'Riproduzione',
  playNext: 'Prossima canzone in\u00a0automatico',
  keyHint:
    'Adatta la canzone alla tua voce. Tocca il numero per tornare alla tonalità\u00a0originale.',
  musicLevelHint:
    'Mentre canti, si regola con il pulsante accanto al\u00a0microfono',
  resetMusic: 'Reimposta il volume della musica al\u00a0100%',
  reset: 'Reimposta',
  besideGear: 'Accanto all’ingranaggio',
  besideGearHint: 'Un’opzione, con un solo\u00a0tocco',
  pinned: select({
    none: 'Niente',
    'lyrics-size': 'Dimensioni testo',
    notes: 'Note sopra il testo',
    'play-next': 'Prossima canzone',
  }),
  textSizeShown: 'Dimensioni testo: {size}',
  songsLeft: '{label}: {value}',
  manageSongs: 'Gestisci le canzoni',
  manageSongsHint: 'Lo studio: gruppi di canzoni, playlist e\u00a0testi',
  allSettings: 'Tutte le impostazioni',
  openAllSettings: 'Apri tutte le impostazioni',
  open: 'Apri',

  // ── The songs: the sheet the song's title opens ──
  findBySinging: 'Trova cantando',
  findBySingingHint: 'Canta un passaggio, e la canzone parte da\u00a0lì',
  examples: 'Esempi',
  examplesNote: select({
    phone:
      'Fanno parte dell’app e funzionano anche con il telefono\u00a0offline.',
    iPad: 'Fanno parte dell’app e funzionano anche con l’iPad\u00a0offline.',
    tablet:
      'Fanno parte dell’app e funzionano anche con il tablet\u00a0offline.',
  }),
  moreFor: 'Altre opzioni per “{title}”',
  removeFrom: select({
    phone: 'Elimina da questo telefono',
    iPad: 'Elimina da questo iPad',
    tablet: 'Elimina da questo tablet',
  }),
  untitledSong: 'Senza titolo',

  // ── The room's pictures: the sheet the room's name opens ──
  pickerSheet: 'Scegli la tua stanza per il karaoke',
  yourRoom: 'La tua stanza',
  pickerCaption: select({
    phone:
      'La stanza è la fotografia dietro le tue canzoni. La tua scelta resta su questo\u00a0telefono.',
    iPad: 'La stanza è la fotografia dietro le tue canzoni. La tua scelta resta su questo\u00a0iPad.',
    tablet:
      'La stanza è la fotografia dietro le tue canzoni. La tua scelta resta su questo\u00a0tablet.',
  }),
  picked: 'Stanza scelta: {room}.',

  // ── A song that cannot come on the stage ──
  gone: select({
    phone: '“{title}” non è più su questo\u00a0telefono.',
    iPad: '“{title}” non è più su questo\u00a0iPad.',
    tablet: '“{title}” non è più su questo\u00a0tablet.',
  }),
  remove: 'Rimuovi',
  unreadable: select({
    phone:
      'La canzone “{title}” non si è aperta su questo telefono. Riprova tra un\u00a0momento.',
    iPad: 'La canzone “{title}” non si è aperta su questo iPad. Riprova tra un\u00a0momento.',
    tablet:
      'La canzone “{title}” non si è aperta su questo tablet. Riprova tra un\u00a0momento.',
  }),

  // ── A song that stopped by itself ──
  stopped: 'L’audio si è fermato.',
  stoppedOnAirPlay: 'L’audio è passato su AirPlay e si è\u00a0fermato.',
  stoppedOn: 'L’audio è passato su AirPlay ({receiver}) e si è\u00a0fermato.',
  hearItHere: select({
    phone:
      'Per sentire la canzone qui, scegli questo telefono in AirPlay, nel Centro di\u00a0Controllo.',
    iPad: 'Per sentire la canzone qui, scegli questo iPad in AirPlay, nel Centro di\u00a0Controllo.',
    tablet:
      'Per sentire la canzone qui, scegli questo tablet in AirPlay, nel Centro di\u00a0Controllo.',
  }),
  playAgain: 'Riproduci di nuovo',

  // ── A song that plays over AirPlay ──
  playingOnAirPlay: 'La canzone è in riproduzione su\u00a0AirPlay.',
  playingOn: 'La canzone è in riproduzione su AirPlay: {receiver}.',
  lyricsStay: select({
    phone: 'Il testo resta su questo\u00a0telefono.',
    iPad: 'Il testo resta su questo\u00a0iPad.',
    tablet: 'Il testo resta su questo\u00a0tablet.',
  }),
  mirroring:
    'Con “Duplica schermo” il palco va sulla TV: apri il Centro di Controllo, tocca “Duplica schermo”, poi scegli la tua\u00a0TV.',

  // ── The lock screen ──
  unknownArtist: 'Artista sconosciuto',
} satisfies Translation<KaraokeRoomMessages>)

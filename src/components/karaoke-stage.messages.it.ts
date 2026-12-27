// ============================================================
// The Karaoke room's stage, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// What the app reads or times is `il canto`, where the song's singer comes
// in; what one switches off or keeps as a guide is `la voce originale`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeStageMessages } from './karaoke-stage.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-stage.it', {
  // ── The song on its way ──
  curtain: 'Si alza il sipario…',
  almostReady: 'Ci siamo quasi…',
  reaching: 'Apertura della libreria delle\u00a0canzoni',
  downloading: 'Download in corso',
  downloaded: '{loaded} su\u00a0{total}',
  decoding: 'Decodifica dell’audio',
  loadingSong: 'Caricamento della canzone',

  // ── A song that cannot play ──
  tryAgain: 'Riprova',
  chooseSong: 'Un’altra canzone',
  stemsLost:
    'Le tracce non si sono caricate. Forse l’audio non è più su questo\u00a0dispositivo.',
  loadFailed: 'Le tracce non si sono\u00a0caricate',
  loadFailedWhy: 'Le tracce non si sono caricate: {reason}',
  tooBig: select({
    phone:
      'Questa canzone è troppo grande per essere caricata tutta insieme su questo\u00a0telefono.',
    iPad: 'Questa canzone è troppo grande per essere caricata tutta insieme su questo\u00a0iPad.',
    tablet:
      'Questa canzone è troppo grande per essere caricata tutta insieme su questo\u00a0tablet.',
  }),
  updateSystem:
    'Da {system}\u00a026 in poi si carica durante la riproduzione: aggiorna {system} in “Impostazioni”, “Generali”, “Aggiornamento software”. Oppure scegli un’altra\u00a0canzone.',
  updateWebView:
    'Con una versione più recente di Android System WebView si carica durante la riproduzione: scarica l’aggiornamento da Google\u00a0Play. Oppure scegli un’altra\u00a0canzone.',
  chooseOther: 'Scegli un’altra\u00a0canzone.',

  // ── The song's line, at the top ──
  untitled: 'La tua canzone',
  openSongs: '{title}. Apri l’elenco delle canzoni',

  // ── The lyrics ──
  findingLyrics: 'Ricerca del testo…',
  noLyrics: 'Ancora nessun testo sincronizzato',
  noLyricsHint: 'Cercalo su LRCLIB o aggiungi il\u00a0tuo.',
  orAdd: 'o aggiungi il tuo',
  linesTimed: 'Testo sincronizzato con il\u00a0canto',

  // ── The ribbon ──
  ribbon:
    'La tua intonazione in tempo reale: il verde indica che sei sulla\u00a0nota',
  findingNotes: 'Analisi del canto per trovare le note:\u00a0{percent}',
  tooLong: select({
    phone:
      'Questa canzone è troppo lunga per trovarne le note su questo telefono. La musica e il testo funzionano lo\u00a0stesso.',
    iPad: 'Questa canzone è troppo lunga per trovarne le note su questo iPad. La musica e il testo funzionano lo\u00a0stesso.',
    tablet:
      'Questa canzone è troppo lunga per trovarne le note su questo tablet. La musica e il testo funzionano lo\u00a0stesso.',
  }),

  // ── The controls ──
  vocals:
    'Accendi o spegni la voce originale come guida (trascina per regolarne il\u00a0volume)',
  vocalsBack: 'Riaccendi la voce originale',
  vocalsOut: 'Spegni la voce originale e canta\u00a0tu',
  mic: 'Accendi o spegni il microfono',
  micOn:
    'Microfono acceso: il nastro segue la tua intonazione. Tocca per spegnere il\u00a0microfono.',
  micOff: 'Canta con il microfono e guarda la tua linea seguire le\u00a0note',
  musicLevel: 'Volume della musica',
  musicPercent: plural({
    one: '{n}\u00a0per\u00a0cento',
    many: '{n}\u00a0per\u00a0cento',
    other: '{n}\u00a0per\u00a0cento',
  }),
  musicTip: select({
    phone:
      'Volume della musica: trascina per rialzare la base se il tuo telefono l’ha\u00a0abbassata',
    iPad: 'Volume della musica: trascina per rialzare la base se il tuo iPad l’ha\u00a0abbassata',
    tablet:
      'Volume della musica: trascina per rialzare la base se il tuo tablet l’ha\u00a0abbassata',
  }),
  toStart: 'Torna all’inizio della canzone',
  toStartTip:
    'Torna all’inizio (tocca di nuovo per la canzone\u00a0precedente)',
  play: 'Riproduci',
  pause: 'Pausa',
  nextSong: 'Prossima canzone',

  // ── Notices ──
  micQuietens: select({
    phone:
      'Quando il microfono è acceso, la riduzione del rumore del tuo telefono abbassa la base. Per rialzarla usa il pulsante della musica, accanto al\u00a0microfono.',
    iPad: 'Quando il microfono è acceso, la riduzione del rumore del tuo iPad abbassa la base. Per rialzarla usa il pulsante della musica, accanto al\u00a0microfono.',
    tablet:
      'Quando il microfono è acceso, la riduzione del rumore del tuo tablet abbassa la base. Per rialzarla usa il pulsante della musica, accanto al\u00a0microfono.',
  }),
  micUnavailable: 'Microfono non disponibile',
  micLost: 'Il microfono è stato scollegato.',
  // The button shows a sign and no word, so the line quotes none.
  musicStopped:
    'La musica si è fermata. Per continuare, tocca il pulsante di\u00a0riproduzione.',
  keyUnavailable:
    'Al momento la tonalità non si può cambiare, quindi la canzone resta nella sua tonalità\u00a0originale.',
} satisfies Translation<KaraokeStageMessages>)

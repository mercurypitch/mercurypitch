// ============================================================
// A song of the singer's own, in Italian (it-IT): Cloud's, in the Karaoke
// room, its studio and the studio's guide
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The buttons named in the guide are quoted as they stand on the screen.
// What the guide says of the vocals, the band and the score, it says in the
// words of the build without Cloud (karaoke-guide.messages.it.ts).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeRoomCloudMessages } from './karaoke-room.cloud.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-room-cloud.it', {
  // ── The room ──
  // It counts the songs that are still being sent as well, and stands beside
  // the song's title, which needs the room.
  separating: plural({
    one: '{n}\u00a0in arrivo',
    many: '{n}\u00a0in arrivo',
    other: '{n}\u00a0in arrivo',
  }),
  importsAppear: 'Le canzoni che importi compaiono\u00a0qui.',

  // ── A song that is no longer on the device ──
  onServer:
    'Il nostro server ha ancora la canzone. Se la scarichi di nuovo, non userai nessuna\u00a0canzone.',
  downloadAgain: 'Scarica di nuovo',
  importAgain:
    'Rimuovi la canzone, poi importala di nuovo da “File”. Se la separi di nuovo, userai 1\u00a0canzone.',

  // ── The studio's Sing view ──
  importInstead: 'Oppure importa una canzone',

  // ── The guide's first step: what the Karaoke tab does ──
  turnsSong:
    'La stanza trasforma {song} in una canzone karaoke: la voce originale e la base vengono separate in due tracce. Puoi quindi spegnere la voce originale e tenere la band, mentre l’app confronta la tua intonazione con la vera melodia e ti dà un\u00a0punteggio.',
  songFile: 'un tuo file audio',
  // In a card 79 px wide: only the short last word is tied.
  bringYourOwn: 'I tuoi file MP3, M4A, WAV o\u00a0FLAC',
  nothingStreamed:
    'L’app non riproduce musica da internet e non la scarica per\u00a0te.',
  youSupply:
    'Il file lo metti tu, e il nostro server separa la voce dalla\u00a0base.',

  // ── Its second step: how a song is added ──
  addSong: 'Aggiungi una canzone',
  importSong: 'Importa una canzone',
  tapImport: 'Tocca “Importa una\u00a0canzone”',
  tapImportText:
    'Il pulsante è sopra le canzoni, qui e nell’elenco “Canzoni” della stanza\u00a0Karaoke.',
  pickFromFiles: 'Scegli le canzoni da\u00a0“File”',
  pickFromFilesText:
    'MP3, M4A, WAV o FLAC, fino a 12\u00a0minuti ognuna. Prima vedi quante canzoni userai, e non viene inviato niente finché non tocchi\u00a0“Separa”.',
  tapSeparate: 'Tocca “Separa”',
  tapSeparateText:
    'Il nostro server separa ogni canzone in voce e base. Nella stanza Karaoke, l’elenco “Le tue canzoni” mostra a che punto è\u00a0ognuna.',

  // ── Its last step: finding a song by singing it ──
  findsYourSong:
    '{name} trova una delle tue canzoni quando la canti o la canticchi. Nello studio si chiama {sing} ed è tra le opzioni dell’ingranaggio, sotto “Vista”. Conosce ogni canzone che separi nello studio, a meno che tu non disattivi “Prepara le canzoni in anticipo” nelle impostazioni. E finché Mercury Sing è aperto nella stanza Karaoke, l’app impara a riconoscere anche le canzoni con le note già\u00a0pronte.',
} satisfies Translation<KaraokeRoomCloudMessages>)

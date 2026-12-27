// ============================================================
// The Karaoke studio's guide, in Italian (it-IT): what it does, step by step
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// What names a button, a heading or a list stands in “ ” and is that button's
// own word. The two first lines of a step say the same thing with Cloud and
// without (karaoke-room.cloud.messages.it.ts), so they share their words.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeGuideMessages } from './karaoke-guide.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-guide.it', {
  // ── The way through ──
  previousStep: 'Passaggio precedente',
  nextStep: 'Passaggio successivo',
  goToStep: 'Vai al passaggio {n}',
  next: 'Avanti',
  close: 'Chiudi',

  // ── The first step ──
  whatItDoes: 'A cosa serve la stanza Karaoke',
  playsExamples:
    'Nella stanza Karaoke canti {examples}: ognuna ha la voce originale e la base su due tracce separate. Puoi quindi spegnere la voce originale e tenere la band, mentre l’app confronta la tua intonazione con la vera melodia e ti dà un\u00a0punteggio.',
  theExamples: 'le canzoni di esempio',
  // These three stand in cards 79 px wide: no word is tied to the next.
  exampleSongs: 'Canzoni di esempio incluse nell’app',
  splitApart: 'Voce originale e base separate',
  lyricsAndScore: 'Testo, linea della tua voce e punteggio',
  nothingStreamed: 'Niente streaming, nessun download.',
  playOffline: 'Le canzoni di esempio funzionano anche senza\u00a0connessione.',

  // ── The second step, without Cloud ──
  examplesStep: 'Le canzoni di esempio',
  inTheRoom: 'Nella stanza Karaoke',
  tapTitle: 'Tocca il titolo della\u00a0canzone',
  tapTitleText:
    'Si apre l’elenco “Canzoni”. Le canzoni di esempio sono sotto\u00a0“Esempi”.',
  pickExample: 'Scegli un esempio',
  pickExampleText: 'La canzone è pronta, con il suo\u00a0testo.',
  inTheStudio: 'Oppure scegline uno nello\u00a0studio',
  inTheStudioText:
    'La canzone si apre nella stanza Karaoke, dove la\u00a0canti.',

  // ── The third step: singing ──
  singIt: 'Canta la canzone',
  muteVocal: 'Spegni la voce originale',
  muteVocalText:
    'Tocca il microfono da palco, a destra, per spegnere la voce originale e cantare tu. Trascinalo per tenerla bassa, come guida, mentre impari la\u00a0canzone.',
  turnMicOn: 'Accendi il microfono',
  turnMicOnText:
    'Mentre canti, la tua linea si disegna sulla melodia ricavata dalla voce originale. Alla fine, il punteggio si calcola nota per\u00a0nota.',
  addLyrics: 'Aggiungi il testo',
  addLyricsText:
    'Quando esiste un testo sincronizzato, la stanza lo trova. Se una canzone non ce l’ha, puoi cercarlo su LRCLIB o aggiungere il\u00a0tuo.',

  // ── The last step: finding a song by singing it ──
  findsSong:
    '{name} trova una canzone quando la canti o la canticchi. Nello studio si chiama {sing} ed è tra le opzioni dell’ingranaggio, sotto “Vista”. Finché Mercury Sing è aperto nella stanza Karaoke, l’app impara a riconoscere le canzoni con le note già\u00a0pronte.',
  tapMic: 'Tocca il microfono',
  tapMicText: 'Canta o canticchia qualche secondo della\u00a0melodia.',
  pickMatch: 'Scegli la canzone giusta',
  pickMatchText: 'Le canzoni più simili alla tua melodia sono in\u00a0cima.',
  backToRoom: 'Di nuovo nella stanza',
  backToRoomText: 'La canzone parte nella stanza Karaoke: ora canti\u00a0tu.',
  readySetting: 'Per preparare le canzoni in anticipo c’è un’impostazione.',
  readySettingText:
    'In Altro → Impostazioni → Karaoke → Mercury\u00a0Sing scegli se l’app prepara le nuove canzoni, così poi le trovi\u00a0cantando.',
} satisfies Translation<KaraokeGuideMessages>)

// ============================================================
// The rooms' pictures, in Italian (it-IT): choosing the one behind the
// singer
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
// The line under a name is a caption with no verb. Each keeps to its two
// rows on a phone 320 px wide, 149 px each: a third would be cut off.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { RoomPicturesMessages } from './room-pictures.messages'

export const MESSAGES = registerCatalog('i18n:room-pictures.it', {
  choose: select({
    karaoke: 'Scegli il tuo palco per il karaoke',
    ear: 'Scegli la tua stanza per l’Ear\u00a0Lab',
    sing: 'Scegli la tua stanza per il canto',
    piano: 'Scegli la tua stanza per il piano',
    guitar: 'Scegli la tua stanza per la chitarra',
  }),
  available: 'Sfondi disponibili',

  // ── On a card ──
  // It agrees with `lo sfondo`, as `Incluso` does.
  selected: 'Scelto',
  line: select({
    'karaoke-theatre': 'Palco incluso',
    'karaoke-tokyo-cyber': 'Neon lucidi di pioggia, al\u00a0terzo\u00a0piano',
    // The arch that frames a stage, by its name in the theater.
    'karaoke-broadway-theater':
      'Un boccascena dorato e\u00a0la\u00a0sala\u00a0vuota',
    // Never `cronometri`, which count seconds at a race.
    'ear-regulator-room':
      'Orologeria dopo la chiusura, una lampada sul\u00a0banco',
    'ear-glasshouse-bench':
      'Lo stesso banco in una serra vittoriana, al\u00a0mattino',
    'sing-retro-analog-studio':
      'Una regia in noce, il mixer sotto la luce di una\u00a0lampada',
    'sing-rehearsal-attic':
      'Notte, travi di rovere, piano verticale, lampada\u00a0d’ottone',
    'sing-choir-room':
      'Pedane vuote a prove finite, una lampada vicino al\u00a0leggio',
    'piano-afterglow':
      'L’ora blu raccolta intorno a un piano a\u00a0coda da\u00a0concerto',
    'piano-morning-conservatory':
      'La luce calda del giorno, per esercitarsi senza\u00a0fretta',
    'piano-nocturne-studio':
      'Uno studio blu notte per esercitarsi in pace la\u00a0sera',
    'piano-brick-practice-loft':
      'Un ampio loft per le prove, in mattoni dai toni\u00a0caldi',
    'piano-quiet-music-library':
      'Una sala studio tra i libri, nella luce tenue della\u00a0sera',
    'piano-ambient-led-studio':
      'Uno studio buio, con colori che cambiano\u00a0lentamente',
    'velvet-rehearsal': 'Lampade ambrate, tende\u00a0tirate',
    'valve-corner': 'Il bagliore caldo delle valvole, due\u00a0chitarre',
    'blue-hour-roof': 'La città al crepuscolo, all’aria\u00a0aperta',
    'daylight-loft': 'Finestre piene di luce, pavimento\u00a0nudo',
    'guitar-midnight-canyon':
      'Rocce del deserto, un amplificatore, cielo\u00a0notturno',
  }),
  included: 'Incluso',

  // ── After a press on a card ──
  preparingStage: 'Preparazione del tuo\u00a0palco…',
  preparingRoom: 'Preparazione della tua\u00a0stanza…',
  notSelected: 'Non è stato possibile scegliere questo sfondo.\u00a0Riprova.',
} satisfies Translation<RoomPicturesMessages>)

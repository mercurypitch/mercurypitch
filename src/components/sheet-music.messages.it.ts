// ============================================================
// The sheet view, in Italian (it-IT): a song as standard notation
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SheetMusicMessages } from './sheet-music.messages'

export const MESSAGES = registerCatalog('i18n:sheet-music.it', {
  // ── The heading ──
  // A score whose cursor moves with the music. `In diretta` is a broadcast.
  kicker: 'Spartito animato · {key}',
  // As the Sing room's key chip has them (sing-room.messages.it.ts).
  keyName: select({
    major: '{key} maggiore',
    minor: '{key} minore',
    'natural-minor': '{key} minore naturale',
    'harmonic-minor': '{key} minore armonica',
    'melodic-minor': '{key} minore melodica',
    dorian: '{key} dorico',
    phrygian: '{key} frigio',
    lydian: '{key} lidio',
    mixolydian: '{key} misolidio',
    locrian: '{key} locrio',
    pentatonic: '{key} pentatonica',
    'pentatonic-major': '{key} pentatonica maggiore',
    'pentatonic-minor': '{key} pentatonica minore',
    blues: '{key} blues',
    chromatic: '{key} cromatica',
  }),
  ownScale: '{key} {scale}',

  // ── What a click does, small, at the right of the heading ──
  following: 'Lo spartito segue la riproduzione',
  clickToSeek: 'Tocca il pentagramma per andare a quel punto',
  clickToAdd: 'Tocca per aggiungere · clic destro per rimuovere',
  clickToScrub:
    'Tocca una battuta per partire da lì · trascina per andare avanti o indietro',

  // ── The two ways a click works in Compose, side by side ──
  pointerMode: 'Modalità del puntatore sullo spartito',
  edit: 'Modifica',
  editTip: 'Modifica: tocca il pentagramma per aggiungere note',
  scrub: 'Scorri',
  scrubTip:
    'Scorri: tocca il pentagramma o trascina per spostare la riproduzione',

  // ── In the place of the staff: a line, and a smaller one under it ──
  empty: 'Ancora nessuna melodia da mostrare',
  emptyHow:
    'Carica una melodia o aggiungi note nella scheda Composizione per creare lo\u00a0spartito.',
  preparing: 'Preparazione dello spartito',
  preparingFont: 'Lo spartito compare appena il suo font è\u00a0pronto.',
  unavailable: 'Spartito non disponibile',
  fontFailed:
    'Il font dello spartito non si è caricato. Riapri questa vista per\u00a0riprovare.',
  notDrawn: 'Non è stato possibile disegnare lo\u00a0spartito.',
} satisfies Translation<SheetMusicMessages>)

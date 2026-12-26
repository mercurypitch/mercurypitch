// ============================================================
// A station's sheet, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// A drill's name stands in quotation marks inside a sentence, and without them
// behind a colon. What a drill asks is an infinitive on its row.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { StationSheetMessages } from './station-sheet.messages'

export const MESSAGES = registerCatalog('i18n:ear-station-sheet.it', {
  // ── What a station measures, under its name ──
  measures: select({
    resolution:
      'La più piccola differenza che il tuo orecchio sente\u00a0ancora.',
    function: 'Dove sta una nota nella sua tonalità, e dove vuole\u00a0andare.',
    shape: 'La distanza e la direzione tra le\u00a0note.',
    colour:
      'Come suonano gli accordi, da soli e uno dopo l’altro, e che cosa fa un\u00a0mix.',
    time: 'Dove cade un battito, e con quanta\u00a0regolarità.',
    wild: 'Lo stesso ascolto, sulle canzoni che\u00a0canti.',
  }),

  // ── Merc's line ──
  line: select({
    resolution:
      '“Per un pelo” è il righello più fine del banco. Inizia da\u00a0lì.',
    function: '“Casa” ti serve anche nelle canzoni vere. Inizia da\u00a0lì.',
    shape:
      '“Salto” dà un nome alla distanza. “Su o giù” chiede solo la\u00a0direzione.',
    // The drill's name is a plural, and what one hears is one of them.
    colour:
      'In “Accordi” ne senti uno alla volta, in “Cadenza” alcuni di\u00a0seguito. Il mixer usa una delle canzoni di\u00a0esempio.',
    time: '“Griglia” è solo ascolto. In\u00a0“Pulsazione” e “A prima vista” batti\u00a0tu.',
    wild: 'Le canzoni di esempio, analizzate per trovare le note su cui si posa la tua\u00a0voce.',
  }),

  // ── Tap, or sing or play ──
  // Reads on into the two buttons: `Con i tasti`, `Al microfono`.
  answerBy: 'Rispondi',
  takeVoice: select({
    one: 'Anche al microfono: {drills}.',
    more: 'Anche al microfono: {drills}.',
  }),
  stayTapped: select({
    one: 'Solo con i tasti: {drills}.',
    more: 'Solo con i tasti: {drills}.',
  }),

  // ── The rows ──
  instruments: 'Prove',
  task: select({
    hairline: 'Trovare il suono più\u00a0acuto',
    'beat-hunt': 'Trovare i battimenti',
    home: 'Riconoscere il grado',
    gravity: 'Riconoscere una delle dodici note in una\u00a0tonalità',
    'the-pull': 'Trovare la nota più attratta',
    cadence: 'Riconoscere la progressione',
    bassline: 'Ripetere le fondamentali in\u00a0ordine',
    'the-grid': 'Trovare il clic fuori tempo',
    drift: 'Sentire se il tempo resta stabile, accelera o\u00a0rallenta',
    pulse: 'Ripetere il ritmo',
    chart: 'Battere a prima vista una battuta\u00a0scritta',
    subdivide: 'Riconoscere il tempo della\u00a0battuta',
    leap: 'Riconoscere l’intervallo',
    contour: 'Sentire se sale, scende o è\u00a0uguale',
    echo: 'Ripetere la frase',
    span: 'Ricordare quante più note\u00a0puoi',
    stack: 'Riconoscere il tipo di accordo',
    'desk-colour': 'Ascoltare il mix delle tue\u00a0canzoni',
  }),
  sungTask: select({
    echo: 'Ripetere la frase cantando',
    home: 'Cantare il grado',
  }),
  // `{task}` opens with a capital, so it stands in a sentence of its own.
  rowStarts: 'Inizia “{drill}”. {task}. {reading}.',
  rowStartsSung: 'Inizia “{drill}” al microfono. {task}. {reading}.',
  rowSays: select({
    rating: 'Valutazione {reading}',
    ratingSettling: 'Valutazione {reading}, ancora parziale',
    readingSettling: '{reading}, risultato ancora parziale',
  }),

  // ── The Field Book, on Wild's sheet ──
  noSongs: 'Ancora nessuna canzone.',
  openKaraoke: 'Apri la stanza Karaoke',
  yourSongs: 'Le tue canzoni',
} satisfies Translation<StationSheetMessages>)

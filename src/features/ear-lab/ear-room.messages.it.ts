// ============================================================
// The Ear Lab room's settings, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The room, its picture and the slider over it have the Sing room's words
// (src/features/sing-room/sing-room.messages.it.ts).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { EarRoomMessages } from './ear-room.messages'

export const MESSAGES = registerCatalog('i18n:ear-room.it', {
  // ── The panel's head ──
  roomKicker: 'Stanza',
  roomTitle: 'Scegli la stanza',
  close: 'Chiudi',
  roomNote:
    'La stanza è solo da vedere: non cambia mai un suono né un risultato. La tua scelta resta su questo\u00a0dispositivo.',

  // ── How much of the room shows ──
  glassName: 'Presenza dello sfondo',
  glassTitle: 'Quanto si vede dello sfondo',
  glass: select({
    focused: 'Discreto',
    soft: 'Tenue',
    clear: 'Nitido',
    open: 'Pieno',
  }),
  glassValue: '{stop} · presenza dello sfondo: {percent}',

  // ── How loud the drills play ──
  volumeName: 'Volume delle prove',
  volumeTitle: 'Il volume del banco di lavoro, oltre a quello dell’app',

  // ── The pace between trials ──
  pace: 'Tra le domande',
  holdName: 'Pausa dopo la soluzione',
  holdTitle: 'Quanto resta la soluzione prima della domanda successiva',
  // The switch by its name: `Attivo` alone would not say what is on.
  paceNote:
    'Con “Avanti in automatico” la domanda successiva arriva dopo la pausa; senza, ogni prova si ferma sulla soluzione finché non tocchi “Avanti”. È lo stesso interruttore che trovi nella barra di ogni\u00a0prova.',

  // ── The click The Grid plays ──
  gridClick: 'Il clic della prova “Griglia”',
  click: select({ wood: 'Legno', tick: 'Tic', soft: 'Morbido' }),
  clickNote: select({
    wood: 'un blocco di legno dal suono rotondo, adatto agli\u00a0auricolari',
    tick: 'brillante e secco',
    soft: 'grave e delicato',
  }),
  clicksNote:
    'Tutti i suoni del banco di lavoro e i clic di “Griglia” seguono il volume delle prove, oltre a quello dell’app. Quando scegli un clic, lo senti una\u00a0volta.',

  // ── Why there is no percent here ──
  // The one line that explains a rating, so it says what kind of number it is
  // (the glossary, section 4.2): a school gives a `valutazione` too.
  rulersScore:
    'Una prova che si adatta a chi ascolta tiene tutti, sempre, intorno al 75% di risposte giuste: un punteggio non può quindi mai mostrare un progresso. L’Ear Lab ti dà soglie in unità reali (cent, millisecondi), che continuano a scendere, e valutazioni su domande di difficoltà fissa, che continuano a salire. Una valutazione è un numero che si muove con le tue risposte, come l’Elo degli\u00a0scacchi.',
  rulersSeal:
    'La calibrazione misura di nuovo il tuo orecchio, con un protocollo sigillato. I segni sulla colonnina si conquistano, non si stimano; l’allenamento traccia soltanto la linea più tenue che sta\u00a0sopra.',
} satisfies Translation<EarRoomMessages>)

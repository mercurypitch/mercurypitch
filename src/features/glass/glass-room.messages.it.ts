// ============================================================
// Break glass with your voice, the room, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md,
// section 4.8). A rep is a `prova`: one go of eight seconds, and the glass
// breaks or it does not. The recording of it is a `registrazione`, since it has
// its sound, and the whole visit a `sessione`.
//
// The lock, the time a voice stays on the note, is `sulla nota`, and in the
// first readout, in six letters, `centro`: what somebody calls who hits the
// middle of a target. Beside `Scarto`, `basso` would be a small one, so far
// under the note is `sotto`. `Pronto` would give the singer a gender, so the
// button says `Inizia`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { GlassRoomMessages } from './glass-room.messages'

export const MESSAGES = registerCatalog('i18n:glass-room.it', {
  // ── In a corner of every screen but the first ──
  privacyName: 'Privacy: come viene trattato il tuo audio',
  privacy:
    'Privacy fin dalla progettazione: il tuo audio resta sempre su questo dispositivo. L’analisi avviene nel tuo browser. Le registrazioni che non conservi scompaiono quando lasci la pagina; una registrazione entra nella cronologia locale di “Ascolta la tua voce” solo se scegli “Conserva”. I tuoi risultati restano sul dispositivo.',

  // ── At the foot of the page ──
  poweredBy: 'Funziona con TypeGPU',
  opening: select({
    mirror: 'Apertura di Voice Mirror…',
    karaoke: 'Apertura di Karaoke Night…',
  }),

  // ── Finding the singer's note ──
  ceilingTitle: 'Trova la tua nota più\u00a0acuta',
  ceilingHow:
    'Fai scivolare la voce dal grave all’acuto, come la sirena. Il vetro si regola su di te.',
  glideAgain:
    'Si è sentito troppo poco. Ancora una volta, un po’ più a lungo e più forte.',
  lowToHigh: 'grave → acuto',
  ready: 'Inizia',
  level: 'Livello in ingresso del microfono',
  unheardTitle: 'Si è sentito troppo\u00a0poco',
  unheardWays:
    'Di solito basta un posto più silenzioso, o cantare un po’ più forte.',
  startOver: 'Ricomincia',

  // ── The glass has its note ──
  ringsAt: 'questo vetro risuona su',
  mapped: 'Da quello che si è sentito, {ringsAt}',
  pour: 'Centra la nota, tienila e cantala a piena voce. Ogni volta che ci vai vicino, il vetro si\u00a0indebolisce.',

  // ── A rep ──
  rep: 'Prova {n}',
  reach: 'Centra {note} e tienila stabile.',
  rest: 'Non forzare. Meglio stabile che forte.',
  endSession: 'Termina la sessione',

  coach: select({
    start: 'Canta al vetro',
    breathe: 'Prendi fiato. Il vetro ti ascolta.',
    steady: 'Eccola. Tienila stabile.',
    locked: 'Sulla nota. Continua a piena voce.',
    up: 'Sali fino alla linea dorata.',
    down: 'Scendi fino alla linea dorata.',
    flat: 'Calante di {cents}. Sali un po’.',
    sharp: 'Crescente di {cents}. Scendi un po’.',
  }),

  offset: 'Scarto',
  resonance: 'Risonanza',
  integrity: 'Integrità',
  repName: 'Prova',
  onNote: 'centro',
  farOff: select({ low: 'sotto', high: 'sopra' }),

  // ── After a rep ──
  heardTitle: 'Ecco la tua voce',
  heardHow: 'Farci l’orecchio È l’esercizio. Regola l’acustica.',
  gapTitle: 'E ora sai dov’è la\u00a0nota',
  gapHow: 'Riascoltati e regola l’acustica.',
  singAgain: 'Canta di nuovo',
} satisfies Translation<GlassRoomMessages>)

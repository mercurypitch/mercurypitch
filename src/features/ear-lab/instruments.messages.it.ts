// ============================================================
// The Ear Lab's instruments, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The Desk's two names are the same words, as its row and a sentence write
// them alike.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { EarInstrumentsMessages } from './instruments.messages'

export const MESSAGES = registerCatalog('i18n:ear-instruments.it', {
  // ── The Desk ──
  desk: 'Mixer',
  deskOnRow: 'Mixer',

  // ── After a rating ──
  voice: '· voce {rating}',
  cleared: '· {value}',
  // Beside a rating `sedicesimi` would leave a drill's name 82.4 px, and `A
  // prima vista` takes 101.2.
  clearedValue: select({
    quarters: 'quarti',
    eighths: 'ottavi',
    triplets: 'terzine',
    sixteenths: '16esimi',
  }),

  // ── How each drill is answered ──
  answerHairline: 'Due suoni: trovare il più acuto',
  answerBeatHunt: 'Due coppie di suoni: trovare quella che ha battimenti',
  answerHome:
    'Una cadenza, una nota: riconoscere il grado, con i tasti o al microfono',
  answerGravity:
    'Una delle dodici note in una tonalità stabilita: riconoscerla',
  answerThePull: 'Due gradi: trovare il più attratto',
  answerCadence:
    'Una progressione di accordi alla chitarra: nominarla in numeri romani',
  answerBassline:
    'Quattro fondamentali al basso sotto un accordo di tonica tenuto: ripeterle sulla scala',
  answerTheGrid: 'Sei clic: trovare quello fuori tempo',
  answerDrift:
    'Una serie di clic: sentire se il tempo resta stabile, accelera o rallenta',
  answerLeap: 'Due note: riconoscere l’intervallo',
  answerStack:
    'Un accordo, su una fondamentale che cambia: riconoscere il tipo',
  answerDesk:
    'Una banda in evidenza, il mix con più bassi, un difetto da nominare',
  answerContour:
    'Due suoni brevi: sentire se il secondo sale, scende o è uguale',
  answerEcho: 'Una frase in una tonalità stabilita: ripeterla in ordine',
  answerSpan: 'La frase si allunga di una nota alla volta: quante ne ricordi?',
  answerPulse: 'Una battuta di ritmo: il tuo primo colpo fa partire la tua',
  answerTheChart: 'Una battuta scritta, con il clic: batterla a prima vista',
  answerSubdivide: 'Due battute alla batteria: riconoscere il tempo',
} satisfies Translation<EarInstrumentsMessages>)

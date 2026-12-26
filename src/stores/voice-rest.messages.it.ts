// ============================================================
// The voice rest, in Italian (it-IT): when to stop singing, and for how
// long
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { VoiceRestMessages } from './voice-rest.messages'

export const MESSAGES = registerCatalog('i18n:voice-rest.it', {
  // ── The two notices ──
  // `min` for the rest: its word would have to agree with `{rest}`, and the
  // form is chosen by `{n}`.
  due: plural({
    one: '{n}\u00a0minuto di canto. Riposa la voce per {rest}\u00a0min. Il timer riparte quando ti\u00a0fermi.',
    many: '{n}\u00a0di minuti di canto. Riposa la voce per {rest}\u00a0min. Il timer riparte quando ti\u00a0fermi.',
    other:
      '{n}\u00a0minuti di canto. Riposa la voce per {rest}\u00a0min. Il timer riparte quando ti\u00a0fermi.',
  }),
  over: plural({
    one: 'Pausa finita: la tua voce ha riposato per {n}\u00a0minuto. Si riprende quando\u00a0vuoi.',
    many: 'Pausa finita: la tua voce ha riposato per {n}\u00a0di minuti. Si riprende quando\u00a0vuoi.',
    other:
      'Pausa finita: la tua voce ha riposato per {n}\u00a0minuti. Si riprende quando\u00a0vuoi.',
  }),

  // ── The pill ──
  singing: 'Stai cantando, mancano {time} alla pausa',
  resting: 'La tua voce riposa, mancano {time}',
  rest: 'Pausa',
  resume: 'Riprendi',
  startTip: plural({
    one: 'Inizia ora la pausa di {n}\u00a0minuto',
    many: 'Inizia ora la pausa di {n}\u00a0di minuti',
    other: 'Inizia ora la pausa di {n}\u00a0minuti',
  }),
  endTip: 'Termina la pausa e torna a cantare',
  startName: plural({
    one: 'Pausa: inizia ora la pausa di {n}\u00a0minuto. {state}.',
    many: 'Pausa: inizia ora la pausa di {n}\u00a0di minuti. {state}.',
    other: 'Pausa: inizia ora la pausa di {n}\u00a0minuti. {state}.',
  }),
  endName: 'Riprendi: termina la pausa e torna a cantare. {state}.',
} satisfies Translation<VoiceRestMessages>)

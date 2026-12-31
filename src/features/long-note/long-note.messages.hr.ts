// Long note in Croatian (hr-HR): the room, its picker and its result.
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LongNoteMessages } from './long-note.messages'

export const MESSAGES = registerCatalog('i18n:long-note.hr', {
  // ── The mic, by its name to a screen reader ──
  startAny: 'Kreni: otpjevaj ton koji ti leži',
  startHold: 'Kreni: drži {note}',
  holdListening: 'Mikrofon uključen. Dodirni za kraj',

  // ── The note: its tag on the stage and the picker ──
  hear: 'Poslušaj {note}',
  hearAfterDemo: '{note} možeš poslušati nakon\u00a0primjera.',
  hearAfterTake:
    '{note} možeš poslušati kad završiš: mikrofon sada\u00a0sluša.',
  noteToHold: 'Ton koji ćeš držati',
  noteLower: 'Niži ton',
  noteHigher: 'Viši ton',
  anyEasy: 'Ton koji ti leži',

  // ── The result ──
  steadiness: 'Stabilnost {steadiness}',
  pickAnother: 'Odaberi drugi ton',

  // ── What a screen reader hears at the result, from the room's one live region ──
  secondsSaid: plural({
    one: '{n}\u00a0sekunda.',
    few: '{n}\u00a0sekunde.',
    other: '{n}\u00a0sekundi.',
  }),
  steadinessSaid: 'Stabilnost {steadiness}.',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Više prostora oko tona. Vrh se puni i kad se glas ljulja ili ima prirodan\u00a0vibrato.',
  levelSinger:
    'Uz lagani vibrato puni se cijeli vrh, a uz širi samo jedan\u00a0dio.',
  levelProfessional:
    'Manje prostora oko tona. Vrh se puni samo ako je ton gotovo bez\u00a0vibrata.',
} satisfies Translation<LongNoteMessages>)

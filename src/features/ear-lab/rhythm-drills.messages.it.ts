// ============================================================
// Pulse and The Chart, the words the two rhythm drills share, in Italian
// (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
//
//   un colpo     an onset of the rhythm and a tap on the pad alike: one
//                answers the other, so the one that is missing, `manca`, and
//                the one too many, `in più`, are counted in one word
//   battere      to tap a rhythm. A button is `toccare`

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { RhythmDrillsMessages } from './rhythm-drills.messages'

export const MESSAGES = registerCatalog('i18n:ear-rhythm-drills.it', {
  // ── The singer's bar, said over the stage ──
  yours: 'Tocca a te. Il tuo primo colpo fa partire la battuta.',
  tapping: plural({
    one: 'Finora {n}\u00a0colpo.',
    many: 'Finora {n}\u00a0di colpi.',
    other: 'Finora {n}\u00a0colpi.',
  }),
  beatOf: plural({
    one: 'Battito\u00a0{beat}\u00a0di\u00a0{n}',
    many: 'Battito\u00a0{beat}\u00a0di\u00a0{n}',
    other: 'Battito\u00a0{beat}\u00a0di\u00a0{n}',
  }),

  // ── The verdict, said over the stage ──
  clean: 'Senza errori. Ci sono tutti i colpi.',
  noTake: 'Nessun colpo. La battuta è passata in silenzio.',
  missedOnly: plural({
    one: 'Non proprio: manca {n}\u00a0colpo.',
    many: 'Non proprio: mancano {n}\u00a0di colpi.',
    other: 'Non proprio: mancano {n}\u00a0colpi.',
  }),
  extraOnly: plural({
    one: 'Non proprio: {n}\u00a0colpo in più.',
    many: 'Non proprio: {n}\u00a0di colpi in più.',
    other: 'Non proprio: {n}\u00a0colpi in più.',
  }),
  // The extra ones first: `in più` behind the other count would count both.
  missedAndExtra: 'Non proprio: {extra}, e {missed}.',
  onsetsMissed: plural({
    one: 'manca {n}\u00a0colpo',
    many: 'mancano {n}\u00a0di colpi',
    other: 'mancano {n}\u00a0colpi',
  }),
  extraTaps: plural({
    one: '{n}\u00a0colpo in più',
    many: '{n}\u00a0di colpi in più',
    other: '{n}\u00a0colpi in più',
  }),

  // ── On the pad ──
  padTap: 'Batti',
  padClean: 'Senza errori',
  padNotQuite: 'Non proprio',
  padCountIn: 'conteggio',
  padFirstTap: 'il primo colpo fa partire la tua battuta',
  keySpace: 'Spazio',

  // ── Over the stage, after the round ──
  tempo: '{n}\u00a0BPM',

  // ── Under the pad that begins a run ──
  anchorNote:
    'Il tuo primo colpo fissa l’inizio della battuta, così un ritardo sempre uguale si annulla da\u00a0solo.',
  roundTrip: 'Andata e ritorno: {ms}\u00a0ms in meno su ogni\u00a0colpo.',

  // ── The plate's small print ──
  clears: 'La suddivisione più fine: {value}',
  rawTaps: 'Colpi senza correzione, andata e ritorno non misurata',
} satisfies Translation<RhythmDrillsMessages>)

// ============================================================
// Lip roll, in Italian (it-IT): the room, its result and its level
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LipRollMessages } from './lip-roll.messages'

export const MESSAGES = registerCatalog('i18n:lip-roll.it', {
  // ── The mic, by its name to a screen reader ──
  start: 'Inizia: fai vibrare le labbra sulle onde',

  // ── During a run ──
  chip: plural({
    one: 'Onda {index} di\u00a0{n}',
    many: 'Onda {index} di\u00a0{n}',
    other: 'Onda {index} di\u00a0{n}',
  }),

  // ── The result ──
  // It goes on from the share over it: "88%", "di onde illuminate".
  lit: 'delle onde illuminate',
  noBreaks: 'Nessuna interruzione',
  breaks: plural({
    one: '{n}\u00a0interruzione',
    many: '{n}\u00a0di interruzioni',
    other: '{n}\u00a0interruzioni',
  }),
  breaksNear: plural({
    one: '{n}\u00a0interruzione intorno a\u00a0{note}',
    many: '{n}\u00a0di interruzioni intorno a\u00a0{note}',
    other: '{n}\u00a0interruzioni intorno a\u00a0{note}',
  }),
  jumps: plural({
    one: '{n}\u00a0salto',
    many: '{n}\u00a0di salti',
    other: '{n}\u00a0salti',
  }),
  jumpsNear: plural({
    one: '{n}\u00a0salto intorno a\u00a0{note}',
    many: '{n}\u00a0di salti intorno a\u00a0{note}',
    other: '{n}\u00a0salti intorno a\u00a0{note}',
  }),
  topsOf: plural({
    one: 'Cime:\u00a0{tops}\u00a0su\u00a0{n}',
    many: 'Cime:\u00a0{tops}\u00a0su\u00a0{n}',
    other: 'Cime:\u00a0{tops}\u00a0su\u00a0{n}',
  }),

  // ── What a screen reader hears at the result, from the room's one live region ──
  litSaid: 'Onde illuminate: {pct}%',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Onde lente, con molto margine intorno ai puntini. A ogni respiro senti la nota\u00a0successiva.',
  levelSinger:
    'Onde a velocità media, con meno margine intorno ai puntini. Anche qui, a ogni respiro senti la nota\u00a0successiva.',
  levelProfessional:
    'Onde veloci, con poco margine intorno ai puntini, e nessuna nota durante i respiri. Ogni onda deve arrivare intonata\u00a0in\u00a0cima.',
} satisfies Translation<LipRollMessages>)

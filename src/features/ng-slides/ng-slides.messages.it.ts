// ============================================================
// Ng slides, in Italian (it-IT): the room, its result and its level
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { NgSlidesMessages } from './ng-slides.messages'

export const MESSAGES = registerCatalog('i18n:ng-slides.it', {
  // ── The mic, by its name to a screen reader ──
  start: 'Inizia: canticchia le sirene lungo il ponte',

  // ── During a run ──
  chip: plural({
    one: 'Sirena {index} di\u00a0{n}',
    many: 'Sirena {index} di\u00a0{n}',
    other: 'Sirena {index} di\u00a0{n}',
  }),

  // ── The result ──
  // It goes on from the share over it: "84%", "di ponte illuminato".
  lit: 'del ponte illuminato',
  noJumps: 'Nessun salto',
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
  litSaid: 'Ponte illuminato: {pct}%',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Sirene lente, con molto margine intorno alla linea. A ogni respiro senti la nota\u00a0successiva.',
  levelSinger:
    'Sirene a velocità media, con meno margine intorno alla linea. Anche qui, a ogni respiro senti la nota\u00a0successiva.',
  levelProfessional:
    'Sirene veloci, con poco margine intorno alla linea, e nessuna nota durante i respiri. Ogni cima deve essere\u00a0intonata.',
} satisfies Translation<NgSlidesMessages>)

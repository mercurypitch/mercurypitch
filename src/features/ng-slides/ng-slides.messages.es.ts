// ============================================================
// Ng slides, in Spanish (es-ES): the room, its result and its level
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A slide is `una sirena`, as the room is `Sirenas ng`. A no-break space
// stands before the per cent sign.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { NgSlidesMessages } from './ng-slides.messages'

export const MESSAGES = registerCatalog('i18n:ng-slides.es', {
  // ── The mic, by its name to a screen reader ──
  start: 'Empezar: canta las sirenas ng sobre el puente',

  // ── During a run ──
  chip: plural({
    one: 'Sirena {index} de {n}',
    many: 'Sirena {index} de {n}',
    other: 'Sirena {index} de {n}',
  }),

  // ── The result ──
  lit: 'del puente iluminado',
  noJumps: 'Sin saltos',
  jumps: plural({
    one: '{n} salto',
    many: '{n} de saltos',
    other: '{n} saltos',
  }),
  jumpsNear: plural({
    one: '{n} salto cerca de {note}',
    many: '{n} de saltos cerca de {note}',
    other: '{n} saltos cerca de {note}',
  }),
  topsOf: plural({
    one: 'Cimas {tops} de {n}',
    many: 'Cimas {tops} de {n}',
    other: 'Cimas {tops} de {n}',
  }),

  // ── What a screen reader hears at the result, from the room's one live region ──
  litSaid: '{pct}\u00a0% del puente iluminado',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Sirenas lentas, con mucho margen alrededor de la línea. La siguiente nota suena en cada respiración.',
  levelSinger:
    'Sirenas a velocidad media, más cerca de la línea. La siguiente nota también suena en cada respiración.',
  levelProfessional:
    'Sirenas rápidas, muy cerca de la línea y sin notas en las respiraciones. Cada cima tiene que quedar afinada.',
} satisfies Translation<NgSlidesMessages>)

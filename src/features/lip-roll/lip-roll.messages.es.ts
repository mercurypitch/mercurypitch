// ============================================================
// Lip roll, in Spanish (es-ES): the room, its result and its level
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A no-break space stands before the per cent sign.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LipRollMessages } from './lip-roll.messages'

export const MESSAGES = registerCatalog('i18n:lip-roll.es', {
  // ── The mic, by its name to a screen reader ──
  start: 'Empezar: haz vibrar los labios sobre las olas',

  // ── During a run ──
  chip: plural({
    one: 'Ola {index} de {n}',
    many: 'Ola {index} de {n}',
    other: 'Ola {index} de {n}',
  }),

  // ── The result ──
  lit: 'de olas iluminadas',
  noBreaks: 'Sin cortes',
  breaks: plural({
    one: '{n} corte',
    many: '{n} de cortes',
    other: '{n} cortes',
  }),
  breaksNear: plural({
    one: '{n} corte cerca de {note}',
    many: '{n} de cortes cerca de {note}',
    other: '{n} cortes cerca de {note}',
  }),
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
  litSaid: '{pct}\u00a0% de olas iluminadas',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Olas lentas, con mucho margen alrededor de la línea de puntos. La siguiente nota suena en cada respiración.',
  levelSinger:
    'Olas a velocidad media, más cerca de la línea de puntos. La siguiente nota también suena en cada respiración.',
  levelProfessional:
    'Olas rápidas, muy cerca de la línea de puntos y sin notas en las respiraciones. Cada ola tiene que llegar afinada a la cima.',
} satisfies Translation<LipRollMessages>)

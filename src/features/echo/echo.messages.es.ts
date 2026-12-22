// ============================================================
// Echo, in Spanish (es-ES): the room, its result and its level
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// A note on pitch is `afinada`, said of the note and never of the singer.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EchoMessages } from './echo.messages'

export const MESSAGES = registerCatalog('i18n:echo.es', {
  // ── The mic, by its name to a screen reader ──
  start: 'Empezar: Merc canta y tú lo repites',

  // ── The result ──
  landedOf: plural({
    one: '{landed} de {n}',
    many: '{landed} de {n}',
    other: '{landed} de {n}',
  }),
  notesOnPitch: 'notas afinadas',
  accuracy: 'Precisión {accuracy}',
  inTime: plural({
    one: 'A tiempo {inTime} de {n}',
    many: 'A tiempo {inTime} de {n}',
    other: 'A tiempo {inTime} de {n}',
  }),
  accuracyInTime: plural({
    one: 'Precisión {accuracy} · A tiempo {inTime} de {n}',
    many: 'Precisión {accuracy} · A tiempo {inTime} de {n}',
    other: 'Precisión {accuracy} · A tiempo {inTime} de {n}',
  }),

  // ── What a screen reader hears at the result, from the room's one live region ──
  landedSaid: plural({
    one: '{landed} de {n} nota afinada.',
    many: '{landed} de {n} de notas afinadas.',
    other: '{landed} de {n} notas afinadas.',
  }),
  accuracySaid: 'Precisión {accuracy}.',
  inTimeSaid: plural({
    one: 'A tiempo {inTime} de {n}.',
    many: 'A tiempo {inTime} de {n}.',
    other: 'A tiempo {inTime} de {n}.',
  }),
  accuracyInTimeSaid: plural({
    one: 'Precisión {accuracy} · A tiempo {inTime} de {n}.',
    many: 'Precisión {accuracy} · A tiempo {inTime} de {n}.',
    other: 'Precisión {accuracy} · A tiempo {inTime} de {n}.',
  }),

  // ── In the Warm-up ──
  stopLine: plural({
    one: '{landed} de {n} afinada',
    many: '{landed} de {n} afinadas',
    other: '{landed} de {n} afinadas',
  }),

  hearAgain: 'Escuchar otra vez',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Tres notas lentas por frase. Una octava arriba o abajo también cuenta, y Merc repite la frase siempre que se lo pidas.',
  levelSinger:
    'Cuatro notas por frase, en la octava en la que canta Merc. Él repite cada frase una vez si se lo pides.',
  levelProfessional:
    'Cinco notas rápidas, con menos margen alrededor de cada una. Sin repeticiones, y cantar a tiempo también cuenta.',
} satisfies Translation<EchoMessages>)

// ============================================================
// Span, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// The run's staircase and the ladder are both an `escalera`: here only the
// ladder is called so.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { SpanDrillMessages } from './span-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-span-drill.es', {
  // ── On its "?" sheet ──
  measures: '{faculty} · memoria',
  description:
    'Una cadencia fija la tonalidad y después suena una frase. Repítela en la escalera, nota a nota y en orden; puedes quitar una antes de dar la última. Si repites enteras dos seguidas, la siguiente tiene una nota más; si se escapa alguna, se acorta. Tu lectura se cuenta en notas recordadas: la frase más larga que tu oído retiene entera.',

  // ── Before the first question ──
  prompt: plural({
    one: 'Para empezar, una frase de {n} nota. Repítela entera y crecerá mientras la recuerdes.',
    many: 'Para empezar, una frase de {n} de notas. Repítela entera y crecerá mientras la recuerdes.',
    other:
      'Para empezar, una frase de {n} notas. Repítela entera y crecerá mientras la recuerdes.',
  }),
  singNote:
    'Cuando la frase haya sonado, cántala o tócala a tu ritmo: la tira muestra cada nota que oye el micrófono, y la respuesta se cierra sola tras un momento de silencio, o con «Hecho». Una ronda cantada es solo de práctica y lleva una lectura aparte, la de la voz; la calibración se responde siempre en pantalla.',

  // ── The staircase's level ──
  caption: 'Longitud',

  // ── The verdict, said over the stage ──
  held: plural({
    one: 'Entera. {n} nota: {phrase}.',
    many: 'Entera. {n} de notas: {phrase}.',
    other: 'Entera. Las {n} notas: {phrase}.',
  }),
  slippedTapped: plural({
    one: 'Se desvía en la nota {note} de {n}. Era {phrase} y has tocado {answer}.',
    many: 'Se desvía en la nota {note} de {n}. Era {phrase} y has tocado {answer}.',
    other:
      'Se desvía en la nota {note} de {n}. Era {phrase} y has tocado {answer}.',
  }),
  slippedSang: plural({
    one: 'Se desvía en la nota {note} de {n}. Era {phrase} y has cantado {answer}.',
    many: 'Se desvía en la nota {note} de {n}. Era {phrase} y has cantado {answer}.',
    other:
      'Se desvía en la nota {note} de {n}. Era {phrase} y has cantado {answer}.',
  }),
  slippedSilent: plural({
    one: 'Se desvía en la nota {note} de {n}. Era {phrase}.',
    many: 'Se desvía en la nota {note} de {n}. Era {phrase}.',
    other: 'Se desvía en la nota {note} de {n}. Era {phrase}.',
  }),
} satisfies Translation<SpanDrillMessages>)

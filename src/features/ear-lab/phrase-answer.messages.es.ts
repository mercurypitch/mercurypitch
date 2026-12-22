// ============================================================
// Giving a phrase back, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { PhraseAnswerMessages } from './phrase-answer.messages'

export const MESSAGES = registerCatalog('i18n:ear-phrase-answer.es', {
  // ── The answer is due ──
  sing: 'Cántala o tócala a tu ritmo, y luego respira.',
  tap: 'Repítela en la escalera, nota a nota.',
  ladder: plural({
    one: 'Repite {n} nota',
    many: 'Repite {n} de notas',
    other: 'Repite las {n} notas',
  }),

  // ── The big microphone, to a screen reader ──
  waiting: 'Repítela con la voz o con un instrumento',
  waitingNote: 'el micrófono se activa tras la frase',
  close: 'Hecho',
  closeNote: 'o guarda silencio y se cerrará',
  judged: 'Evaluada',
  judgedNote: 'la cadena muestra cada nota',

  // ── What the microphone heard ──
  nothingHeard: 'nada que el micrófono pudiera oír',

  // ── The microphone was refused ──
  micRefused:
    'No se ha podido abrir ningún micrófono. En esta ronda se responde en pantalla.',
} satisfies Translation<PhraseAnswerMessages>)

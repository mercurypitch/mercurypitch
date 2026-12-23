// ============================================================
// Giving a phrase back, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { PhraseAnswerMessages } from './phrase-answer.messages'

export const MESSAGES = registerCatalog('i18n:ear-phrase-answer.de', {
  // ── The answer is due ──
  sing: 'Sing oder spiel die Phrase in deinem Tempo nach und atme dann einmal durch.',
  tap: 'Tippe die Phrase auf der Tonleiter nach, Ton für Ton.',
  ladder: plural({
    one: 'Tippe {n} Ton nach',
    other: 'Tippe die {n} Töne nach',
  }),

  // ── The big microphone, to a screen reader ──
  waiting: 'Sing oder spiel die Phrase nach',
  waitingNote: 'das Mikrofon öffnet sich, sobald sie verklungen ist',
  close: 'Fertig',
  closeNote: 'oder sei einen Moment still, dann endet deine Antwort',
  judged: 'Geprüft',
  judgedNote: 'die Kette zeigt jeden Ton',

  // ── What the microphone heard ──
  nothingHeard: 'nichts, was das Mikrofon hören konnte',

  // ── The microphone was refused ──
  micRefused:
    'Es ließ sich kein Mikrofon öffnen. In dieser Runde antwortest du mit Tippen.',
} satisfies Translation<PhraseAnswerMessages>)

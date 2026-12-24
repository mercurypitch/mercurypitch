// ============================================================
// The Ear Lab stage's own words, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A trial and a round are both a `Frage`. The second way to answer is written
// `Singen/Spielen`: `Singen oder spielen` is wider than its button. A phone
// 320 px wide breaks it after the slash, at a mark that takes no room.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EarStageMessages } from './ear-stage.messages'

export const MESSAGES = registerCatalog('i18n:ear-stage.de', {
  begin: 'Starten',

  autoAdvance: 'Automatisch weiter',
  autoAdvanceOn:
    'Automatisch weiter ist an: Die nächste Frage folgt auf die Lösung',
  autoAdvanceOff: 'Automatisch weiter ist aus: Jede Lösung wartet auf „Weiter“',

  phraseSoFar: 'Deine Phrase bisher',
  micSoFar: 'Was das Mikrofon bisher gehört hat',
  phraseCount: plural({
    one: '{count} von {n}',
    other: '{count} von {n}',
  }),
  takeOneBack: 'Einen Ton zurücknehmen',
  topRung: '1′ ist wieder das Zuhause, eine Oktave höher: die oberste Stufe.',

  answerTap: 'Tippen',
  answerSing: 'Singen/\u200bSpielen',
  useTap: 'Stattdessen mit Tippen antworten',
} satisfies Translation<EarStageMessages>)

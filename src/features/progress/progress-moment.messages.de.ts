// ============================================================
// The moment on a share card, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
//
// The name of a run may hold a colon of its own ("Übung: Langer Ton"), so
// it stands in quotation marks and never after a colon.
//
// A changed measure puts its noun first and its number last with a unit:
// "Stimmumfang +3 Halbtöne, Stabilität -2 Punkte". In the English order the
// number would stand before a bare noun, "+3 Genauigkeit".

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ProgressMomentMessages } from './progress-moment.messages'

export const MESSAGES = registerCatalog('i18n:progress-moment.de', {
  unlocked: '„{name}“ erhalten',

  best: 'Neuer Bestwert bei „{name}“',
  bestBy: plural({
    one: '{n} Punkt über deinem früheren Bestwert.',
    other: '{n} Punkte über deinem früheren Bestwert.',
  }),

  voiceMoved: 'Dein Stimmabdruck hat sich verändert',
  rangeBy: plural({
    one: 'Stimmumfang {n} Halbton',
    other: 'Stimmumfang {n} Halbtöne',
  }),
  accuracyBy: plural({
    one: 'Genauigkeit {n} Punkt',
    other: 'Genauigkeit {n} Punkte',
  }),
  steadinessBy: plural({
    one: 'Stabilität {n} Punkt',
    other: 'Stabilität {n} Punkte',
  }),

  streak: plural({
    one: '{n} Tag geübt',
    other: '{n} Tage in Folge geübt',
  }),
  streakLine: 'Dein aktueller Rhythmus beim Üben hält an.',

  scored: '{percent} bei „{name}“',
  challengeLine: select({
    weekly: 'Dein neuester Versuch bei Legend.',
    challenge: 'Deine neueste Runde bei einer Challenge.',
  }),

  cameBack: 'Du bist wieder da',
  cameBackLine: plural({
    one: 'Diese Runde kam nach einer Pause von {n} Tag.',
    other: 'Diese Runde kam nach einer Pause von {n} Tagen.',
  }),

  latest: 'Neueste erfasste Runde',
  latestScored: 'Neueste Runde: {percent}',

  voiceSaved: 'Dein Stimmabdruck ist gespeichert',
  voiceTwin: 'Dein Stimmumfang ist wie der von {singer}',
  voiceRange: 'Stimmumfang von {low} bis {high}',

  // ── A place in the league ──
  league: 'Liga',
  leagueTitle: 'Diese Woche bist du in der Liga {league}.',
  leagueUnnamed: 'Deine aktuelle Woche in der Liga ist erfasst.',
  leagueReason:
    'Dein aktueller Platz in der Liga ist das deutlichste Ergebnis der letzten Zeit.',
  leagueRank: 'Aktueller Platz',
  leaguePoints: 'Punkte in der Liga',
} satisfies Translation<ProgressMomentMessages>)

// ============================================================
// The Leagues screen, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// Who moves up and who drops are `Plätze`, places, so that no word gives the
// singers a gender. Where only one moves, the sentence says which place it
// is. The rungs keep their English names.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LeaguesMessages } from './leagues.messages'

export const MESSAGES = registerCatalog('i18n:leagues.de', {
  // ── With no account ──
  invite: 'Steig jede Woche eine Sprosse höher',
  inviteBody:
    'Ligen sind für alle mit Konto. Üben bringt die ganze Woche lang Punkte, und jeden Montag steigen in jeder Liga die ersten Plätze auf.',
  signIn: 'Anmelden',

  // ── No league to show, and why ──
  unavailable: 'Auf diesem Server gibt es noch keine Ligen.',
  registeredOnly: 'Ligen sind für alle mit Konto.',
  loading: 'Deine Liga wird geladen',
  failedLead: 'Deine Liga konnte nicht geladen werden.',
  failedRest: 'Prüfe deine Verbindung und versuch es noch mal.',
  tryAgain: 'Noch mal versuchen',

  // ── The singer's league ──
  yours: 'Deine Liga',
  place: '{place} von {size} diese Woche, {points}',
  points: plural({
    one: '{n}\u00a0Punkt',
    other: '{n}\u00a0Punkte',
  }),
  noPoints: 'Diese Woche noch keine Punkte',

  // ── This week ──
  thisWeek: 'Diese Woche',
  movingUp: 'Auf Kurs zum Aufstieg',
  movingUpTo: 'Auf Kurs zum Aufstieg nach {rung}',
  dropping: 'Auf Kurs zum Abstieg',
  droppingTo: 'Auf Kurs zum Abstieg nach {rung}',
  holding: 'Du hältst deine Sprosse',
  topMove: plural({
    one: '{n} Platz steigt um eine Sprosse auf: der erste mit Punkten.',
    other: 'Die ersten {n} Plätze mit Punkten steigen um eine Sprosse auf.',
  }),
  topMoveTo: plural({
    one: '{n} Platz steigt nach {rung} auf: der erste mit Punkten.',
    other: 'Die ersten {n} Plätze mit Punkten steigen nach {rung} auf.',
  }),
  highest: 'Das ist die höchste Sprosse, die du erreichen kannst: Halte sie.',
  bottomDrop: plural({
    one: '{n} Platz steigt um eine Sprosse ab: der letzte.',
    other: 'Die letzten {n} Plätze steigen um eine Sprosse ab.',
  }),
  bottomDropTo: plural({
    one: '{n} Platz steigt nach {rung} ab: der letzte.',
    other: 'Die letzten {n} Plätze steigen nach {rung} ab.',
  }),
  nobodyDrops: 'Von dieser Sprosse steigt niemand ab.',
  nextCut: 'Nächster Wochenschluss in {time}',

  // ── The standings ──
  standings: 'Bestenliste',
  you: 'Du',
  aboveLine: 'Über dieser Linie: Aufstieg um eine Sprosse',
  aboveLineTo: 'Über dieser Linie: Aufstieg nach {rung}',
  belowLine: 'Unter dieser Linie: Abstieg um eine Sprosse',
  belowLineTo: 'Unter dieser Linie: Abstieg nach {rung}',
  loadingStandings: 'Die Bestenliste wird geladen',
  standingsLater: 'Die Bestenliste erscheint hier, sobald sie geladen ist.',
  nobodyYet:
    'Diese Woche hat noch niemand Punkte. Beende eine Übung oder eine Challenge, um die Bestenliste zu eröffnen.',

  // ── The ladder, highest rung first ──
  ladder: 'Die Leiter',
  nobodyMovesUp: 'Auf diese Sprosse steigt niemand auf',
  reach: 'Erreiche {rung}, um die Trophäe zu enthüllen',
} satisfies Translation<LeaguesMessages>)

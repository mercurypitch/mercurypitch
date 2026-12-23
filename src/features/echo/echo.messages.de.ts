// ============================================================
// Echo, in German (de-DE): the room, its result and its level
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// What a screen reader hears never ends on a number: `25.` would be read as
// "twenty-fifth", so a word goes after it.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EchoMessages } from './echo.messages'

export const MESSAGES = registerCatalog('i18n:echo.de', {
  // ── The mic, by its name to a screen reader ──
  start: 'Starten: Merc singt vor, du singst nach',

  // ── The result ──
  landedOf: plural({
    one: '{landed} von {n}',
    other: '{landed} von {n}',
  }),
  // It goes on from the count over it: "8 von 9", "sauber gesungen". The
  // noun would need the case that `von` asks for.
  notesOnPitch: 'sauber gesungen',
  accuracy: 'Genauigkeit {accuracy}',
  inTime: plural({
    one: 'Im Takt {inTime} von {n}',
    other: 'Im Takt {inTime} von {n}',
  }),
  // The glossary's short form (its section 4.6).
  accuracyInTime: plural({
    one: 'Genauigkeit {accuracy} · {inTime}/{n} im Takt',
    other: 'Genauigkeit {accuracy} · {inTime}/{n} im Takt',
  }),

  // ── What a screen reader hears at the result, from the room's one live region ──
  landedSaid: plural({
    one: '{landed} von {n} Ton sauber.',
    other: '{landed} von {n} Tönen sauber.',
  }),
  accuracySaid: 'Genauigkeit {accuracy} erreicht.',
  inTimeSaid: plural({
    one: '{inTime} von {n} im Takt.',
    other: '{inTime} von {n} im Takt.',
  }),
  accuracyInTimeSaid: plural({
    one: 'Genauigkeit {accuracy} · {inTime} von {n} im Takt.',
    other: 'Genauigkeit {accuracy} · {inTime} von {n} im Takt.',
  }),

  // ── In the Warm-up ──
  stopLine: plural({
    one: '{landed} von {n} sauber',
    other: '{landed} von {n} sauber',
  }),

  hearAgain: 'Noch mal hören',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Drei langsame Töne pro Phrase. Eine Oktave höher oder tiefer zählt auch, und Merc singt eine Phrase noch mal, sooft du willst.',
  levelSinger:
    'Vier Töne pro Phrase, in der Oktave, in der Merc singt. Auf Wunsch singt er jede Phrase ein zweites Mal.',
  levelProfessional:
    'Fünf schnelle Töne, jeder mit weniger Spielraum. Keine Wiederholung, und es zählt auch, ob du im Takt bist.',
} satisfies Translation<EchoMessages>)

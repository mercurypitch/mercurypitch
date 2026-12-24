// ============================================================
// Pulse and The Chart: the words the two rhythm drills share, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// An onset of the rhythm and a tap of the singer's are both a `Schlag`: one
// is missing or there is one too many.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { RhythmDrillsMessages } from './rhythm-drills.messages'

export const MESSAGES = registerCatalog('i18n:ear-rhythm-drills.de', {
  // ── The singer's bar, said over the stage ──
  yours: 'Du bist dran. Dein erster Schlag startet den Takt.',
  tapping: plural({
    one: 'Bisher {n} Schlag.',
    other: 'Bisher {n} Schläge.',
  }),
  beatOf: plural({
    one: 'Zählzeit {beat} von {n}',
    other: 'Zählzeit {beat} von {n}',
  }),

  // ── The verdict, said over the stage ──
  clean: 'Alles richtig. Jeder Schlag sitzt.',
  noTake: 'Nichts getippt. Der Takt lief ohne einen Schlag von dir durch.',
  missedOnly: plural({
    one: 'Nicht ganz: {n} Schlag fehlt.',
    other: 'Nicht ganz: {n} Schläge fehlen.',
  }),
  extraOnly: plural({
    one: 'Nicht ganz: {n} Schlag zu viel.',
    other: 'Nicht ganz: {n} Schläge zu viel.',
  }),
  missedAndExtra: 'Nicht ganz: {missed}, {extra}.',
  onsetsMissed: plural({
    one: '{n} Schlag fehlt',
    other: '{n} Schläge fehlen',
  }),
  extraTaps: plural({
    one: '{n} Schlag zu viel',
    other: '{n} Schläge zu viel',
  }),

  // ── On the pad ──
  padTap: 'Tippe',
  padClean: 'Alles richtig',
  padNotQuite: 'Nicht ganz',
  padCountIn: 'Einzähler',
  padFirstTap: 'dein erster Schlag startet den Takt',
  keySpace: 'Leertaste',

  // ── Over the stage, after the round ──
  tempo: '{n}\u00a0BPM',

  // ── Under the pad that begins a run ──
  anchorNote:
    'Dein erster Schlag verankert den Takt, deshalb hebt sich eine gleichbleibende Verzögerung von selbst auf.',
  roundTrip:
    'Die {ms}\u00a0ms hin und zurück werden von jedem Schlag abgezogen.',

  // ── The plate's small print ──
  clears: 'Geschafft: {value}',
  rawTaps: 'Schläge ohne Abzug, hin und zurück nicht gemessen',
} satisfies Translation<RhythmDrillsMessages>)

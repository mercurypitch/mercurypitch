// ============================================================
// Long note, in German (de-DE): the room, its picker and its result
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LongNoteMessages } from './long-note.messages'

export const MESSAGES = registerCatalog('i18n:long-note.de', {
  // ── The mic, by its name to a screen reader ──
  startAny: 'Starten: Sing einen bequemen Ton',
  startHold: 'Starten: Halte {note}',
  // With its subject: `Hört zu` alone is an order to more than one person.
  holdListening: 'Das Mikrofon hört zu. Zum Beenden tippen',

  // ── The note: its tag on the stage and the picker ──
  hear: '{note} anhören',
  hearAfterDemo: '{note} kannst du dir nach der Demo anhören.',
  hearAfterTake:
    '{note} kannst du dir nach der Runde anhören: Das Mikrofon hört gerade zu.',
  noteToHold: 'Der Ton, den du hältst',
  // `Ein Ton tiefer` would be a whole tone; a step here is a semitone.
  noteLower: 'Tieferer Ton',
  noteHigher: 'Höherer Ton',
  anyEasy: 'Ein bequemer Ton',

  // ── The result ──
  steadiness: 'Stabilität {steadiness}',
  pickAnother: 'Anderen Ton wählen',

  // ── What a screen reader hears at the result, from the room's one live region ──
  secondsSaid: plural({ one: '{n} Sekunde.', other: '{n} Sekunden.' }),
  // A word after the number: `92.` would be read as "ninety-second".
  steadinessSaid: 'Stabilität {steadiness} erreicht.',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Mehr Spielraum um den Ton. Auch mit einer Schwankung oder einem natürlichen Vibrato füllt sich die Laterne bis oben.',
  levelSinger:
    'Mit einem leichten Vibrato füllt sich die Laterne bis oben, mit einem stärkeren nur zum Teil.',
  levelProfessional:
    'Weniger Spielraum um den Ton. Nur ein Ton fast ohne Vibrato füllt die Laterne bis oben.',
} satisfies Translation<LongNoteMessages>)

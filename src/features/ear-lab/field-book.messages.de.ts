// ============================================================
// The Field Book's page, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// What a song holds: `lange Töne` (landings), `Phrasen` and
// `Grundtonschritte` (root motions).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { FieldBookMessages } from './field-book.messages'

export const MESSAGES = registerCatalog('i18n:ear-field-book.de', {
  // ── The page's head ──
  name: 'Feldbuch',
  underTitle: 'das Feldbuch',
  key: 'Tonart',
  keyReading: 'wird analysiert',

  // ── What Merc says of the song ──
  noSong:
    'Es ist kein Song geöffnet. Wähle einen aus dem Feldbuch auf der Werkbank.',
  opening: 'Der Song wird geöffnet\u00a0…',
  reading: 'Der Song wird analysiert: {step} · {pct}\u00a0%',
  found: '{key}: {landings}, {phrases} und {rootMotions}.',
  read: 'Analysiert.',

  // ── The three drills' tiles ──
  // The third says `Schritte` alone: `24 Grundtonschritte · ohne Wertung` is
  // 241.5 px of the line's 239.3. Merc's line over it has the whole word.
  landingsTile: plural({
    one: '{n} langer Ton · {rating}',
    other: '{n} lange Töne · {rating}',
  }),
  phrasesTile: plural({
    one: '{n} Phrase · {rating}',
    other: '{n} Phrasen · {rating}',
  }),
  rootMotionsTile: plural({
    one: '{n} Schritt · {rating}',
    other: '{n} Schritte · {rating}',
  }),
  noneTile: 'keine gefunden · {rating}',
  unreadTile: 'sobald der Song analysiert ist',
  rated: 'Wertung {rating}',
  unrated: 'ohne Wertung',
} satisfies Translation<FieldBookMessages>)

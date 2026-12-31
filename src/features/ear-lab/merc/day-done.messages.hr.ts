// ============================================================
// The page that closes the day, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { DayDoneMessages } from './day-done.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-day-done.hr',
  {
    // ── The head ──
    headline: 'Sve tri su gotove.',
    merc: 'Tri nova očitanja. Sutra u isto vrijeme?',
    close: 'Zatvori, natrag u Ear Lab',

    // ── What each drill moved, a row for each ──
    moves: 'Što se danas pomaknulo',
    firstReading: '· prvo očitanje',
    // The last one leaves `rejting` out: with it, the faculty's name and
    // this fill the row beside the two numbers.
    moveKind: select({
      practice: 'vježba',
      provisional: 'okvirno',
      rating: 'rejting',
      'rating, settling': 'okvirno',
    }),
    moved: '{before}, a sad {after}',
    done: 'gotovo',

    // ── The orb the day lit ──
    orbLit: select({
      '1': 'Prvo svjetlo je upaljeno: {orb}.',
      '2': 'Drugo svjetlo je upaljeno: {orb}.',
      '3': 'Treće svjetlo je upaljeno: {orb}.',
      '4': 'Četvrto svjetlo je upaljeno: {orb}.',
      '5': 'Peto svjetlo je upaljeno: {orb}.',
      '6': 'Šesto svjetlo je upaljeno: {orb}.',
      '7': 'Sedmo svjetlo je upaljeno: {orb}.',
      '8': 'Osmo svjetlo je upaljeno: {orb}.',
      '9': 'Deveto svjetlo je upaljeno: {orb}.',
      '10': 'Deseto svjetlo je upaljeno: {orb}.',
      '11': 'Jedanaesto svjetlo je upaljeno: {orb}.',
    }),
    orbLitMany: '{place}.\u00a0svjetlo je upaljeno: {orb}.',

    // ── The morning reminder, on a phone ──
    remind: 'Podsjeti me sutra u\u00a08:30',
    reminderTitle: 'Merc',
    reminder: 'Današnje tri vježbe čekaju te u sobi Ear Lab.',
    refused: 'Obavijesti za Mercury Pitch isključene su u\u00a0postavkama.',
    unavailable:
      'Ovaj uređaj ne može prikazivati podsjetnike aplikacije Mercury\u00a0Pitch.',
    failed: 'Podsjetnici nisu postavljeni. Pokušaj\u00a0ponovo.',
  } satisfies Translation<DayDoneMessages>,
  { sameAsEnglish: ['reminderTitle'] },
)

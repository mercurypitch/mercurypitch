// ============================================================
// The Field Book's page, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { FieldBookMessages } from './field-book.messages'

export const MESSAGES = registerCatalog('i18n:ear-field-book.hr', {
  // ── The page's head ──
  name: 'Bilježnica',
  underTitle: 'bilježnica',
  key: 'Tonalitet',
  keyReading: 'analiza u\u00a0tijeku',

  // ── What Merc says of the song ──
  noSong:
    'Nijedna pjesma nije otvorena. Odaberi jednu u bilježnici na radnom stolu.',
  opening: 'Otvaranje pjesme…',
  reading: 'Analiza pjesme: {step} · {pct}\u00a0%',
  found: '{key}: {landings}, {phrases}, {rootMotions}.',
  read: 'Analiza je gotova.',

  // ── The three drills' tiles ──
  landingsTile: plural({
    one: '{n}\u00a0izdržan ton · {rating}',
    few: '{n}\u00a0izdržana tona · {rating}',
    other: '{n}\u00a0izdržanih tonova · {rating}',
  }),
  phrasesTile: plural({
    one: '{n}\u00a0fraza · {rating}',
    few: '{n}\u00a0fraze · {rating}',
    other: '{n}\u00a0fraza · {rating}',
  }),
  rootMotionsTile: plural({
    one: '{n}\u00a0pomak · {rating}',
    few: '{n}\u00a0pomaka · {rating}',
    other: '{n}\u00a0pomaka · {rating}',
  }),
  noneTile: 'ništa nije nađeno · {rating}',
  unreadTile: 'nakon analize pjesme',
  rated: 'rejting {rating}',
  unrated: 'bez rejtinga',
} satisfies Translation<FieldBookMessages>)

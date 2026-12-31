// ============================================================
// A song being read for the Ear Lab, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SongReadingMessages } from './song-reading.messages'

export const MESSAGES = registerCatalog('i18n:ear-song-reading.hr', {
  // ── What the reading is doing now ──
  step: select({
    vocal: 'učitavanje vokala',
    instrumental: 'učitavanje matrice',
    bass: 'učitavanje basa',
    stems: 'učitavanje traka',
    notes: 'slušanje vokala',
    chords: 'traženje akorda',
  }),

  // ── What it found, counted ──
  landings: plural({
    one: '{n}\u00a0izdržan ton',
    few: '{n}\u00a0izdržana tona',
    other: '{n}\u00a0izdržanih tonova',
  }),
  phrases: plural({
    one: '{n}\u00a0fraza',
    few: '{n}\u00a0fraze',
    other: '{n}\u00a0fraza',
  }),
  rootMotions: plural({
    one: '{n}\u00a0pomak temeljnog tona',
    few: '{n}\u00a0pomaka temeljnog tona',
    other: '{n}\u00a0pomaka temeljnog tona',
  }),

  // ── Why it could not be read ──
  noStems: 'Ova pjesma još nije razdvojena na vokal i matricu.',
  unreachable:
    'Pjesma se nije učitala. Provjeri vezu i ponovo otvori ovu stranicu.',
  unreadable: 'Analiza ove pjesme nije uspjela.',

  // ── The song ──
  unnamed: 'Pjesma {id}',
} satisfies Translation<SongReadingMessages>)

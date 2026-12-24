// ============================================================
// A song being read for the Ear Lab, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A song is `analysiert`, and each step says in the passive what the app does.
// A landing is a `langer Ton`, a root motion a `Grundtonschritt`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SongReadingMessages } from './song-reading.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-song-reading.de',
  {
    // ── What the reading is doing now ──
    step: select({
      vocal: 'Gesang wird geöffnet',
      instrumental: 'Instrumental wird geöffnet',
      bass: 'Bass wird geöffnet',
      stems: 'Spuren werden geöffnet',
      notes: 'Gesang wird angehört',
      chords: 'Akkorde werden erkannt',
    }),

    // ── What it found, counted ──
    landings: plural({ one: '{n} langer Ton', other: '{n} lange Töne' }),
    phrases: plural({ one: '{n} Phrase', other: '{n} Phrasen' }),
    rootMotions: plural({
      one: '{n} Grundtonschritt',
      other: '{n} Grundtonschritte',
    }),

    // ── Why it could not be read ──
    noStems: 'Dieser Song ist noch nicht in Gesang und Instrumental getrennt.',
    unreachable:
      'Der Song konnte nicht geladen werden. Prüfe deine Verbindung und öffne diese Seite dann noch mal.',
    unreadable: 'Der Song konnte nicht analysiert werden.',

    // ── The song ──
    unnamed: 'Song {id}',
  } satisfies Translation<SongReadingMessages>,
  { sameAsEnglish: ['unnamed'] },
)

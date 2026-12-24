// ============================================================
// The karaoke studio's Sing view, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeSingMessages } from './karaoke-sing.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-sing.de', {
  // ── Listening ──
  start: 'Singen starten',
  tapToStart: 'Zum Singen oder Summen tippen',
  singing: 'Das Mikrofon hört zu\u00a0…',
  matching: 'Treffer zu deiner Melodie werden gesucht\u00a0…',
  stopAndMatch: 'Stoppen und suchen',

  // ── What it may do, and where it looks ──
  openBest: 'Besten Treffer automatisch öffnen',
  // It stands under the line above: from how sure it must be.
  threshold: 'Ab {percent} Sicherheit',
  melodies: 'Melodien',
  stems: 'Getrennte Songs',

  // ── The songs that fit so far, while the singer sings ──
  liveMatches: plural({
    one: 'Treffer bisher ({n} Ton)',
    other: 'Treffer bisher ({n} Töne)',
  }),
  openSong: '„{song}“ öffnen',

  // ── Why it stopped: a card over the view ──
  trouble: select({
    microphone:
      'Die App braucht Zugriff auf das Mikrofon. Erlaube ihn in den Einstellungen und versuch es noch mal.',
    melody: 'Keine Melodie erkannt. Sing ein paar Töne!',
    matching:
      'Die Suche hat nicht geklappt. Versuch es mit einer kürzeren Phrase.',
    match:
      'Keine Treffer. Sing etwas deutlicher oder versuch es mit einer anderen Melodie.',
  }),

  // ── The songs it found ──
  results: 'Treffer zu deiner Melodie',
  noResults: 'Keine Treffer. Versuch es noch mal!',
  certain: 'Sicher',
  high: 'Hoch',
  medium: 'Mittel',
  low: 'Niedrig',
  weak: 'Schwach',
  library: 'Bibliothek',
  practice: 'Laden und üben',
} satisfies Translation<KaraokeSingMessages>)

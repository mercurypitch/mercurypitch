// ============================================================
// The names of the website's pages, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// Its section 4.11 has each name in the sentences it stands in. Most are
// ordinary words, so a sentence quotes them after a noun that takes the
// grammar: `auf der Seite „Übungen“`. `Startseite`, `Lernpfad` and
// `Einstellungen` need neither: `auf der Startseite`.
//
// What a screen reader says begins with the name on the tab, written as it is
// there, so that whoever steers by voice finds it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { TabNamesMessages } from './tab-names.messages'

export const MESSAGES = registerCatalog(
  'i18n:tab-names.de',
  {
    // ── The pages, as their tabs show them ──
    home: 'Startseite',
    path: 'Lernpfad',
    progress: 'Fortschritt',
    'voice-history': 'Hör dir zu',
    singing: 'Singen',
    piano: 'Klavier',
    guitar: 'Gitarre',
    exercises: 'Übungen',
    challenges: 'Challenges',
    'ear-lab': 'Ear Lab',
    karaoke: 'Karaoke',
    jam: 'Jam',
    community: 'Community',
    leaderboard: 'Bestenliste',
    'studio-night': 'Studio',
    compose: 'Komponieren',
    analysis: 'Analyse',
    settings: 'Einstellungen',

    // ── The same pages, to a screen reader ──
    full: select({
      path: 'Lernpfad „Anstieg“',
      progress: 'Fortschritt beim Üben',
      'voice-history': 'Hör dir zu: Verlauf deiner Aufnahmen',
      singing: 'Singen üben',
      piano: 'Klavier mit fallenden Noten',
      guitar: 'Gitarre üben',
      exercises: 'Übungen fürs Singen',
      jam: 'Jam: gemeinsam Musik machen',
      'studio-night': 'Studio: deine Audioprojekte',
      compose: 'Komponieren: Melodien schreiben',
      analysis: 'Analyse deiner Stimme',
    }),

    // ── The four groups of the row at the top ──
    group: select({
      you: 'Du',
      practice: 'Üben',
      play: 'Mitmachen',
      create: 'Erstellen',
      studio: 'Studio',
    }),
  } satisfies Translation<TabNamesMessages>,
  {
    sameAsEnglish: [
      'challenges',
      'ear-lab',
      'karaoke',
      'jam',
      'community',
      'studio-night',
    ],
  },
)

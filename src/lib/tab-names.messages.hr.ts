// ============================================================
// The names of the website's pages, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// Its section 4.11 has each name in the sentences it stands in: a name never
// takes an ending, so a sentence says `stranica` before it (`na stranici
// Izazovi`), and a button takes it bare (`Otvori Skladanje`).
//
// What a screen reader says has the name on the tab in it, written as it is
// there, so that whoever steers by voice finds it. `Poslušaj se` is short for
// that page's full name, `Poslušaj svoj glas`, which is too long for a tab.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { TabNamesMessages } from './tab-names.messages'

export const MESSAGES = registerCatalog(
  'i18n:tab-names.hr',
  {
    // ── The pages, as their tabs show them ──
    home: 'Početna',
    path: 'Put',
    progress: 'Napredak',
    'voice-history': 'Poslušaj se',
    singing: 'Pjevanje',
    piano: 'Klavir',
    guitar: 'Gitara',
    exercises: 'Vježbe',
    challenges: 'Izazovi',
    'ear-lab': 'Ear Lab',
    karaoke: 'Karaoke',
    jam: 'Jam',
    community: 'Zajednica',
    leaderboard: 'Poredak',
    'studio-night': 'Studio',
    compose: 'Skladanje',
    analysis: 'Analiza',
    settings: 'Postavke',

    // ── The same pages, to a screen reader ──
    full: select({
      path: 'Put „Uspon”',
      progress: 'Napredak u vježbanju',
      'voice-history': 'Poslušaj se: povijest snimki',
      singing: 'Pjevanje: vježbanje',
      piano: 'Klavir s notama koje padaju',
      guitar: 'Gitara: vježbanje',
      exercises: 'Vježbe pjevanja',
      jam: 'Jam: zajedničko pjevanje i sviranje',
      'studio-night': 'Studio: tvoji audioprojekti',
      compose: 'Skladanje melodija',
      analysis: 'Analiza glasa',
    }),

    // ── The four groups of the row at the top ──
    group: select({
      you: 'Ti',
      practice: 'Vježbanje',
      play: 'Zabava',
      create: 'Stvaranje',
      studio: 'Studio',
    }),
  } satisfies Translation<TabNamesMessages>,
  { sameAsEnglish: ['ear-lab', 'karaoke', 'jam', 'studio-night'] },
)

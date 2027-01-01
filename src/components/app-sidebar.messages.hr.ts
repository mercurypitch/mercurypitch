// ============================================================
// The panel at the side of the website's pages, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The six switches have room for eight characters, so the playhead is `Crta`
// here, the upright line one sees, and `pokazivač reprodukcije` in a
// sentence. `Tvoj ton` shows the note one is singing. The heading over the
// key, the octave and the scale names what stands under it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AppSidebarMessages } from './app-sidebar.messages'

export const MESSAGES = registerCatalog('i18n:app-sidebar.hr', {
  // ── The panel itself ──
  expand: 'Proširi bočnu traku',
  collapse: 'Sažmi bočnu traku',
  close: 'Zatvori izbornik',

  // ── The three buttons that explain the website ──
  learn: 'Uči',
  learnTip: 'Aplikacija objašnjena u kratkim poglavljima',
  guide: 'Upute',
  guideTip: 'Interaktivni vođeni obilasci',
  tour: 'Obilazak',
  tourTip: 'Kreni u vođeni obilazak ove stranice',

  // ── The voice that sings the notes ──
  character: 'Lik',
  voiceChosen: 'Odabrani glas: {voice}',

  // ── The key, the octave and the scale ──
  playbackSetup: 'Tonalitet i ljestvica',
  lowerOctave: 'Oktava niže',
  higherOctave: 'Oktava više',
  naturalMinor: 'Prirodni mol',
  customScales: 'Vlastite ljestvice',
  custom: 'Vlastita ljestvica',
  customTip: 'Izradi vlastitu ljestvicu',

  // ── Two headings ──
  mic: 'Mikrofon i osjetljivost',
  activity: 'Aktivnost',

  // ── What the page draws ──
  display: 'Prikaz',
  ball: 'Loptica',
  playhead: 'Crta',
  grid: 'Rešetka',
  notes: 'Note',
  stats: 'Rezultat',
  pitch: 'Tvoj ton',
} satisfies Translation<AppSidebarMessages>)

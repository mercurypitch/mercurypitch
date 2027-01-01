// ============================================================
// The panel at the side of the website's pages, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The six switches have room for eight characters, so the playhead is
// `Cursore` here and `la testina di riproduzione` in a sentence. `Voce` shows
// the singer's own pitch: `Intonazione` is three characters too long, and
// `Altezza` alone says how tall something is. The heading over the key, the
// octave and the scale names what stands under it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { AppSidebarMessages } from './app-sidebar.messages'

export const MESSAGES = registerCatalog('i18n:app-sidebar.it', {
  // ── The panel itself ──
  expand: 'Espandi la barra laterale',
  collapse: 'Comprimi la barra laterale',
  close: 'Chiudi il menu',

  // ── The three buttons that explain the website ──
  learn: 'Impara',
  learnTip: 'L’app spiegata in brevi capitoli',
  guide: 'Guida',
  guideTip: 'Visite guidate interattive',
  tour: 'Visita guidata',
  tourTip: 'Fai la visita guidata di questa pagina',

  // ── The voice that sings the notes ──
  character: 'Personaggio',
  voiceChosen: 'Hai scelto {voice}!',

  // ── The key, the octave and the scale ──
  playbackSetup: 'Tonalità e scala',
  lowerOctave: 'Un’ottava più giù',
  higherOctave: 'Un’ottava più su',
  naturalMinor: 'Minore naturale',
  customScales: 'Scale personalizzate',
  custom: 'Scala personalizzata',
  customTip: 'Crea una scala personalizzata',

  // ── Two headings ──
  mic: 'Microfono e sensibilità',
  activity: 'Attività',

  // ── What the page draws ──
  display: 'Vista',
  ball: 'Pallina',
  playhead: 'Cursore',
  grid: 'Griglia',
  notes: 'Note',
  stats: 'Punti',
  pitch: 'Voce',
} satisfies Translation<AppSidebarMessages>)

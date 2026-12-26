// ============================================================
// The Home note demo's tooltips, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { HomeNoteDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:home-note-demo.it', {
  band: 'La band suona qualche accordo in una tonalità, poi si ferma.',
  turn: 'Poi canta la nota che sa di casa, sulla luce del faro.',
  chord: 'Era la nota dell’ultimo accordo, non la nota di casa. Ascolta: casa.',
  home: 'Casa, dove gli accordi si posano: la luce si accende.',
} satisfies Translation<HomeNoteDemoMessages>)

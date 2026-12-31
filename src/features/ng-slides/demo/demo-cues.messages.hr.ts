// Ng slides' demonstration in Croatian (hr-HR): its tooltips.
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { NgSlidesDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:ng-slides-demo.hr', {
  // ── The tooltips, in the order they come ──
  jump: 'Kad skačeš s tona na ton, ostaju praznine.',
  break: 'Kad „ng” stane, stane i svjetlo.',
  lights: 'Klizi kroz svaki ton i most svijetli.',
  turn: 'Na najvišem tonu kreni natrag.',
  score: 'Rezultat je dio mosta koji osvijetliš.',
} satisfies Translation<NgSlidesDemoMessages>)

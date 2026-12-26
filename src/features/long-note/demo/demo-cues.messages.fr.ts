// ============================================================
// Long note's demo, in French (fr-FR): its tips and its own words
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Most tips stand beside the lantern, 75 to 105 px wide on a phone 360 px
// wide, so no two words are held together that would not fit there.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LongNoteDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:long-note-demo.fr', {
  // ── The tips, in the order they come ──
  lineYours: 'Cette\u00a0ligne, c’est ta note\u00a0:\u00a0{note}.',
  lineNote: 'Cette\u00a0ligne, c’est la note\u00a0:\u00a0{note}.',
  stops: 'À côté de la ligne, la lumière ne monte\u00a0plus.',
  breath: 'Respirer arrête la note.',
  fills: 'La lumière monte tant que tu restes sur la\u00a0ligne.',
  twelve:
    '12\u00a0secondes sur la ligne remplissent la lanterne à\u00a0moitié.',
  steady: 'Ensuite, plus ta note est stable, plus le haut se\u00a0remplit.',
  score: 'La stabilité fait monter le\u00a0score.',

  // ── The room's own words beside the demo kit's ──
  fast: '×4',
  fastLabel: 'Quatre fois plus vite',
  micHint: 'Appuie sur le micro, puis tiens ta\u00a0note.',
} satisfies Translation<LongNoteDemoMessages>)

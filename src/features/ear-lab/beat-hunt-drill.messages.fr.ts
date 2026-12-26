// ============================================================
// Beat Hunt, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The rate follows a colon in both verdicts, since it leaves its own noun
// out: `battements : 5,6 par seconde`, `battements : un toutes les 1,4 s`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { BeatHuntDrillMessages } from './beat-hunt-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-beat-hunt-drill.fr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · battements',
  description:
    'Deux paires de sons. L’une est juste\u00a0; dans l’autre, un des deux sons s’écarte de quelques cents, et la paire a des battements\u00a0: le volume enfle et retombe lentement, parce que les deux ondes sont tantôt en phase, tantôt décalées. Trouve la paire qui a des battements. L’écart se réduit jusqu’au battement le plus fin que ton oreille entend encore. Ce nombre, en cents, est ton résultat.',

  // ── Before the first question ──
  prompt: 'Deux paires de sons. Laquelle avait des battements\u00a0?',

  // ── The answer is due ──
  question:
    'Quelle paire avait des battements\u00a0: la première ou la\u00a0seconde\u00a0?',
  padsName: 'Quelle paire avait des battements\u00a0?',
  pad: select({ first: 'La première', second: 'La seconde' }),

  // ── The staircase's level ──
  caption: 'Écart',

  // ── The verdict, said over the stage ──
  right: select({
    first:
      'Oui. La première paire avait des battements\u00a0: {rate}, à {detune} d’écart.',
    second:
      'Oui. La seconde paire avait des battements\u00a0: {rate}, à {detune} d’écart.',
  }),
  wrong: select({
    first:
      'La première paire avait des battements\u00a0: {rate}, à {detune} d’écart.',
    second:
      'La seconde paire avait des battements\u00a0: {rate}, à {detune} d’écart.',
  }),
  widens: 'L’écart\u00a0s’agrandit.',
} satisfies Translation<BeatHuntDrillMessages>)

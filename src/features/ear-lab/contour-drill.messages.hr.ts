// ============================================================
// Contour, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `Gore` in a sentence of its own is also "worse", so there a way has its
// noun: `To je kretanje prema gore.` The three pads and `Točno. Gore.` go
// without it.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { ContourDrillMessages } from './contour-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-contour-drill.hr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · smjer',
  description:
    'Dva kratka tona: gore, dolje ili isto? Lako je dok se razlike ne smanje: u najtežim pitanjima iznose četvrt tona i manje, pa prije smjera treba čuti da su to uopće dva različita\u00a0tona.',

  // ── Before a run ──
  prompt: 'Dva kratka tona. Kamo ide drugi?',

  // ── The answer is due ──
  question: 'Kamo ide drugi ton?',

  // ── The answer, in the verdict and after it ──
  alone: select({ up: 'Gore', down: 'Dolje', same: 'Isto' }),
  inLine: select({
    up: 'kretanje prema gore',
    down: 'kretanje prema dolje',
    same: 'isti ton',
  }),

  // ── After a miss ──
  compareAnswer: select({
    up: 'kretanje prema gore',
    down: 'kretanje prema dolje',
    same: 'isti ton',
  }),
  comparePick: select({
    up: 'kretanje prema gore',
    down: 'kretanje prema dolje',
    same: 'isti ton',
  }),
} satisfies Translation<ContourDrillMessages>)

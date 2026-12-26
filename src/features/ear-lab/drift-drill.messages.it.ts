// ============================================================
// Drift's words, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The figure stands behind a colon with its sign, `+3,4%`: `dell’8%` and
// `del 3,4%` would each want an article of their own.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { DriftDrillMessages } from './drift-drill.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-drift-drill.it',
  {
    // ── On its "?" sheet ──
    measures: '{faculty} · tempo',
    description:
      'Undici clic. Nei primi cinque il tempo resta stabile; negli altri accelera un po’, rallenta un po’ o resta stabile. Indica che cosa fa. La deriva si riduce fino al più piccolo cambio di tempo che noti ancora. Quel numero, in percentuale, è il tuo risultato. In una serie su tre il tempo resta stabile fino alla fine: puntare sempre su una direzione non ti porta\u00a0lontano.',

    // ── Before the first question ──
    prompt: 'Una serie di clic. Il tempo resta stabile, accelera o rallenta?',

    // ── The answer is due ──
    question: 'Il tempo resta stabile, accelera o rallenta?',
    padsName: 'Il tempo resta stabile, accelera o rallenta?',
    // What the tempo did, as in the question.
    pad: select({ steady: 'Stabile', faster: 'Accelera', slower: 'Rallenta' }),

    // ── The staircase's level ──
    caption: 'Deriva',

    // ── The verdict, said over the stage ──
    right: select({
      steady: 'Sì. È rimasto stabile.',
      faster: 'Sì. Il tempo ha accelerato: +{percent}.',
      slower: 'Sì. Il tempo ha rallentato: −{percent}.',
    }),
    wrong: select({
      steady: 'È rimasto stabile.',
      faster: 'Il tempo ha accelerato: +{percent}.',
      slower: 'Il tempo ha rallentato: −{percent}.',
    }),
    widens: 'La\u00a0deriva\u00a0aumenta.',
  } satisfies Translation<DriftDrillMessages>,
  { sameAsEnglish: ['measures'] },
)

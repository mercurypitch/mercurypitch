// ============================================================
// The Mercury Index and its glass, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// The marks come one after another in one sentence, so none of them has a
// comma or a colon of its own.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MercuryIndexMessages } from './mercury-index.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-mercury-index.de',
  {
    // ── The number, and what stands beside it ──
    name: 'Mercury Index',
    notSealed: 'Nicht versiegelt',
    sealed: 'Versiegelt',
    calibrate: 'Kalibrieren',

    // ── On the glass ──
    unmarked: 'Ohne Marke',

    // ── The glass, to a screen reader ──
    glassUnmarked: 'Das Glas, ohne Marke: noch kein Mercury Index',
    glass: 'Das Glas: {marks}, auf einer Skala von {lo} bis {hi}',
    sealedOn: 'am {date} bei {index} versiegelt',
    sealedAt: 'bei {index} versiegelt',
    notYetSealed: 'noch nicht versiegelt',
    oldMark: 'die alte Marke bei {index} nur noch schwach',
    estimate: 'die Schätzung aus den Übungen bei {index}',
  } satisfies Translation<MercuryIndexMessages>,
  { sameAsEnglish: ['name'] },
)

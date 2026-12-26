// ============================================================
// The Mercury Index and its glass, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The marks come one after another in one sentence, so none of them has a
// comma or a colon of its own.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MercuryIndexMessages } from './mercury-index.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-mercury-index.fr',
  {
    // ── The number, and what stands beside it ──
    name: 'Mercury Index',
    notSealed: 'Non scellé',
    sealed: 'Scellé',
    calibrate: 'Calibrer',

    // ── On the glass ──
    unmarked: 'À calibrer',

    // ── The glass, to a screen reader ──
    glassUnmarked: 'La colonne, sans marque\u00a0: pas encore de Mercury Index',
    glass: 'La colonne\u00a0: {marks}, sur une échelle de {lo} à {hi}',
    sealedOn: 'indice scellé à {index} le {date}',
    sealedAt: 'indice scellé à {index}',
    notYetSealed: 'pas encore scellé',
    oldMark: 'l’ancienne marque en plus pâle à {index}',
    estimate: 'estimation de tes séances à {index}',
  } satisfies Translation<MercuryIndexMessages>,
  { sameAsEnglish: ['name'] },
)

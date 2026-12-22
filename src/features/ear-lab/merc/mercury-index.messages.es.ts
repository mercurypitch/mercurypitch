// ============================================================
// The Mercury Index and its glass, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// What is sealed here is the Index, `sellado`; a run or a reading is
// `sellada`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MercuryIndexMessages } from './mercury-index.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-mercury-index.es',
  {
    // ── The number, and what stands beside it ──
    name: 'Mercury Index',
    notSealed: 'Sin sellar',
    sealed: 'Sellado',
    calibrate: 'Calibrar',

    // ── On the glass ──
    unmarked: 'Sin marcar',

    // ── The glass, to a screen reader ──
    glassUnmarked: 'El cristal, sin marcar: aún no hay Mercury Index',
    glass: 'El cristal: {marks}, en una escala de {lo} a {hi}',
    sealedOn: 'sellado en {index} el {date}',
    sealedAt: 'sellado en {index}',
    notYetSealed: 'aún sin sellar',
    oldMark: 'la marca anterior, en {index}, sigue tenue',
    estimate: 'estimación de la práctica {index}',
  } satisfies Translation<MercuryIndexMessages>,
  { sameAsEnglish: ['name'] },
)

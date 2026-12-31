// ============================================================
// The Mercury Index and its glass, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The Index is masculine, and the glass is the Column: `stupac`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MercuryIndexMessages } from './mercury-index.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-mercury-index.hr',
  {
    // ── The number, and what stands beside it ──
    name: 'Mercury Index',
    notSealed: 'Nije\u00a0zapečaćen',
    sealed: 'Zapečaćen',
    calibrate: 'Kalibriraj',

    // ── On the glass ──
    unmarked: 'Bez\u00a0oznake',

    // ── The glass, to a screen reader ──
    glassUnmarked: 'Stupac bez oznake: Mercury Index još nije zapečaćen',
    glass: 'Stupac: {marks}, na skali od {lo} do {hi}',
    sealedOn: 'Mercury Index {index}, zapečaćen {date}',
    sealedAt: 'Mercury Index {index}, zapečaćen',
    notYetSealed: 'Mercury Index još nije zapečaćen',
    oldMark: 'stara crta na {index}, sad blijeda',
    estimate: 'procjena iz vježbanja {index}',
  } satisfies Translation<MercuryIndexMessages>,
  { sameAsEnglish: ['name'] },
)

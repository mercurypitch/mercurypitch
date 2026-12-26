// ============================================================
// The Mercury Index, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The glass is `la colonnina`, and the Index goes with `sigillato`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { MercuryIndexMessages } from './mercury-index.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-mercury-index.it',
  {
    // ── The number, and what stands beside it ──
    name: 'Mercury Index',
    notSealed: 'Non sigillato',
    sealed: 'Sigillato',
    calibrate: 'Calibra',

    // ── On the glass ──
    unmarked: 'Da segnare',

    // ── The glass, to a screen reader ──
    glassUnmarked: 'La colonnina, da segnare: ancora nessun Mercury Index',
    glass: 'La colonnina: {marks}, su una scala da {lo} a {hi}',
    sealedOn: 'Mercury Index sigillato a {index} ({date})',
    sealedAt: 'Mercury Index sigillato a {index}',
    notYetSealed: 'non ancora sigillato',
    oldMark: 'il vecchio segno a {index}, ora più tenue',
    estimate: 'stima delle tue sessioni a {index}',
  } satisfies Translation<MercuryIndexMessages>,
  { sameAsEnglish: ['name'] },
)

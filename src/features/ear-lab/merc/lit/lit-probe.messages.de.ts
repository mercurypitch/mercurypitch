// ============================================================
// The glass orb's words, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LitProbeMessages } from './lit-probe.messages'

export const MESSAGES = registerCatalog('i18n:ear-lit-probe.de', {
  atRest: 'Eine Glaskugel über der Tonleiter',
  cadence: 'Eine Glaskugel, Akkord {chord} von 4 der Kadenz',
  ringing: 'Eine Glaskugel, der Ton klingt',
  told: 'Eine Glaskugel über der Tonleiter: {degree}',
  home: 'Zuhause',
} satisfies Translation<LitProbeMessages>)

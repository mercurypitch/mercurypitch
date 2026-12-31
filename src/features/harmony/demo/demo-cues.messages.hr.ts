// Harmony's demonstration in Croatian (hr-HR): its tooltips.
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { HarmonyDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:harmony-demo.hr', {
  call: 'Prvo ja pjevam svoju frazu: tirkizna svjetla.',
  yours: 'Onda otpjevaj svoju, tercu iznad moje: zlatna svjetla.',
  unison:
    'To je bio moj ton, a ne tvoj. Slušaj: moj ton, onda terca iznad njega.',
  harmony: 'Tercu iznad do samog kraja: pale se sva zlatna svjetla.',
} satisfies Translation<HarmonyDemoMessages>)

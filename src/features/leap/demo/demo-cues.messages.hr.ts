// Leap's demonstration in Croatian (hr-HR): its tooltips.
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LeapDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:leap-demo.hr', {
  call: 'Prvo ja pjevam svoj ton, na svojoj izbočini.',
  leap: 'Ponovi moj ton, onda skoči prema gore, u pojas svjetla.',
  short: 'Premalen skok, pa fenjer ostaje taman. Slušaj: moj ton, onda skok.',
  lands: 'Ton ostaje u svjetlu: skok je uspio i fenjer se pali.',
} satisfies Translation<LeapDemoMessages>)

// ============================================================
// The Leap demo's tooltips, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LeapDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:leap-demo.de', {
  call: 'Zuerst singe ich meinen Ton, auf meinem Felsvorsprung.',
  leap: 'Sing meinen Ton nach, dann spring hinauf zum Lichtstreifen.',
  short:
    'Nicht weit genug, darum bleibt die Laterne dunkel. Hör zu: mein Ton, dann der Sprung.',
  lands: 'Im Licht gehalten: Sprung getroffen, und die Laterne leuchtet.',
} satisfies Translation<LeapDemoMessages>)

// ============================================================
// The Harmony demo's tooltips, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { HarmonyDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:harmony-demo.de', {
  call: 'Zuerst singe ich meine Phrase: Die Lichter leuchten türkis.',
  yours: 'Dann sing deine, eine Terz über meiner: die goldenen Lichter.',
  unison:
    'Das war mein Ton, nicht deiner. Hör zu: mein Ton, dann die Terz darüber.',
  harmony: 'Durchgehend eine Terz darüber: Alle goldenen Lichter leuchten.',
} satisfies Translation<HarmonyDemoMessages>)

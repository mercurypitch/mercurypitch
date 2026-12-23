// ============================================================
// The Echo demo's tooltips, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EchoDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:echo-demo.de', {
  call: 'Zuerst singe ich die Phrase. Jeder Ring ist ein Ton.',
  early: 'Zu früh. Warte meinen letzten Ton ab.',
  flat: 'Zu tief, darum bleibt der Stern dunkel. Sing den Ton etwas höher.',
  lands: 'Auf dem Ton: Sein Stern leuchtet.',
  joins: 'Jeder Ton getroffen. Jetzt steht die Phrase am Himmel.',
  score: 'Jeder getroffene Ton zählt.',
} satisfies Translation<EchoDemoMessages>)

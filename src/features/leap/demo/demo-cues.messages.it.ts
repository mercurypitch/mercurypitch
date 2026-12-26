// ============================================================
// The Leap demo's tooltips, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LeapDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:leap-demo.it', {
  call: 'Prima canto la mia nota, sulla mia sporgenza.',
  leap: 'Ripeti la mia nota, poi salta su, nella fascia di luce.',
  short:
    'Troppo corto, e la lanterna resta spenta. Ascolta: la\u00a0mia nota, poi il salto.',
  lands:
    'La nota resta nella luce: il salto è riuscito e la lanterna si accende.',
} satisfies Translation<LeapDemoMessages>)

// ============================================================
// The Harmony demo's tooltips, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
// "I" is Merc.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { HarmonyDemoMessages } from './demo-cues.messages'

export const MESSAGES = registerCatalog('i18n:harmony-demo.es', {
  call: 'Primero canto mi frase: las luces turquesa.',
  yours:
    'Luego canta la tuya, una tercera por encima de la mía: las luces doradas.',
  unison:
    'Esa era mi nota, no la tuya. Escucha: mi nota y luego la tercera por encima.',
  harmony:
    'Una tercera por encima, de principio a fin: todas las luces doradas se encienden.',
} satisfies Translation<HarmonyDemoMessages>)

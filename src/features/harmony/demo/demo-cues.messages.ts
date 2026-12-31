// ============================================================
// The Harmony demo's tooltips, the messages
// ============================================================
//
// TRANSLATOR NOTE. The demo plays two takes of a line of Harmony with a
// voice singing, and these tooltips say what happens as it happens. Merc
// (the voice says "I" and "my") sings his line, the teal lamps; the voice
// sings the harmony after him, the gold lamps, a third above. In the first
// take it sings his own note for the second, and he answers with his note
// and the third above it; in the second it holds a third above all the
// way. Each tooltip stays up a few seconds: keep it about as long as the
// English.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // Once his line is sounding.
  call: 'I sing my line first: the teal lamps.',
  // The first gold lamp lit.
  yours: 'Then sing yours, a third above mine: the gold lamps.',
  // The first take sang his note instead of the third, and he answers.
  unison:
    'That was my note, not yours. Listen: my note, then the third above it.',
  // The second take's last note lands.
  harmony: 'A third above all the way: every gold lamp lights.',
} as const

export type HarmonyDemoMessages = typeof EN

export const HARMONY_DEMO = /* @__PURE__ */ defineCopy(
  'i18n:harmony-demo',
  EN,
  {
    es: () => import('./demo-cues.messages.es'),
    de: () => import('./demo-cues.messages.de'),
    fr: () => import('./demo-cues.messages.fr'),
    it: () => import('./demo-cues.messages.it'),
    hr: () => import('./demo-cues.messages.hr'),
  },
)

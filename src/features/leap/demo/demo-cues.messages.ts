// ============================================================
// The Leap demo's tooltips, the messages
// ============================================================
//
// TRANSLATOR NOTE. The demo plays two takes of a leap with a voice
// singing, and these tooltips say what happens as it happens. Merc (the
// voice says "I" and "my") sings his note on his ledge; the voice sings it
// back, then leaps up to the band of light on the far ledge, where the
// lantern is. In the first take it falls short and the lantern stays dark;
// in the second it holds in the light and the lantern lights. Each tooltip
// stays up a few seconds: keep it about as long as the English.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // Once his note is sounding.
  call: 'I sing my note first, on my ledge.',
  // His note sung back and landed, before the leap.
  leap: 'Sing my note back, then leap up to the band of light.',
  // The first take's leap falls short.
  short: 'Short, so the lantern stays dark. Listen: my note, then the leap.',
  // The second take's leap lands.
  lands: 'Held in the light: the leap lands, and the lantern lights.',
} as const

export type LeapDemoMessages = typeof EN

export const LEAP_DEMO = /* @__PURE__ */ defineCopy('i18n:leap-demo', EN, {
  es: () => import('./demo-cues.messages.es'),
  de: () => import('./demo-cues.messages.de'),
  fr: () => import('./demo-cues.messages.fr'),
  it: () => import('./demo-cues.messages.it'),
  hr: () => import('./demo-cues.messages.hr'),
})

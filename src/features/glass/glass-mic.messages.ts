// ============================================================
// Break glass with your voice, the messages about the microphone
// ============================================================
//
// TRANSLATOR NOTE. The screen between the first page and the singing asks for
// the microphone in the words of src/lib/mic-panel.messages.ts, which Voice
// Mirror draws too. These two lines on it are this page's alone.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // Under the title, on every state of the screen.
  here: 'We analyze your voice right here in your browser.',
  // Under `quiet` of mic-panel.messages.ts, where the device has one microphone.
  quietWays:
    "Close other apps that might be using the mic, check the browser's microphone permission, then test again.",
} as const

export type GlassMicMessages = typeof EN

export const GLASS_MIC = /* @__PURE__ */ defineCopy('i18n:glass-mic', EN, {
  es: () => import('./glass-mic.messages.es'),
  de: () => import('./glass-mic.messages.de'),
  fr: () => import('./glass-mic.messages.fr'),
  it: () => import('./glass-mic.messages.it'),
  hr: () => import('./glass-mic.messages.hr'),
})

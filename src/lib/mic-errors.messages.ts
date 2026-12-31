// ============================================================
// Why the microphone did not start, the messages
// ============================================================
//
// TRANSLATOR NOTE. Somebody turned the microphone on, on the website, and it
// did not come. One of these says why: in the corner of the page, or in red
// where the microphone's button is.
//
// The phone app says its own (`micFailed` in
// src/components/room-kit/room-kit.messages.ts).

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The browser asked and the answer was no, or it was no from before.
  denied:
    'Microphone access was denied. Allow microphone access in your browser to continue.',
  // Another program has it.
  busy: 'The microphone is in use by another app or browser tab.',
  // Another tab of this website has it. "Use it here" is a button's: say it
  // as `useHere` in src/components/mic-handoff.messages.ts.
  otherTab:
    'Another Mercury Pitch tab is using your microphone. Use it here instead to move it over.',
  // The device has none.
  none: 'No microphone was found.',
  // The browser is too old, or forbids it on this page.
  unsupported: 'This browser cannot use a microphone.',
  // Somebody picked another microphone while this one was opening.
  switched: 'The input changed before it opened.',
  // It did not come, and nobody can say why.
  unknown: 'The microphone is unavailable.',
} as const

export type MicErrorsMessages = typeof EN

export const MIC_ERRORS = /* @__PURE__ */ defineCopy('i18n:mic-errors', EN, {
  es: () => import('./mic-errors.messages.es'),
  de: () => import('./mic-errors.messages.de'),
  fr: () => import('./mic-errors.messages.fr'),
  it: () => import('./mic-errors.messages.it'),
  hr: () => import('./mic-errors.messages.hr'),
})

/**
 * The same words in plain English, for the phone app: it shows none of them,
 * and its bundle holds no messages without their translations. Read behind
 * `IS_NATIVE_BUILD ? ... : ...`.
 */
export const MIC_ERRORS_ENGLISH: Readonly<Record<keyof typeof EN, string>> = EN

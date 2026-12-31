// ============================================================
// Break glass with your voice, the messages about the microphone
// ============================================================
//
// TRANSLATOR NOTE. The screen between the first page and the singing: it asks
// the browser for the microphone, listens for a moment, and helps when it
// hears little. What a browser says of a microphone that did not open stands
// in src/lib/mic-errors.messages.ts.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  title: 'One thing first',
  here: 'We analyze your voice right here in your browser.',
  // While the browser's own question is up.
  waiting: 'Waiting for microphone permission…',

  // ── It listens ──
  // "ahh" is the sound to make: write it as people of your language write it.
  checking: 'Checking your microphone. Say "ahh"…',
  // {mic} is the microphone's name, as the computer gives it.
  listeningTo: 'Listening to: {mic}',

  // ── It hears little ──
  quiet: "We're not hearing much from your microphone.",
  // With one microphone.
  quietWays:
    "Close other apps that might be using the mic, check the browser's microphone permission, then test again.",
  // With several. {mic} is the name of the one in use, in bold; `unnamed` is
  // for a browser that gives none. "here" is the list under this line.
  picked: select({
    named:
      "The browser picked {mic}. If that's not the mic in front of you, switch it here and test again.",
    unnamed:
      "The browser picked a default input. If that's not the mic in front of you, switch it here and test again.",
  }),
  // Over that list, in capitals (the stylesheet's), and in it for a microphone
  // without a name.
  microphone: 'Microphone',
  testAgain: 'Test again',
  continueAnyway: 'Continue anyway',

  // ── It did not open ──
  // Where the browser gave no reason: of the first one, and of one the singer
  // chose from the list.
  refused: 'Microphone access was denied. Allow mic access to continue.',
  notOpened: 'Could not open that microphone.',
  tryAgain: 'Try again',
  backToStart: 'Back to start',
} as const

export type GlassMicMessages = typeof EN

/**
 * The longest text each tight place holds, drawn at its full length in English
 * and in Spanish at 390 by 844: the words of a button, Outfit 600 at 15 px, in
 * 260 px, one line each.
 */
const BUDGETS = {
  testAgain: 33,
  continueAnyway: 32,
  tryAgain: 33,
  backToStart: 32,
} as const

export const GLASS_MIC = /* @__PURE__ */ defineCopy(
  'i18n:glass-mic',
  EN,
  {},
  { budgets: BUDGETS },
)

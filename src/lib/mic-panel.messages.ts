// ============================================================
// A page asks for the microphone, the messages
// ============================================================
//
// TRANSLATOR NOTE. The screen between a page's start and the singing: it asks
// the browser for the microphone, listens for a moment, and helps when it
// hears little. Two pages of the website draw it with these words, "Break
// glass with your voice" (src/features/glass) and Voice Mirror
// (src/features/mirror), so a line here has to be true on both and names
// neither of them, nor anything that stands on one of them alone.
//
// What one page says and the other does not is in that page's messages
// (glass-mic.messages.ts, and `quietAdvice` in mirror-run.messages.ts). What a
// browser says of a microphone that did not open is in mic-errors.messages.ts.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  title: 'One thing first',
  // While the browser's own question is up.
  waiting: 'Waiting for microphone permission…',

  // ── It listens ──
  // "ahh" is the sound to make: write it as people of your language write it.
  checking: 'Checking your microphone. Say "ahh"…',
  // Under it. {mic} is the microphone's name, as the device gives it: "USB
  // Mic".
  listeningTo: 'Listening to: {mic}',

  // ── It hears little ──
  // Voice Mirror says it on a second screen too, alone, under its buttons.
  quiet: "We're not hearing much from your microphone.",
  // Under it, where the device has several. {mic} is the name of the one in
  // use, in bold; `unnamed` is for a browser that gives none. "here" is the
  // list under this line.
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
  denied: 'Microphone access was denied. Allow mic access to continue.',
  notOpened: 'Could not open that microphone.',
  // Another tab of this website has it. "Close" is what one does to a tab.
  otherTab:
    'Another Mercury Pitch tab is using your microphone. Close that tab, then try again.',
  // Voice Mirror has it under a free take with too little in it as well.
  tryAgain: 'Try again',
  backToStart: 'Back to start',
} as const

export type MicPanelMessages = typeof EN

/**
 * The longest text each tight place holds, drawn at its full length in English
 * and in Spanish at 390 by 844. Where both pages have the place, it is the
 * narrower of the two:
 *
 *   title            one line of 350 px, 700 at 27.2 px (Voice Mirror)
 *   microphone       one line of 320 px, capitals at 10 px (Voice Mirror)
 *   testAgain,       a button's words on one line, Outfit 600 at 15 px, in
 *   continueAnyway,  260 px (Break a glass). In Voice Mirror `tryAgain` and
 *   tryAgain,        `backToStart` stand side by side up to 22 characters
 *   backToStart      together, and one under the other past that
 */
const BUDGETS = {
  title: 24,
  microphone: 39,
  testAgain: 33,
  continueAnyway: 32,
  tryAgain: 33,
  backToStart: 32,
} as const

export const MIC_PANEL = /* @__PURE__ */ defineCopy(
  'i18n:mic-panel',
  EN,
  {
    es: () => import('./mic-panel.messages.es'),
    de: () => import('./mic-panel.messages.de'),
    fr: () => import('./mic-panel.messages.fr'),
    it: () => import('./mic-panel.messages.it'),
    hr: () => import('./mic-panel.messages.hr'),
  },
  { budgets: BUDGETS },
)

// ============================================================
// Which microphone Merc hears, and what to try, the messages
// ============================================================
//
// TRANSLATOR NOTE. Part of the first note, a step of the website's welcome.
// Under the drawing that moves with the voice stand two small buttons. One
// names the microphone in use and opens a list of all of them; the other
// opens what to try when nothing is heard. Merc, the small figure who lives
// on the website, is the one who listens.
//
// An input is what a computer can record from: a microphone, a headset, a
// socket for a cable. What kind each one is ("Built-in", "USB") stands beside
// it, in words of other files.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── The two buttons ──
  // To a screen reader only, before the name of the microphone.
  inUse: 'Microphone in use:',
  // That name, where the browser gives none.
  yours: 'Your microphone',
  // "Mic" is short for microphone: a question, as somebody would ask it who
  // wants to help.
  notBehaving: 'Mic not behaving?',

  // ── The list of microphones ──
  // One with no name, by its number in the list.
  numbered: 'Microphone {n}',
  // Small, in a pill beside a name. The one in use; the same one, when it
  // carries no sound at all (also small over the page's title then); the one
  // the computer itself would use.
  listening: 'Listening',
  noSignal: 'No signal',
  systemDefault: 'System default',
  // The button on each of the others, and while that one opens.
  useThis: 'Use this',
  opening: 'Opening…',
  // Under one that was picked and sent nothing.
  silentPick: 'No sound came from this one, not even room noise. Try another.',
  // Under a list of one.
  onlyOne: 'This is the only microphone your browser can see.',

  // ── What to try, in the order worth trying it ──
  // The first is there when the browser lists microphones: their names are on
  // the first button, right above.
  fixPick:
    "Tap the microphone's name above to switch to the one you're singing into.",
  // An audio interface is a small box that a microphone plugs into, and gain
  // is how far its knob is turned up.
  fixMuted:
    "Check it isn't muted: a switch on the mic or headset, your system's sound settings, or the gain on an audio interface.",
  // Apps to meet, to record or to broadcast with.
  fixApps:
    'Close anything that may be holding the microphone: meeting, recording or streaming apps, and any other MercuryPitch tab.',
  // Under them: why the page cannot name the culprit.
  fixLimit:
    "Your browser can't see other apps, so it can't say when one of them has the microphone.",
} as const

export type FirstLightMicMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build at 320 px.
 *
 *   yours,         a button's one line of 200 px, Inter 500 at 13.8 px (7 px a
 *   notBehaving    character). The name is cut with three dots past it
 *   listening,     a pill of its own line, Inter 600 at 11.5 px (6), among
 *   noSignal,      others that wrap as a row. `noSignal` is small over the
 *   systemDefault  page's title too, where 32 fit
 *   useThis,       never wraps, Inter 600 at 13.4 px (7). At 12 the
 *   opening        microphone's name beside it has 82 px left
 */
const BUDGETS = {
  yours: 28,
  notBehaving: 28,
  listening: 30,
  noSignal: 30,
  systemDefault: 30,
  useThis: 12,
  opening: 12,
} as const

export const FIRST_LIGHT_MIC = /* @__PURE__ */ defineCopy(
  'i18n:first-light-mic',
  EN,
  {},
  { budgets: BUDGETS },
)

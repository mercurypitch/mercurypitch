// ============================================================
// The microphone check, the messages
// ============================================================
//
// TRANSLATOR NOTE. In Settings, under Singing, one can check the microphone.
// At the top is a moving picture of the sound with a small piano under it, and
// a button that starts the check. Under it a card says how the microphone is
// doing (mic-verdict.messages.ts). Then come four lists: the inputs the
// computer has, its outputs, what is known of the microphone in use
// (mic-facts.messages.ts), and what has happened to it
// (mic-changes.messages.ts).
//
// An input is whatever sends sound to the computer: a microphone, a webcam, a
// box for a guitar. An output is a loudspeaker or headphones. They keep the
// names the computer gives them, as "Scarlett 4i4 USB". "MercuryPitch" is the
// website and stays as it is.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The buttons of the check ──
  // The one that starts it lies in the middle of the picture. While the
  // microphone opens it says `opening` and cannot be pressed.
  start: 'Start mic check',
  opening: 'Opening…',
  stop: 'Stop',
  // In the card, when something is wrong: close the microphone and open it
  // again; and listen to the input that the computer now takes by default.
  // The third such button is `useHere` in mic-handoff.messages.ts.
  reopen: 'Reopen the microphone',
  listenToDefault: 'Listen to the new default',

  // ── The note one holds ──
  // In a corner of the picture, beside the note's name: how far off it is,
  // and how many times a second it swings. A hundred cents are a semitone.
  // "Sharp" is above the note, "flat" below it.
  inTune: 'in tune',
  sharp: plural({ other: '{n} cents sharp' }),
  flat: plural({ other: '{n} cents flat' }),
  hertz: '{hz} Hz',

  // ── The inputs ──
  inputs: 'Inputs',
  // Under the heading, while the computer keeps their names to itself. Until
  // then an input is "Input 1" and an output "Output 1", by its place in the
  // list: `inputNumber` and `outputNumber` in guitar-tools.messages.ts.
  namesLater: 'Names appear once you allow the microphone.',
  noInputs: 'No inputs are connected.',
  // Other parts of the website use the same microphone, so it cannot be
  // changed now. {names} is a list of them with commas: "Karaoke, Voice
  // control". "There" is at their place.
  cutOff: 'Switching inputs now would cut off {names}. Stop it there first.',
  // Small labels behind an input's name: the one this check listens to, the
  // one the computer takes by default, and the one it takes for calls. What
  // kind of thing it is stands behind them ("USB", "Webcam"). The Guitar page
  // says "System default" as well, at the top of a list to pick from, where it
  // leaves the choice to the computer. Here it is said of one device.
  listening: 'Listening',
  systemDefault: 'System default',
  callsDefault: 'Default for calls',
  // The button at each of the others: listen to this one.
  listen: 'Listen',
  // Once the singer has picked one. {name} is its name, and the second text is
  // for one without a name. "Reload" is to load the page again.
  pinned:
    "MercuryPitch is using {name} until you reload. To keep it, make it the default input in your system's sound settings.",
  pinnedUnnamed:
    "MercuryPitch is using the input you picked until you reload. To keep it, make it the default input in your system's sound settings.",
  useDefault: 'Use the system default',

  // ── The outputs ──
  outputs: 'Outputs',

  // ── What we know ──
  // A list of facts, each a word in front and its value behind: may this site
  // listen; which input it hears; the sound's format; and which other parts
  // of the website have the microphone open in this tab.
  facts: 'What we know',
  permission: 'Permission',
  hearing: 'Hearing',
  format: 'Format',
  holders: 'Also using it here',
  noHolders: 'Nothing else in this tab',
  // Under the facts.
  blind:
    'A browser cannot see other apps. When one takes the microphone, it shows up here as a paused input, pure silence or a device that went away.',

  // ── What changed ──
  changes: 'What changed',
  noChanges:
    "Nothing yet. Plug something in, switch your system's input, or start a call elsewhere, and it will show up here.",
} as const

export type MicCheckMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in Settings: a button
 * never wraps, so at a window of 320 px, and the facts at 390 px.
 *
 *   start, opening   the button on the picture, 172 px of Inter 700 at 14.4 px
 *              (7.6 px a letter)
 *   stop       beside the bar of how loud it is, which keeps 140 px: 74 px of
 *              Inter 600 at 12.8 px (6.5)
 *   reopen, listenToDefault   the button under what is wrong, 207 px in the
 *              same letters, and so `useHere` in mic-handoff.messages.ts
 *   listen     at the end of an input's line, whose name keeps 100 px: 64 px
 *              of Inter 600 at 11.84 px (6.3)
 *   the facts  the word in front, of Inter 400 at 12.16 px (6). All four have
 *              the width of the longest, and with 21 letters, 132 px, their
 *              values keep 180
 *
 * A label behind an input's name moves to the next line when it is long.
 */
const BUDGETS = {
  start: 22,
  opening: 22,
  stop: 11,
  reopen: 32,
  listenToDefault: 32,
  listen: 10,
  permission: 21,
  hearing: 21,
  format: 21,
  holders: 21,
} as const

export const MIC_CHECK = /* @__PURE__ */ defineCopy(
  'i18n:mic-check',
  EN,
  {},
  { budgets: BUDGETS },
)

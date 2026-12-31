// ============================================================
// The microphone's notices, the messages: what it hears, and what it misses
// ============================================================
//
// TRANSLATOR NOTE. Short notices about the microphone, each shown for a
// few seconds over the screen, some with one button: that it is off while
// a melody plays, that no sound or too little reaches it, that noise in the
// room is setting off notes nobody sang, and the check that sets how much
// sound the microphone needs to hear a note.
//
//   a note        a pitch the app hears and scores
//   scored        marked for how close a note came to the one it should be
//   input         what the app listens through: the microphone, or another
//                 input the singer picked
//   input gain    how far the input is turned up
//
// "Mercury Pitch" is the app's name and stays as it is. "Noisy" names
// the setting for the noisiest rooms, by the name its screen shows, in quotes
// as the English writes it.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── While a melody plays ──
  // The microphone is off, hears nothing, or hears too little to track.
  micOff:
    'Your mic is off. Turn it on to be heard and scored while you play along.',
  noInput:
    'Your mic is on, but no usable input is reaching Mercury Pitch. Check the selected input and close other tabs or apps using it.',
  tooQuiet:
    'Input is too weak for pitch tracking. Move closer, check the input gain, and close other tabs or apps using this mic.',
  // Once, the first time a melody plays with the microphone off, with a
  // button that turns it on.
  nudge:
    'Your mic is off. Enable it so your practice is heard and scored. You can always toggle it with the mic button.',
  enableMic: 'Enable mic',

  // ── Noise in the room sets off notes nobody sang ──
  // The notice's title.
  microphone: 'Microphone',
  noisy:
    'Background noise is triggering false notes. Try the "Noisy" setting, or move somewhere quieter.',
  // The same, with the setting for the noisiest rooms already on.
  noisyStill:
    'Background noise is still triggering false notes. A quieter spot will score truer.',
  // Its button, which opens the microphone's settings.
  openMicSettings: 'Open mic settings',

  // ── The check, from a Run button ──
  // It needs the microphone, and the microphone did not turn on: no
  // permission, or another app has it.
  calibrateNeedsMic: 'Enable your mic to auto-calibrate.',
  // It listens to the room for a moment, then picks one of three settings
  // by how noisy the room is. The quoted word names the setting it picked.
  calibrating: 'Calibrating. Stay quiet for a moment…',
  calibrated: select({
    quiet: 'Mic sensitivity set to "quiet" (room noise).',
    home: 'Mic sensitivity set to "home" (room noise).',
    noisy: 'Mic sensitivity set to "noisy" (room noise).',
  }),
} as const

export type MicFeedbackMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build at 390 by 844 from the classes the notice draws: a
 * slot's width over the wider of an English and a Spanish sample's average
 * advance in its font. A notice's button keeps at most half of the pill's
 * 356 px, beside its words: 148 px of Inter 650 at 14 px (7.06 px a
 * character), less the button's padding and border.
 */
const BUDGETS = {
  enableMic: 20,
  openMicSettings: 20,
} as const

export const MIC_FEEDBACK = /* @__PURE__ */ defineCopy(
  'i18n:mic-feedback',
  EN,
  {
    es: () => import('./mic-feedback.messages.es'),
    de: () => import('./mic-feedback.messages.de'),
    fr: () => import('./mic-feedback.messages.fr'),
    it: () => import('./mic-feedback.messages.it'),
    hr: () => import('./mic-feedback.messages.hr'),
  },
  { budgets: BUDGETS },
)

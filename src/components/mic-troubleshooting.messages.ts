// ============================================================
// A microphone that does not behave, the messages
// ============================================================
//
// TRANSLATOR NOTE. Before a challenge on the website, one closed line with a
// small microphone asks whether the microphone misbehaves. A press opens it,
// and under it stands what to know and what to try. "Mic" and "microphone" are
// the same thing. "Mercury Pitch" is the website and stays as it is.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The line that opens it, a question to the singer about the thing.
  title: 'Mic not behaving?',
  // First in it, while the microphone is off. Once it is on, a bar shows what
  // it hears (mic-level-meter.messages.ts).
  turnOn: 'Turn the mic on to see what is reaching Mercury Pitch.',
  // "Degrading the input" is making its sound worse.
  sharing:
    'A browser can report a blocked mic, but it cannot always tell when another app is sharing it and degrading the input.',
  // Three things to try, numbered. "This one" is the tab one is in, and the
  // button that moves the microphone is `useHere` in
  // mic-handoff.messages.ts.
  closeOthers:
    'Close any recording or meeting apps. If another Mercury Pitch tab has the mic, this one offers to move it here.',
  offAndOn:
    'Turn the mic off and on again so Mercury Pitch opens a fresh input.',
  // "Hardware gain" is how much the device that the microphone is plugged into
  // amplifies it.
  checkInput:
    'Confirm the intended input in browser or system sound settings, then adjust hardware gain if the signal is weak or distorted.',
} as const

export type MicTroubleshootingMessages = typeof EN

export const MIC_TROUBLESHOOTING = /* @__PURE__ */ defineCopy(
  'i18n:mic-troubleshooting',
  EN,
)

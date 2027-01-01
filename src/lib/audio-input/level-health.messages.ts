// ============================================================
// How loud the guitar comes in, the messages
// ============================================================
//
// TRANSLATOR NOTE. On the page Guitar Night one plays a guitar into the
// computer, through a cable or a microphone. While the page listens, one line
// says how loud the guitar comes in and what to do about it. It changes as one
// plays, and a screen reader reads it out, so it is short.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  silent: 'Nothing coming in yet.',
  good: 'Input level looks good.',
  quiet: 'Very quiet. Play harder or move closer.',
  // The sound is so loud that it breaks up: "clipping" is the recording
  // engineer's word for it. The first says it is nearly so, the second that it
  // is. "The input" is what one turns down on the device that the guitar is
  // plugged into.
  hot: 'Close to clipping. Ease the input down.',
  clipping: 'Too loud to read. Turn the input down.',
  // "It" is the room.
  noisy:
    'The room is nearly as loud as the guitar. Play closer or quiet the room.',
} as const

export type LevelHealthMessages = typeof EN

export const LEVEL_HEALTH = /* @__PURE__ */ defineCopy('i18n:level-health', EN)

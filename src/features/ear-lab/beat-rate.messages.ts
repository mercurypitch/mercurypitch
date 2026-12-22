// ============================================================
// How fast two tones beat
// ============================================================
//
// TRANSLATOR NOTE. Two tones almost in tune swell and fade together: they
// beat. The wider they are apart, the faster. The Ear Lab's Beat Hunt says how
// fast at the verdict, inside its own sentence ("The first pair was beating,
// 5.6 beats a second at 40.0¢.", beat-hunt-drill.messages.ts), and beside the
// two strings of light that draw the pair ("Beating · 5.6 beats a second",
// merc/lit/lit-strings.messages.ts). It follows a comma or a dot there.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // One beat a second or more. `{n}` has at most one decimal, "5.6", and
  // is whole from ten up.
  second: plural({
    one: '{n} beat a second',
    other: '{n} beats a second',
  }),
  // Slower than that: the time from one beat to the next, in seconds, "1.4".
  every: 'a beat every {seconds} s',
  // The two tones are in tune. No screen draws this today: the pair in the
  // question is always a little out.
  none: 'no beating',
} as const

export type BeatRateMessages = typeof EN

export const BEAT_RATE = /* @__PURE__ */ defineCopy('i18n:ear-beat-rate', EN)

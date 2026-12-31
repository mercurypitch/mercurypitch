// ============================================================
// Echo's words: a short phrase sounds, and the singer gives it back
// ============================================================
//
// TRANSLATOR NOTE. Echo is a drill of the Ear Lab. A cadence plants a key, a
// phrase of three to six notes sounds, and the singer taps it back in order,
// or sings or plays it back into the microphone. It is not the exercise Echo
// of the Sing screen, where Merc sings and the singer sings after him.
//
// The answer is tapped on the ladder, a row of pads that carry the degrees of
// the scale from the lowest to the highest. The lines Echo shares with Span
// and with Echo in the Wild are in phrase-answer.messages.ts, the words of the
// microphone's button ("Done") among them.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── On its "?" sheet ──
  // What it trains: the faculty, by its own name (Shape), and what of it. A
  // dictation is the music lesson's: hearing a phrase and writing it down.
  measures: '{faculty} · dictation',
  // The numbers are degrees of the scale: 1 is the tonic, "home", and 1′ the
  // tonic an octave up. The bank is the drill's set of phrases, which move by
  // steps at first and by leaps later on, and the rating is the player's.
  description:
    'A cadence plants the key, then a short phrase sounds: three to six notes. Tap it back on the ladder, note by note, in order: 1 is home, 1′ the home above. You can take a note back before the last one lands; the whole phrase is judged at once. A miss plays it again, slower. The bank grows from steps to leaps as the rating climbs.',

  // ── Before a run ──
  // What it asks, said by Merc beside the pad that begins it.
  prompt: 'A phrase in a planted key. Give it back in order.',
  // Under the pad, where the singer chose to answer by voice. "The strip" is
  // the row over the microphone that writes each note heard. A run answered by
  // voice moves a rating of its own ("track"), and how hard each phrase is
  // comes from the runs that were tapped.
  singNote:
    "Sing or play the phrase back at your own pace once it has sounded: the strip shows each note the mic hears, and the answer closes itself after a moment's silence, or on Done. Voice runs rate on their own track; the phrases keep the difficulty tapping set.",
} as const

export type EchoDrillMessages = typeof EN

export const ECHO_DRILL = /* @__PURE__ */ defineCopy(
  'i18n:ear-echo-drill',
  EN,
  {
    es: () => import('./echo-drill.messages.es'),
    de: () => import('./echo-drill.messages.de'),
    fr: () => import('./echo-drill.messages.fr'),
    it: () => import('./echo-drill.messages.it'),
    hr: () => import('./echo-drill.messages.hr'),
  },
)

// ============================================================
// First Light's frame and its ways out, the messages
// ============================================================
//
// TRANSLATOR NOTE. First Light is the website's welcome, which somebody new
// sees once. It opens on a painted hall with the rooms of the website. From
// there one can sing a single note, have one's voice measured in about a
// minute and a half, answer four quick questions and end on a map of the
// rooms. Each step can be left out, and here is what stands around them: the
// small button at the top right, and the question asked before something worth
// having is skipped.
//
//   range          from the lowest to the highest note somebody sings
//   voiceprint     what comes out of the singing: the range, two scores and
//                  a picture of the voice, kept in the browser
//   legend twin    a famous singer with a range like theirs. A playful match,
//                  and never "you sound like"
//   plan           where to start, what to learn and what to play, made from
//                  the answers to the four questions
//
// The app for phones asks the same question in its own welcome, in the same
// words (apps/mercurypitch/src/onboarding/skip-ask.messages.ts): translate
// "Skip your voiceprint?", "Keep going" and "Yes, skip" the same way in both.
// MercuryPitch and Voice Mirror are names.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // The whole welcome, by its name to a screen reader.
  welcome: 'Welcome to MercuryPitch',
  // At the top right of a screen: a small button that leaves out what the
  // screen offers.
  notNow: 'Not now',

  // ── The question, before the welcome itself is closed ──
  skipIntro: 'Skip the intro?',
  // Under it, with the list of what is still ahead: one to three of the
  // following, each on a line of its own.
  stay: 'Stay, and you get:',
  gains: select({
    voiceprint:
      'Your range, your voiceprint and your legend twin, from about 90 seconds of singing',
    plan: 'A plan from four quick questions: where to start, what to learn and what to play',
    song: 'One song to sing, play and take apart, room by room',
  }),
  // The launch gift, while there is one. A song is taken apart into the voice
  // and the band, and a long song uses up more than one, so any number above
  // one is "up to".
  gainGift: plural({
    one: '{n} free song separation with a free account',
    other: 'Up to {n} free song separations with a free account',
  }),
  // A box to tick, for "Yes, skip": the welcome never comes by itself again.
  dontShow: "Don't show the intro again",

  // ── The question, before the singing is left out ──
  skipVoiceprint: 'Skip your voiceprint?',
  voiceprintGets:
    'About 90 seconds of singing gets you your range, your voiceprint and your legend twin. You can make one later in the Voice Mirror.',

  // ── The two answers ──
  // The large button stays in the welcome. The small one under it leaves.
  keepGoing: 'Keep going',
  yesSkip: 'Yes, skip',
} as const

export type WaysOutMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build at 320 px.
 *
 *   notNow      a pill beside the line that shows how far along the welcome
 *               is, Inter 600 at 14.4 px at its largest (7.3 px a character).
 *               At 20 characters half of that line is left
 *   keepGoing   a button on one line of 224 px, Inter 600 at 14.4 px (7.4)
 *   yesSkip     the same, 400 at 13.6 px (6.9)
 *
 * The rest may take a second line.
 */
const BUDGETS = {
  notNow: 20,
  keepGoing: 27,
  yesSkip: 30,
} as const

export const WAYS_OUT = /* @__PURE__ */ defineCopy(
  'i18n:first-light-ways-out',
  EN,
  {},
  { budgets: BUDGETS },
)

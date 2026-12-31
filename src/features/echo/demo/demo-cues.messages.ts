// ============================================================
// The Echo demo's tooltips, the messages
// ============================================================
//
// TRANSLATOR NOTE. The demo plays two takes of Echo: Merc sings a short
// phrase, and a voice sings it back. In the first take the voice comes in
// before Merc has finished and sings one note flat, so that note's star
// stays dark; in the second every note lands, each lights its star, and
// the whole phrase joins the sky. These tooltips say what happens as it
// happens. "I" is Merc. Each tooltip stays up a few seconds: keep it about
// as long as the English.
//
//   a ring       a circle on screen for each note of Merc's phrase
//   flat         sung a little under the note: not the written flat sign
//   on the note  sung right on it

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // On Merc's phrase, over its rings.
  call: 'I sing the phrase first. Each ring is one note.',
  // The first take comes in over Merc's last note.
  early: 'Too early. Wait for my last note.',
  // On the note the first take sings flat.
  flat: 'Flat, so its star stays dark. Sing it a little higher.',
  // The second take lands its first note.
  lands: 'On the note: its star lights.',
  // The second take ends with every note on.
  joins: 'Every note landed. The phrase joins the sky.',
  // At the second take's result, over the score.
  score: 'Each note you land counts.',
} as const

export type EchoDemoMessages = typeof EN

export const ECHO_DEMO = /* @__PURE__ */ defineCopy('i18n:echo-demo', EN, {
  es: () => import('./demo-cues.messages.es'),
  de: () => import('./demo-cues.messages.de'),
  fr: () => import('./demo-cues.messages.fr'),
  it: () => import('./demo-cues.messages.it'),
  hr: () => import('./demo-cues.messages.hr'),
})

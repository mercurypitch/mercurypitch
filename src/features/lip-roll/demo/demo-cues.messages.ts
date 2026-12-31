// ============================================================
// The Lip roll demo's tooltips, the messages
// ============================================================
//
// TRANSLATOR NOTE. The demo plays two takes of Lip roll in Merc's voice.
// In the first his buzz stops short of the wave's top, so the top stays
// dark, then stops on the way down, and the light stops with it; in the
// second he rides the whole wave up and back and it lights all the way.
// These tooltips say what happens as it happens. Each stays up a few
// seconds: keep it about as long as the English.
//
//   the top      the wave's highest note, its crest
//   the light    what the voice leaves along the wave while it follows it
//   the bay      the night bay the waves cross: the room's whole picture

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── The tooltips, in the order they come ──
  // The first take stops short of the top.
  short: 'Stop short and the top stays dark.',
  // The first take's buzz stops on the way down.
  break: 'When the sound stops, the light stops.',
  // The second take rides the wave from its start.
  ride: 'Ride it all the way up and back.',
  // The second take reaches the top.
  turn: 'Turn at the top.',
  // The second take's wave lit, at its end.
  score: 'Your score is how much of the bay you light.',
} as const

export type LipRollDemoMessages = typeof EN

export const LIP_ROLL_DEMO = /* @__PURE__ */ defineCopy(
  'i18n:lip-roll-demo',
  EN,
  {
    es: () => import('./demo-cues.messages.es'),
    de: () => import('./demo-cues.messages.de'),
    fr: () => import('./demo-cues.messages.fr'),
    it: () => import('./demo-cues.messages.it'),
    hr: () => import('./demo-cues.messages.hr'),
  },
)

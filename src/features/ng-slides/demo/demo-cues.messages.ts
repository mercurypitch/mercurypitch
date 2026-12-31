// ============================================================
// The Ng slides demo's tooltips, the messages
// ============================================================
//
// TRANSLATOR NOTE. The demo plays two takes of Ng slides in Merc's voice.
// In the first he jumps from note to note instead of sliding, so the glass
// between the notes stays dark, then stops humming on the way down, and
// the light stops with him; in the second he slides through every note,
// up to the top note and back, and the arch lights all the way. These
// tooltips say what happens as it happens. Each stays up a few seconds:
// keep it about as long as the English.
//
//   a gap        dark glass left between two notes
//   the light    what the voice leaves along the arch while it slides
//   the bridge   the glass bridge the arches make: the room's whole picture

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── The tooltips, in the order they come ──
  // The first take jumps between notes.
  jump: 'Jumping note to note leaves gaps.',
  // The first take's hum stops on the way down.
  break: 'When the hum stops, the light stops.',
  // The second take slides from its first note.
  lights: 'Slide through every note and it lights.',
  // The second take reaches the top note.
  turn: 'Turn at the top note.',
  // The second take's arch lit, at its end.
  score: 'Your score is how much of the bridge you light.',
} as const

export type NgSlidesDemoMessages = typeof EN

export const NG_SLIDES_DEMO = /* @__PURE__ */ defineCopy(
  'i18n:ng-slides-demo',
  EN,
  {
    es: () => import('./demo-cues.messages.es'),
    de: () => import('./demo-cues.messages.de'),
    fr: () => import('./demo-cues.messages.fr'),
    it: () => import('./demo-cues.messages.it'),
    hr: () => import('./demo-cues.messages.hr'),
  },
)

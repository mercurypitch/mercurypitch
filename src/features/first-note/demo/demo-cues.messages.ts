// ============================================================
// The First note demo's tooltips, the messages
// ============================================================
//
// TRANSLATOR NOTE. The demo plays two takes of a round of First note with
// a voice singing, and these tooltips say what happens as it happens: the
// band plays up to where its singer comes in, the voice comes in a step
// under the note and never lands, Merc sings the note, and the second take
// lands on it. "The band of light" is the light around the note's line on
// screen. Each tooltip stays up a few seconds: keep it about as long as
// the English.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // Once the band is sounding.
  band: 'The song plays up to where its singer comes in, counting the last four beats.',
  // As the band stops.
  turn: "Then come in on the singer's first note, from the band alone.",
  // While the first take's entry is sung, under the note.
  low: "That came in a step under the singer's first note.",
  // The first take missed, and Merc starts singing the note.
  sings: 'It never landed on the note. Listen: Merc sings it.',
  // The second take lands.
  lands: "On the singer's first note, held in the band of light: it lands.",
} as const

export type FirstNoteDemoMessages = typeof EN

export const FIRST_NOTE_DEMO = /* @__PURE__ */ defineCopy(
  'i18n:first-note-demo',
  EN,
  {
    es: () => import('./demo-cues.messages.es'),
    de: () => import('./demo-cues.messages.de'),
    fr: () => import('./demo-cues.messages.fr'),
    it: () => import('./demo-cues.messages.it'),
    hr: () => import('./demo-cues.messages.hr'),
  },
)

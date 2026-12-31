// ============================================================
// The Home note demo's tooltips, the messages
// ============================================================
//
// TRANSLATOR NOTE. The demo plays two takes of a key of Home note with a
// voice singing, and these tooltips say what happens as it happens. The
// band plays a few chords and stops; the voice then sings home, the note
// the chords lean on and come to rest on (the key's tonic), on the beam of
// light from the lighthouse. In the first take it sings the last chord's
// note instead, and Merc sings home; in the second it finds home, and the
// lamp lights. Each tooltip stays up a few seconds: keep it about as long
// as the English.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // Once the band is sounding.
  band: 'The band plays a few chords in a key, then stops.',
  // As the band stops: the singer's turn.
  turn: 'Then sing the note that feels like home, on the beam.',
  // The first take sang the last chord's note instead of home.
  chord: "That was the last chord's note, not home. Listen: home.",
  // The second take finds home.
  home: 'Home, where the chords come to rest: the lamp lights.',
} as const

export type HomeNoteDemoMessages = typeof EN

export const HOME_NOTE_DEMO = /* @__PURE__ */ defineCopy(
  'i18n:home-note-demo',
  EN,
  {
    es: () => import('./demo-cues.messages.es'),
    de: () => import('./demo-cues.messages.de'),
    fr: () => import('./demo-cues.messages.fr'),
    it: () => import('./demo-cues.messages.it'),
    hr: () => import('./demo-cues.messages.hr'),
  },
)

// ============================================================
// Break glass with your voice, the messages of the effects
// ============================================================
//
// TRANSLATOR NOTE. A small panel beside the glass. It gives the singer's
// recorded voice a room to sound in, with three sliders and four ready-made
// rooms (src/lib/voice-fx.messages.ts has their names). While the singer sings
// it can play the voice back at once, with its effects, which only works with
// headphones: from loudspeakers the sound would run back into the microphone
// and howl. That is what "to feed back" means here.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // The panel, to a screen reader, and its title, in capitals (the
  // stylesheet's): the room the voice sounds in.
  panel: 'Voice effects',
  title: 'Your room',
  // The row of four buttons, to a screen reader.
  presets: 'Effect presets',

  // ── To hear the voice while singing ──
  // The button says which it is now.
  live: select({ on: 'Hear yourself live on', off: 'Hear yourself live off' }),
  // Before it goes on, with two buttons under it.
  speakers: 'Speakers would feed back. Headphones only.',
  headphones: "I'm wearing headphones",
  cancel: 'Cancel',
  // When the room has put it off by itself.
  fedBack:
    'That was starting to feed back, so live monitoring turned itself off. Headphones fix it.',
} as const

export type GlassEffectsMessages = typeof EN

/**
 * The longest text each tight place holds. The panel is as wide as a phone,
 * and 172 px beside the glass in a window of 880 px and more, which is where
 * these are measured:
 *
 *   title        capitals of Inter at 10 px, one line of 142 px
 *   live,        a button's words, Outfit 600 at 11 px, two lines of 118 px,
 *   headphones   as the English has there
 *   cancel       the same, one line
 */
const BUDGETS = {
  title: 17,
  live: 32,
  headphones: 32,
  cancel: 17,
} as const

export const GLASS_EFFECTS = /* @__PURE__ */ defineCopy(
  'i18n:glass-effects',
  EN,
  {
    es: () => import('./glass-effects.messages.es'),
    de: () => import('./glass-effects.messages.de'),
    fr: () => import('./glass-effects.messages.fr'),
    it: () => import('./glass-effects.messages.it'),
    hr: () => import('./glass-effects.messages.hr'),
  },
  { budgets: BUDGETS },
)

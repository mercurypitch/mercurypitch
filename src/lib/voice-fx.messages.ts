// ============================================================
// The effects on a singer's voice, their names
// ============================================================
//
// TRANSLATOR NOTE. Three effects make a recorded voice sound as if it were
// sung in a room, each on a slider from 0 to 100. Four ready-made settings of
// the three have names of the night sky; only "Dry" is the plain word that a
// recording studio uses. "Break glass with your voice" draws them, and Hear
// Yourself will, once its words move here.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // The names of the sliders.
  slider: select({
    // The voice comes back a moment later, softer each time.
    echo: 'Echo',
    // It rings on for a moment, as in a tiled room.
    reverb: 'Reverb',
    // It rings on for long, as in a concert hall or a church.
    hall: 'Hall',
  }),

  // The names of the ready-made settings (FX_PRESETS in voice-fx-rack.ts).
  preset: select({
    // The voice alone, with nothing on it.
    Dry: 'Dry',
    // A little shine: some reverb and a touch of echo. It is on from the start.
    Starlight: 'Starlight',
    // Wide and soft: more of all three.
    Nebula: 'Nebula',
    // The largest: mostly the hall.
    Supernova: 'Supernova',
  }),
} as const

export type VoiceFxMessages = typeof EN

/**
 * The longest text each place holds in the glass room's panel, drawn at its
 * full length in English and in Spanish:
 *
 *   slider   one word before its slider, Inter at 11.5 px, in 46 px
 *   preset   a button's one word, Outfit 600 at 11 px, in 118 px
 */
const BUDGETS = {
  slider: 7,
  preset: 17,
} as const

export const VOICE_FX = /* @__PURE__ */ defineCopy(
  'i18n:voice-fx',
  EN,
  {
    es: () => import('./voice-fx.messages.es'),
    de: () => import('./voice-fx.messages.de'),
    fr: () => import('./voice-fx.messages.fr'),
    it: () => import('./voice-fx.messages.it'),
    hr: () => import('./voice-fx.messages.hr'),
  },
  { budgets: BUDGETS },
)

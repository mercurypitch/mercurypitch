// ============================================================
// Break glass with your voice, the messages of the first page
// ============================================================
//
// TRANSLATOR NOTE. The first page of the room, which many people reach from an
// advertisement and without knowing the app, and the page behind "How it
// works". The words of the game are explained in glass-room.messages.ts. Here:
//
//   the mirror   the glass itself, which draws the voice while it is sung
//   the ceiling  the highest note a singer can hold
//   a near miss  a rep that almost held the note
//   shards       the pieces a glass breaks into
//
// MercuryPitch is a name, and stands before `name` at the top of the page.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The room's own name, after MercuryPitch: "MercuryPitch Glass". The
  // stylesheet writes it in capitals.
  name: 'Glass',
  // The largest line of the page. The picture a singer sends goes out under it
  // too (glass-card.messages.ts).
  title: 'Break glass with your voice',
  // {your} is the next message, in slanted letters: the singer's own range,
  // nobody else's.
  lead: 'This mirror rings at a note near the top of {your} range. Land it, hold it, and the resonance builds until the glass gives way. Real fracture physics, live in your browser.',
  your: 'your',
  // The button, here and under the explanation.
  start: 'Start singing',
  // The button under it, and the title of the page it opens.
  how: 'How it works',
  // Under both. Keep is the button on a take (glass-takes.messages.ts), and
  // the history is Hear Yourself.
  trust:
    'Your audio never leaves this device. Takes are recorded on-device and gone when you leave unless you explicitly Keep one in local voice history.',

  // ── How it works, in three steps ──
  glideTitle: 'Calibrate',
  glideHow:
    'Slide low to high, like a siren. The glass tunes itself just below your ceiling.',
  hearTitle: 'Sing, then hear yourself',
  hearHow:
    'Your voice dances in the mirror as you reach for the gold line. After each take it plays back to you. Getting used to your own voice is the exercise.',
  shatterTitle: 'Shatter it',
  shatterHow:
    'Every near-miss leaves a real crack. Hold the note and the glass bursts into a hundred shards. Persistence always wins.',
  back: 'Back',
} as const

export type GlassLandingMessages = typeof EN

/**
 * The longest text each tight place holds, drawn at its full length in English
 * and in Spanish at 390 by 844:
 *
 *   name         one word in capitals of Outfit 600 at 12 px, on the line of
 *                the name MercuryPitch, which leaves it 210 px
 *   start, back  a button's words, Outfit 600 at 15 px, in 260 px
 */
const BUDGETS = {
  name: 19,
  start: 33,
  back: 32,
} as const

export const GLASS_LANDING = /* @__PURE__ */ defineCopy(
  'i18n:glass-landing',
  EN,
  {
    es: () => import('./glass-landing.messages.es'),
    de: () => import('./glass-landing.messages.de'),
    fr: () => import('./glass-landing.messages.fr'),
    it: () => import('./glass-landing.messages.it'),
    hr: () => import('./glass-landing.messages.hr'),
  },
  { budgets: BUDGETS },
)

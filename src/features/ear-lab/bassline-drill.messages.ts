// ============================================================
// Bassline's words: four bass notes under a held chord, and the singer taps
// them back
// ============================================================
//
// TRANSLATOR NOTE. Bassline is a drill of the Ear Lab. A guitar holds the
// tonic chord, the home chord of a key, while four bass notes sound under it,
// one after another. Each is the root of a chord, the note the chord is built
// on, and the singer taps the four back in order on the ladder, a row of pads
// that carry the seven chords of the key in Roman numerals ("I", "ii", "V"),
// which every language writes the same way.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── On its "?" sheet ──
  // What it trains: the faculty, by its own name (Function), and what of it.
  measures: '{faculty} · root motion',
  // The line is the bassline.
  description:
    "The tonic chord rings on the guitar while four bass roots walk under it. Tap the roots back in order on the ladder, in numerals: I first, always, then wherever the line went. You can take one back before the last one lands; the whole line is judged at once. A miss plays it again, slower. This is the bass player's hearing: not the chords, the floor under them.",

  // ── Before a run ──
  // What it asks, said by Merc beside the pad that begins it.
  prompt: 'Four bass roots under a held tonic. Tap them back in order.',

  // ── The answer is due ──
  // Said over the stage.
  question: 'Tap the roots back on the ladder, in order.',
  // The ladder's name to a screen reader: how many roots it takes back, always
  // four.
  ladder: plural({ other: 'Tap the {n} roots back' }),
} as const

export type BasslineDrillMessages = typeof EN

export const BASSLINE_DRILL = /* @__PURE__ */ defineCopy(
  'i18n:ear-bassline-drill',
  EN,
  {
    es: () => import('./bassline-drill.messages.es'),
    de: () => import('./bassline-drill.messages.de'),
    fr: () => import('./bassline-drill.messages.fr'),
    it: () => import('./bassline-drill.messages.it'),
    hr: () => import('./bassline-drill.messages.hr'),
  },
)

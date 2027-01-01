// ============================================================
// Staccato Precision, the messages
// ============================================================
//
// TRANSLATOR NOTE. Staccato Precision is a drill of the website's Exercises
// page. Staccato is the music word for short notes with a little silence after
// each. Merc plays one, and the singer sings it back, as short and right on
// the note from its first moment, which is what a singer calls the attack.
// Its name comes from src/stores/exercise-titles.messages.ts.
//
// A note's name, "E3" or "F#3", is written the same in every language.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── Before a run ──
  brief:
    'Hear a short note, then sing it back with a crisp, precise attack. Sharpen your pitch accuracy on quick entries.',
  // Under it, small, what a run is made of. Its notes lie no more than an
  // octave apart.
  facts: '8 rounds · Short attacks · Spanning one octave',
  // Merc's line while he plays an example.
  example: 'Listen: three short notes, up from {note}.',

  // ── A run ──
  // In Merc's bubble: while the note plays, and when it is the singer's turn.
  listen: 'Listen...',
  sing: 'Sing {note}, crisp and short!',
  // Under the drill once a note is done: {score} is how well it went, a
  // percentage with its sign.
  lastNote: 'Last note: {score}',
} as const

export type StaccatoPrecisionMessages = typeof EN

export const STACCATO_PRECISION = /* @__PURE__ */ defineCopy(
  'i18n:staccato-precision',
  EN,
)

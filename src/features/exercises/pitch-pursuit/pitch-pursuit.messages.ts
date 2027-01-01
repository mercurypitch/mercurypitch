// ============================================================
// Pitch Pursuit, the messages
// ============================================================
//
// TRANSLATOR NOTE. Pitch Pursuit is a game on the website's Exercises page.
// Names of notes fall from the top of a track, and the singer sings each one
// while it crosses a line near the bottom. One that is sung in tune is a hit,
// and one that is not is a miss. Hits in a row are a combo. Its name comes
// from src/stores/exercise-titles.messages.ts.
//
//   cents   hundredths of a semitone

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Before a game ──
  // Two lines, and a small one under them with the number of notes that fall
  // and how near to one the voice must come: "12 notes · Hit within ±50
  // cents". {cents} is the message after it.
  fall: 'Notes fall from above.',
  sing: 'Sing the matching pitch before they reach the target line.',
  facts: plural({ other: '{n} notes · Hit within ±{cents}' }),
  cents: plural({ other: '{n} cents' }),
  start: 'Start Game',

  // ── A game ──
  // Over the track, the number of hits in a row so far, "5x", and the note the
  // singer is on. Each says more where the pointer rests on it.
  combo: '{n}x',
  comboTip:
    'Combo: notes hit in a row. A miss resets it to 0; your longest streak adds a bonus to the final score.',
  noteTip: "The note you're singing right now",
  // One of these pops up on the line for a moment with each note.
  pop: select({ hit: '+OK', miss: 'MISS' }),
  // Under the track: how many of the notes have come so far.
  progress: plural({ other: '{done} / {n} notes' }),

  // ── After a game ──
  // One line under the score: how many of the notes were hit, how near the
  // middle of them the voice was, and the longest row of hits.
  summary:
    'Hits: {hits}/{notes} · Accuracy: {accuracy}% · Best Combo: {combo}x',
} as const

export type PitchPursuitMessages = typeof EN

export const PITCH_PURSUIT = /* @__PURE__ */ defineCopy(
  'i18n:pitch-pursuit',
  EN,
)

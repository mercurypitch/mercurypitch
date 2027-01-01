// ============================================================
// Challenge taxonomy: the feat and difficulty tags a Legend can carry
// ============================================================
// Shared by the authoring page's pickers and by the check on
// scripts/legend-queue.mjs, so a queued row can only carry a tag the admin
// form can show and save back. Each one is also copy: Home's card says it from
// a message (`feat` and `level` in legend-hero.messages.ts), so a tag added
// here has one there, and Past Legends print it as it is stored, with spaces
// for the dashes.

/** What the line asks of a voice. */
export const FEAT_TYPES = [
  'money-note',
  'sustain',
  'low-note',
  'range',
  'melisma-run',
  'register-jump',
  'vibrato',
  'belt-vs-falsetto',
  // Half steps in a row, each placed rather than slid through.
  'chromatic',
] as const

export const DIFFICULTIES = ['beginner', 'intermediate', 'advanced'] as const

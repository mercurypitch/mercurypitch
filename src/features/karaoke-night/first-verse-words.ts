// ============================================================
// What the card after the first verse says
// ============================================================
//
// Karaoke Night's own page is English only, as mic-ask-words.ts is: its words
// are kept together here, for a copy pass and for the tests.

export const FIRST_VERSE = {
  title: 'First verse',
  /** Under the number, which is a share of the verse. */
  inTune: 'in tune',
  /** Over the words of the line. */
  bestLine: (percent: number): string => `Your best line, ${percent}%`,
  /** A verse sung before, a minute ago or a week: against its best. */
  against: (percent: number, best: number): string =>
    percent > best ? `Up from ${best}%` : `Your best is ${best}%`,

  again: 'Sing it again',
  keepGoing: 'Keep going',
  keep: 'Keep this take',
  keeping: 'Keeping it',
  kept: 'Kept in Hear Yourself',
  /** Back to the page the song was picked on. */
  leave: 'Back to the songs',

  /** On the progress bar, where the verse ends. */
  mark: 'Score',
  /** The microphone hears the speakers louder than the singer. */
  songHeard: 'I hear the song more than you. Headphones fix that.',
} as const

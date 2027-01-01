// ============================================================
// TV stage words: the lines the page on the TV writes by itself
// ============================================================
//
// The page does not know what language the phone speaks, so the phone sends
// these seven lines in it (`words` in protocol.ts), written in
// tv-stage.messages.ts, and how that language writes a percentage's sign
// after the score. What is here is the page's own English. It stands
// for a phone that sends no words: one that speaks this same English, or one
// whose app is older than the field. It stands for a single line too, when a
// phone sends the others and not that one. The two say the same of a phone:
// one that finds a difference sends its words, and the room's test fails
// (src/features/karaoke-room/tv-stage-words.test.ts). An iPad and a tablet
// send theirs, which name what they are.
//
// The page loads nothing of the language layer for it: a Chromecast has
// little memory, and its page is held to a size
// (scripts/assert-first-paint-budgets.mjs).
//
// Tests: src/lib/tv-stage/stage-words.test.ts.

export const STAGE_ENGLISH = {
  paused: 'Paused',
  ready: 'Ready to sing',
  next: 'Next line',
  press: 'Press play on your phone to start',
  choose: 'Choose a song on your phone',
  sing: 'Sing along to score',
  noVocals: 'No vocals in this song, so there are no notes to follow.',
  // After the score's figure, with the space the language asks for.
  percent: '%',
} as const

type StageLine = keyof typeof STAGE_ENGLISH

/** The seven lines and the sign, in the phone's language. */
export type TvStageWords = Readonly<Record<StageLine, string>>

/**
 * One line as the page writes it. The words come from outside, and a stage
 * must not lose a song over them, so each is looked at here and not where the
 * message is read.
 */
export function stageLine(
  words: Partial<TvStageWords> | undefined,
  line: StageLine,
): string {
  const sent: unknown = words?.[line]
  return typeof sent === 'string' && sent !== '' ? sent : STAGE_ENGLISH[line]
}

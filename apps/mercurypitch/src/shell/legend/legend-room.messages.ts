// ============================================================
// The Legend room, the messages: its door, a take and its result
// ============================================================
//
// TRANSLATOR NOTE. A Legend is one short melody everyone sings at the pitch
// it is written at, on one board. One runs at a time, for some weeks, and
// then the next one opens: never write a period ("weekly", "this week").
// "Legend" is a name, kept in English in every language, and never takes a
// plural ("Past Legends").
//
// The door shows the Legend that is running: its melody drawn as beads on a
// thread, its title, what it asks for, its board, and the past ones. Under it
// stand two buttons, Sing it (a take for the board) and Practice (a take
// nobody records). Then comes the take, its notes passing across the stage,
// and then its result.
//
//   the line     the melody, in "Hear the line" and "The line: 5 notes".
//                In "Sing each note as the line reaches it" it is the upright
//                line drawn on the stage instead: the notes pass under it
//   a take       one go at the melody, from the tap that starts it to its
//                result. A ranked take is one for the board
//   lit          a note sung well shows lit, in teal with a check
//   missed       a note that is not lit, and why: sung too low (flat), too
//                high (sharp), not sung at all, or sung near it and not held
//                on it (unsteady)
//   the Founder  the score the app's own founder set on each Legend: a mark
//                to beat, and a row of the board. Keep the word in English,
//                bare, as a person's name: no article, and nothing that gives
//                it a gender ("Founder" in Spanish, for "the Founder" and
//                "The Founder" alike)
//   Merc         the guide, drawn in the room. Kept in English
//
// `{note}`, `{low}` and `{high}` are notes' names ("C4"), never translated.
// `{title}` is a Legend's title, as written. `{best}`, `{top}` and `{target}`
// are whole numbers from 0 to 100, before their percent sign: write the sign
// the way your language does ("82 %" in Spanish and French).
//
// Read where they live: "Again", "Done" and two of the microphone's lines
// from the room kit (room-kit.messages.ts), the room's name from
// screen-titles.messages.ts, and the headline over a score on the board from
// challenge-result.messages.ts. When the Legend ends, and the singer's best
// on their own, are its card's as well (legend-card.messages.ts).

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The door, before it has a Legend to show ──
  loading: 'Loading the Legend',
  // The read got no answer: two sentences, the first in bold.
  failedLead: 'Could not load the Legend.',
  failedRest: 'Check the connection and try again.',
  tryAgain: 'Try again',
  // Between two Legends.
  none: 'No Legend is open right now.',

  // ── The Legend that is running ──
  // The chip over the drawn melody: how many notes it has, and its lowest and
  // highest. One note, or several on the same pitch, name that pitch alone.
  notesOn: plural({ one: '{n} note · {note}', other: '{n} notes · {note}' }),
  notesFromTo: plural({ other: '{n} notes · {low} to {high}' }),
  // The drawn melody, by its name to a screen reader. `{notes}` is the chip's
  // words, above.
  poster: 'The line: {notes}',
  // Over the title, once the Legend has closed and its takes still count, for
  // two days. Before that it says when it ends (`endsIn` in
  // legend-card.messages.ts).
  takesStillCount: 'Closing: takes still count for a little longer',
  // A button that plays the melody, and stops it while it plays.
  hearLine: 'Hear the line',
  stopLine: 'Stop the line',
  // A link to the song the melody comes from, on another site.
  hearOriginal: 'Hear the original',
  // For a singer whose range does not reach it. `{voice}` is their voice
  // type's name inside a sentence (`nameInLine` in
  // src/lib/voice-names.messages.ts), "tenor". "Another voice" is another
  // voice type.
  range: select({
    above:
      'This Legend is written above your {voice} range, a feat for another voice. Sing it anyway if you like: it is scored as written.',
    below:
      'This Legend is written below your {voice} range, a feat for another voice. Sing it anyway if you like: it is scored as written.',
  }),

  // Three tiles side by side, each under a large percentage: the score that
  // completes the Legend, the Founder's own, and the singer's best. Small
  // letters, as they finish the number over them: "80%, it asks for".
  asksFor: 'it asks for',
  founderScore: 'the Founder',
  yourBest: 'your best',

  // Under the tiles: how many singers have sung it, and how many of those
  // reached what it asks for. `counts` joins the two, each with a count of
  // its own.
  sang: plural({
    one: '{n} singer has sung this',
    other: '{n} singers have sung this',
  }),
  completed: plural({ other: '{n} completed it' }),
  counts: '{sang}, {completed}',

  // ── The board ──
  // A heading in small capitals over the top three.
  board: 'The board',
  // The Founder's row, where the others have the singer's name.
  founder: 'The Founder',
  // A tag before the singer's own line, below.
  you: 'You',
  // The singer's own standing, one of these. A singer is ranked once they let
  // the app show their name on public boards, a switch on the Account screen.
  notRanked:
    'Your best {best}%. Not on the board: turn on public boards in Account to be ranked.',
  beatFounder: 'You beat the Founder: your best is {best}%',
  // `{n}` singers are ranked, and this one is in the top `{top}` percent.
  bestInTop: plural({
    other: 'Your best {best}%, in the top {top}% of {n}',
  }),

  // ── The past Legends ──
  // A heading in small capitals over the list.
  past: 'Past Legends',
  // Under a past Legend's title: when it closed. `{date}` is a day as the
  // phone writes it, "14 Oct". The first one is for a Legend whose date
  // cannot be read.
  closed: 'Closed',
  closedOn: 'Closed {date}',
  // The podium of a past Legend, its first three places, by its name to a
  // screen reader.
  podium: 'How {title} finished',
  // Where a singer on it has taken their name off public boards.
  nameWithheld: 'Name withheld',

  // ── The two buttons, and what stands over them ──
  // A take for the board, and the same button with no account.
  singIt: 'Sing it',
  signInToSing: 'Sign in to sing it',
  // A take nobody records. Also beside each past Legend.
  practice: 'Practice',
  // Under the two buttons, naming both: say `singIt` as the button does.
  buttonsNote:
    'Sing it puts one take on the board; practice is never recorded.',
  // Over them after the singer agrees to the board, below, and before any take
  // is on it. "Sing it" is the button.
  nowOnBoard: 'You have joined the board. Tap Sing it to start.',
  // Over them while the take before is still being saved.
  savingLast: 'Saving your last take',

  // ── The question before a first take for the board ──
  // The singer agrees here to be named in public. Say exactly what the English
  // says, no more and no less: what is shown, where, for how long, and how to
  // take it back. The title is also the sheet's name to a screen reader.
  consentTitle: 'Sing it for the board?',
  // "podium": the top three, kept when the Legend closes. "Display name" is
  // the name the account shows other singers.
  consentBody:
    "A ranked take puts your display name and score on this Legend's public board, and keeps them on its podium after it closes. You can turn public boards off again on the Account screen at any time, and past podiums hide your name when you do.",
  consentPractice:
    'Prefer not to? Sing it as practice: nothing is recorded to the board.',
  // The answer did not save, under the two paragraphs.
  consentFailed: 'Could not save that. Try again.',
  // The three answers. The first turns on the Account screen's switch of the
  // same words (`boards` in account.messages.ts), on one line that never
  // wraps.
  consentYes: 'Show my name on public boards',
  consentNo: 'Practice without ranking',
  consentLater: 'Not now',

  // ── The take ──
  // The chip over the stage, which counts the notes lit as they pass: the
  // kind of take, then what it waits for or how far it is.
  getReady: select({
    ranked: 'Ranked take · Get ready',
    practice: 'Practice · Get ready',
  }),
  rankedLit: plural({ other: 'Ranked take · {lit} of {n} lit' }),
  practiceLit: plural({ other: 'Practice · {lit} of {n} lit' }),
  // How many of the melody's `{n}` notes the take has lit: under the result's
  // drawing, and in the three names for a screen reader below.
  lit: plural({ other: '{lit} of {n} lit' }),
  // The stage, by its name to a screen reader: the Legend's title, or "The
  // Legend" when that is not at hand, and `lit`.
  stage: '{title}: {lit}',
  stageNoTitle: 'The Legend: {lit}',
  // What Merc's bubble says while the singer waits for the first note, his
  // smaller second line, and the hint under the stage once they sing. Here
  // "the line" is the upright line on the stage.
  startsOn: 'It starts on {note}. Sing each note as the line reaches it.',
  singEach: 'Sing each note as the line reaches it.',
  asWritten: 'Sung as written, for everyone',
  // The microphone button, by its name and in the words under it: it ends a
  // take for the board and scores it, or stops a practice.
  end: 'End and score',
  stop: 'Stop',
  // The phone refused the microphone, before anything was sung.
  micDenied:
    'The microphone is off for this app. Allow it in Settings, then try again.',
  back: 'Back to the Legend',

  // ── The result ──
  // A small heading over the score of a practice. A take for the board has
  // the room's name there.
  practiceTake: 'Practice',
  // Beside it: where the score stands. `posted` is on the board.
  state: select({
    practice: 'Not ranked',
    saving: 'Saving',
    posted: 'Posted',
    failed: 'Not posted',
  }),
  // Under the score, which says the percentage in large figures: what the
  // Legend asks for, and whether the take reached it.
  asks: 'The Legend asks for {target}%.',
  asksReached: 'The Legend asks for {target}%, and you reached it.',
  // The Legend's badge, earned with this take.
  badge: 'Its badge is yours.',
  savingTake: 'Saving your take',
  // The score never reached the board: with no account, and for any other
  // reason. "The line" is the melody.
  notSignedIn: 'Sign in to post Legend scores: this take was not recorded.',
  notPosted:
    'Your score was not posted. Try the line again when you are ready.',
  signIn: 'Sign in',
  practiceStays: 'Practice runs stay off the board.',

  // The take drawn small, by its name to a screen reader: `lit`, and what was
  // missed, one of the lines below.
  take: 'Your take: {lit}',
  takeMissed: 'Your take: {lit}, {misses}',
  // What was missed, in red under the drawing. One note, with its reason in
  // full.
  missedOne: select({
    flat: '{note} missed, sung flat',
    sharp: '{note} missed, sung sharp',
    unsung: '{note} missed, not sung',
    unsteady: '{note} missed, unsteady',
  }),
  // Two notes: "E4 flat, F4 sharp". `{first}` and `{second}` are each
  // `missedNote`.
  missedTwo: '{first}, {second}',
  // Three or more, `{n}` in all: the first two by name, and `{more}` left.
  missedMany: plural({
    other: '{n} missed: {first}, {second} and {more} more',
  }),
  // A note missed, inside the two above.
  missedNote: select({
    flat: '{note} flat',
    sharp: '{note} sharp',
    unsung: '{note} not sung',
    unsteady: '{note} unsteady',
  }),

  // What Merc's bubble says under a score on the board: past the Founder's,
  // past what the Legend asks for, or neither yet. "Yours" is the singer's.
  merc: select({
    'beat-founder': "The Founder's mark is yours now.",
    completed: 'That one is on the board.',
    attempted: 'On the board. Every take trains the climb.',
  }),
} as const

export type LegendRoomMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the room its box leaves the words (its row, less its
 * padding, edge and icon) over the wider of an English and a Spanish sample's
 * average character, in the slot's font (Inter). What is not here wraps.
 *
 *   notesOn, notesFromTo
 *                 the chip over the melody: 330 px of 600 at 13 px (6.53 px a
 *                 character), 50 drawn
 *   hearLine, stopLine
 *                 their button: 285 px of 600 at 14 px (7.03). The link to
 *                 the original goes under it unless the two have 244 px
 *                 between them
 *   asksFor, founderScore, yourBest
 *                 a tile's label, 77 px of 500 at 13 px (6.48): one line
 *                 keeps the three numbers over them level. Italian's "il
 *                 tuo record", of 13, is 74.2 px
 *   founder       a row of the board, 229 px of 500 at 15 px (7.47), and
 *   nameWithheld  a line of a past podium, 193 px of 500 at 14 px (6.97):
 *                 longer ends in "…"
 *   you           the tag before the singer's standing: 36 px of 600 at 13 px
 *                 (6.53). The standing wraps beside a longer one
 *   singIt, practice
 *                 two buttons side by side: 106 px of 600 at 16 px (8.04),
 *                 beside an icon, and 132 px without one. Practice has no less
 *                 beside a past Legend
 *   signInToSing  alone in its row, beside an icon: 282 px of the same
 *   tryAgain, consentYes, consentNo
 *                 across the screen or the sheet: 308 px of the same
 *   consentLater  the same, 310 px of 600 at 15 px (7.53)
 *   getReady, rankedLit, practiceLit
 *                 the chip over the stage, beside the dots of a melody with
 *                 twelve notes, the most it draws: 216 px of 600 at 13 px
 *                 (6.53), 33 drawn. A longer melody has no dots, and more room
 *   back          half the row, 142 px of 600 at 16 px (8.04): 17, and the
 *                 English at 18 goes 3 px into the button's padding on each
 *                 side. No longer than that
 *   practiceTake, state
 *                 share a row of 308 px: 14 of 600 at 13 px in capitals with
 *                 1.56 px between letters (9.51), and 26 of 600 at 13 px
 *                 (6.53). Beside the room's name a state has 34, with a mark
 *   signIn        across the screen: 326 px of 600 at 16 px (8.04)
 *
 * A count is 2 characters at most where dots are drawn, and a note's name 3
 * ("A#3"). Each budget gets back what its placeholders count over that as
 * written: notesOn 54, notesFromTo 56, rankedLit and practiceLit 37.
 */
const BUDGETS = {
  notesOn: 54,
  notesFromTo: 56,
  hearLine: 40,
  stopLine: 40,
  asksFor: 11,
  founderScore: 11,
  yourBest: 13,
  founder: 30,
  nameWithheld: 27,
  you: 5,
  singIt: 13,
  practice: 16,
  signInToSing: 35,
  tryAgain: 38,
  consentYes: 38,
  consentNo: 38,
  consentLater: 41,
  getReady: 33,
  rankedLit: 37,
  practiceLit: 37,
  back: 18,
  practiceTake: 14,
  state: 26,
  signIn: 40,
} as const

export const LEGEND_ROOM = /* @__PURE__ */ defineCopy(
  'i18n:legend-room',
  EN,
  {
    es: () => import('./legend-room.messages.es'),
    de: () => import('./legend-room.messages.de'),
    fr: () => import('./legend-room.messages.fr'),
    it: () => import('./legend-room.messages.it'),
    hr: () => import('./legend-room.messages.hr'),
  },
  { budgets: BUDGETS },
)

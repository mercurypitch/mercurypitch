// ============================================================
// The Legend's card on the website, the messages
// ============================================================
//
// TRANSLATOR NOTE. A Legend is one short melody that everyone sings at the
// pitch it is written at, on one board. One runs at a time, for some weeks,
// and then the next one opens: never name a period ("weekly", "this week").
// "Legend" is a name, kept in English in every language.
//
// The card stands on Home, and over the past Legends on the Leaderboard. It
// shows the Legend that is running: what it asks of a voice, how long it is
// open, two buttons, and the first three of its board with the singer's own
// score under them. The page also calls a Legend a challenge.
//
//   a take       one go at the melody. A ranked take is one for the board
//   practice     a take that is not for the board
//   the board    the public ranking of one Legend
//   the podium   its first three places, kept when it closes
//   the Founder  the score the app's own founder set on each Legend: a mark
//                to beat, and a row of the board. Keep the word in English,
//                bare, as a person's name: no article, and nothing that gives
//                it a gender
//
// Read where they live: the card's heading, "Legend Attempt" (`run` in
// src/features/progress/run-kinds.messages.ts), the title and the line of
// each Legend (src/lib/legends.messages.ts), and "You beat the Founder"
// (`headline` in challenge-result.messages.ts). The phone's own Legend room
// has words of its own (legend-room.messages.ts, under apps/mercurypitch):
// what both say, say alike.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Beside the heading ──
  // A second small label, on a Legend that ran before and is back.
  encore: 'Encore',
  // At the far right, in small print: how long the Legend is still open, in
  // days, in its last hours, and in its very last. "d" and "h" are short for
  // days and hours.
  daysLeft: plural({ other: '{n}d left' }),
  hoursLeft: plural({ other: '{n}h left' }),
  closing: 'closing',

  // ── In place of a Legend ──
  // Between two of them. The benchmark is the score a past Legend asks for.
  none: 'No Legend is running right now. Past ones keep their podiums, and you can sing any of them as practice against its benchmark.',
  // The page got no answer: a firewall may stand between, at work or at
  // school. Then the button under it, the same while it asks once more, and a
  // line for when that fails too.
  unread:
    "Couldn't load the Legend. This network may be blocking Mercury Pitch's servers.",
  tryAgain: 'Try again',
  trying: 'Trying again…',
  stillUnread: "Still couldn't reach Mercury Pitch's servers.",

  // ── The Legend ──
  // Two small tags under its title, each with a capital on every word, which
  // the page gives them. The first is what the melody asks of a voice:
  //   money-note        the one high note the audience has paid to hear
  //   sustain           a long note, held level
  //   low-note          a note deep down
  //   range             a wide way from the lowest note to the highest
  //   melisma-run       many notes on one syllable, quickly
  //   register-jump     from the chest voice into the head voice in one leap
  //   vibrato           a note that swings, evenly
  //   belt-vs-falsetto  a full, loud voice against a light, airy one
  //   chromatic         half steps in a row, each placed
  feat: select({
    'money-note': 'money-note',
    sustain: 'sustain',
    'low-note': 'low-note',
    range: 'range',
    'melisma-run': 'melisma-run',
    'register-jump': 'register-jump',
    vibrato: 'vibrato',
    'belt-vs-falsetto': 'belt-vs-falsetto',
    chromatic: 'chromatic',
  }),
  // The second is how hard it is.
  level: select({
    beginner: 'beginner',
    intermediate: 'intermediate',
    advanced: 'advanced',
  }),
  // Two buttons: a take for the board, and the song it comes from, on
  // another site.
  singIt: 'Sing it',
  hearIt: 'Hear it',
  // In small print under them. "Sing it" is the button, and the voice replay
  // the sound of the take.
  oneTake:
    'One scored take counts. A temporary local voice replay follows the result; it is kept only if you choose. Anything after is practice until you tap "Sing it" again.',

  // ── The board ──
  // Over it: how many singers have sung this Legend, and after a dot, how
  // many of them reached what it asks for. "41 sang this · 29 completed".
  sang: plural({ other: '{n} sang this' }),
  completed: plural({ other: '{n} completed' }),
  // The Founder's row, where the others have the singer's name.
  founder: 'The Founder',
  // Under it, the singer's own best, one of three: here are two, and the
  // third is "You beat the Founder" with the score after a dash. The first:
  // `{n}` singers are ranked, and this one is in the top `{top}` percent.
  myPlace: plural({ other: 'Your best {best}% · top {top}% of {n}' }),
  // The second is for a singer whose name is not on public boards, a switch
  // in Settings: what follows the dash is `toBeRanked`.
  notRanked: 'Your best {best}% · not on the board',
  toBeRanked: 'turn on public boards in Settings to be ranked',
  // A link at the foot: it leads to the Legends that have closed.
  pastOnes: 'See past challenges',

  // ── The question before a first take for the board ──
  // The singer agrees here to be named in public. Say exactly what the
  // English says, no more and no less: what is shown, where, for how long,
  // and how to take it back. "Display name" is the name the account shows
  // other singers.
  consentTitle: 'Sing it for the board?',
  // The first paragraph is these two, with a dash between them: the second
  // goes on with the last sentence of the first.
  consentBody:
    "A ranked take puts your display name and score on this challenge's public board, and keeps them on its podium after it closes. You can turn public boards off again in Settings at any time",
  consentPast: 'past podiums redact your name when you do.',
  // The second paragraph.
  consentPractice:
    'Prefer not to? You can still sing this melody as practice. Nothing is recorded to the board.',
  // Its two answers, beside Cancel.
  consentYes: 'Put me on the board',
  consentNo: 'Sing as practice',
  // A notice, when the yes was not saved: these two, with a dash between
  // them.
  consentFailed: 'Could not save that',
  consentRetry: 'try again',
} as const

export type LegendHeroMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in the web build.
 * What is not listed wraps.
 *
 *   encore, daysLeft, hoursLeft, closing
 *                the row over the title: Inter 700 at 11.52 px in capitals
 *                (7.6 px a character), and 400 at 11.52 px (5.53) at its end.
 *                The two were drawn beside a heading of 17 characters,
 *                "Intento en Legend"
 *   feat, level  two tags in one row, Inter 400 at 11.2 px (5.77)
 *   singIt, hearIt
 *                two buttons in one row, Inter 650 and 600 at 13.6 px (6.67)
 *   consentYes, consentNo
 *                beside Cancel at the foot of the question, Inter 500 and 400
 *                at 13.6 px (6.58). On a phone their English already stands
 *                on three lines and on two, so each has its length. The row
 *                never wraps, so the longest word of each answer sets its
 *                width: past 28 letters in the three words together (24 on a
 *                360 px phone) Cancel leaves the box on the left. "Cancel",
 *                "practice" and "board" have 19
 */
const BUDGETS = {
  encore: 10,
  daysLeft: 12,
  hoursLeft: 12,
  closing: 12,
  feat: 22,
  level: 25,
  singIt: 17,
  hearIt: 17,
  consentYes: 19,
  consentNo: 16,
} as const

export const LEGEND_HERO = /* @__PURE__ */ defineCopy(
  'i18n:legend-hero',
  EN,
  {},
  { budgets: BUDGETS },
)

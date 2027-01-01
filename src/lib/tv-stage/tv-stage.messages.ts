// ============================================================
// The TV's stage, the messages: the seven lines it writes by itself
// ============================================================
//
// TRANSLATOR NOTE. Karaoke on a TV. The singer picks a song on a phone, and
// the phone puts a stage on the TV: the notes to sing, the lyrics and the
// score, large, for a room to read from the sofa. The phone stays in the
// singer's hand, as the microphone and to start and stop the song. Everything
// else on the stage is the song's own: its title, its lyrics, its times.
//
// The phone sends these lines to the TV in the language it speaks, and says
// what it is where a line names it: a phone, an iPad or a tablet. The name
// "Mercury Pitch" stands over `choose` and stays as it is.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // Over the song's title, small and in gold, while the song stands still:
  // paused part way, or at its start and not begun.
  paused: 'Paused',
  ready: 'Ready to sing',
  // Paused part way, before the line of the lyrics that comes next: "Next
  // line  Hold the light". The two share a line, so a long label leaves the
  // lyrics less.
  next: 'Next line',
  // At the start, under the title: the play button is on the device in hand.
  press: select({
    phone: 'Press play on your phone to start',
    iPad: 'Press play on your iPad to start',
    tablet: 'Press play on your tablet to start',
  }),
  // Under the app's name, while no song is picked.
  choose: select({
    phone: 'Choose a song on your phone',
    iPad: 'Choose a song on your iPad',
    tablet: 'Choose a song on your tablet',
  }),
  // At the top right, where the score will be once somebody sings. The
  // song's title has the left of that line.
  sing: 'Sing along to score',
  // Where the notes would be, for a song nobody sings in: an instrumental. It
  // tells the room why there is no line to sing along to, as a friend would.
  noVocals: 'No vocals in this song, so there are no notes to follow.',
} as const

export type TvStageMessages = typeof EN

/**
 * The longest text each line holds on a TV, measured by drawing: the page's
 * own renderer drew a thousand runs of words of each length, English and
 * Spanish, and the last length of which all stood whole is the limit. A
 * canvas neither wraps these lines nor cuts them, so a longer one leaves the
 * picture or runs into what stands beside it. The page is 1,920 px wide in
 * its own measure, 1,728 px inside the margin a TV may crop (layout.ts), and
 * its text is measured in Inter, in the place of the TV's own font.
 *
 *   paused, ready   Inter 700 at 36 px: the line to itself, 1,728 px
 *   press           Inter 600 at 36 px: the same
 *   choose          Inter 500 at 40 px: the same, from the middle out
 *   next            Inter 600 at 36 px: what the lyrics' next line leaves
 *                   of the 1,728 px, when it is 59 letters long
 *   sing            Inter 500 at 32 px: what the song's title leaves beside
 *                   it, 659 px. The title takes up to 60 % of the line
 *   noVocals        Inter 600 at 36 px: the line to itself, 1,728 px. At a
 *                   party the microphone's sign takes 300 px of it
 *
 * A projector of 4:3 has three quarters of that.
 */
const BUDGETS = {
  paused: 89,
  ready: 89,
  press: 89,
  choose: 81,
  next: 34,
  sing: 37,
  noVocals: 73,
} as const

export const TV_STAGE = /* @__PURE__ */ defineCopy(
  'i18n:tv-stage',
  EN,
  {
    es: () => import('./tv-stage.messages.es'),
    de: () => import('./tv-stage.messages.de'),
    fr: () => import('./tv-stage.messages.fr'),
    it: () => import('./tv-stage.messages.it'),
    hr: () => import('./tv-stage.messages.hr'),
  },
  { budgets: BUDGETS },
)

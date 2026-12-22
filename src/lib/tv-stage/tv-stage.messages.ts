// ============================================================
// The TV's stage, the messages: the six lines it writes by itself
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
} as const

export type TvStageMessages = typeof EN

export const TV_STAGE = /* @__PURE__ */ defineCopy('i18n:tv-stage', EN)

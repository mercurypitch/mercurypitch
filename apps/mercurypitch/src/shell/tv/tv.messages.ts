// ============================================================
// The TV chooser and its Settings group, the messages
// ============================================================
//
// TRANSLATOR NOTE. When the device starts mirroring its screen to a TV, a
// sheet asks what the TV shows: the stage (the singer's pitch line and the
// lyrics, drawn for the TV), the lyrics alone, or a mirror of the device's
// own screen. The device stays the room, where the singer sings and taps,
// and keeps the microphone. Settings, Karaoke lists the TVs the device
// remembers, each with what it shows, and a Forget.
//
// `{tv}` is the TV's own name, as the TV gives it ("LG webOS TV
// OLED48C24LA"), and stays as given. A TV whose name never came is
// `thisTv` in `remember` ("Remember for this TV"), so write `thisTv` as
// that sentence needs it; `connectedUnnamed` is a sentence of its own. In
// Settings such a TV is called `unnamed`, and that name fills `{tv}` in
// `forgetTv` and `showsTv`, which name a TV's Forget and its choices for a
// screen reader by what its card shows. The messages that name the device
// in hand are written for each: a phone, an iPad or a tablet. In
// `keepMirroring` the singer speaks: "my phone".

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── The sheet ──
  title: 'Show on the TV',
  // Closes the sheet, leaving the TV as it is.
  notNow: 'Not now',
  // A chip beside the choice the app suggests.
  recommended: 'Recommended',
  // Under the title: which TV, and that the device stays the room.
  connected: select({
    phone: '{tv} is connected. Your phone stays the room and the microphone.',
    iPad: '{tv} is connected. Your iPad stays the room and the microphone.',
    tablet: '{tv} is connected. Your tablet stays the room and the microphone.',
  }),
  connectedUnnamed: select({
    phone: 'A TV is connected. Your phone stays the room and the microphone.',
    iPad: 'A TV is connected. Your iPad stays the room and the microphone.',
    tablet: 'A TV is connected. Your tablet stays the room and the microphone.',
  }),
  // The choices' name for a screen reader.
  choices: 'What the TV shows',
  // A box: ask no more, and show this TV the same next time.
  remember: 'Remember for {tv}',
  thisTv: 'this TV',
  // The quiet third answer, under the choices: the plain mirror.
  keepMirroring: select({
    phone: 'Keep mirroring my phone',
    iPad: 'Keep mirroring my iPad',
    tablet: 'Keep mirroring my tablet',
  }),

  // ── The choices, in the sheet and in Settings ──
  stage: 'Stage',
  stageLine: 'Your pitch and the lyrics',
  lyrics: 'Lyrics',
  lyricsLine: 'The words, full screen',
  mirror: 'Mirror',
  mirrorLine: select({
    phone: 'The TV shows the phone',
    iPad: 'The TV shows the iPad',
    tablet: 'The TV shows the tablet',
  }),

  // ── Settings, Karaoke ──
  group: 'TV',
  // Before any TV is remembered: what happens when one connects.
  noneYet: select({
    phone:
      'When a TV mirrors this phone, you choose what it shows: the stage, the lyrics or the phone.',
    iPad: 'When a TV mirrors this iPad, you choose what it shows: the stage, the lyrics or the iPad.',
    tablet:
      'When a TV mirrors this tablet, you choose what it shows: the stage, the lyrics or the tablet.',
  }),
  unnamed: 'A TV with no name',
  forget: 'Forget',
  // Forget's name for a screen reader, and the name of a TV's choices.
  forgetTv: 'Forget {tv}',
  showsTv: 'What {tv} shows',
} as const

export type TvMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: a slot's width over the wider of an English and a
 * Spanish sample's average advance in its font. The sheet is drawn in the
 * Keep sheet with the chooser's own classes.
 *
 *   the heading     the sheet's content box, 350 px of Inter 600 at 24 px
 *                   (11.81 px a character)
 *   Not now         alone at the sheet's top right, half the content box
 *                   less its padding, 151 px of Inter 600 at 16 px (8.04)
 *   a choice        the option's text column, 262 px, less the Recommended
 *                   chip and the gap, 148.8 px of Inter 600 at 17 px (8.54);
 *                   in Settings the choice has 288 px
 *   Recommended     the text column less the chip's padding, the gap and
 *                   the longest choice the glossary gives, 154.6 px of Inter
 *                   600 at 12 px (6.03)
 *   Remember        the line beside the box, 312 px of Inter 400 at 16 px
 *                   (7.9): two lines, one of them for the TV's own name,
 *                   which `thisTv` may take
 *   Keep mirroring  one centered line, 318 px of Inter 500 at 16 px (7.97)
 *   Forget          the small button's room and a third of the TV's name
 *                   beside it, 112.4 px of Inter 600 at 15 px (7.53)
 *   a TV's name     the label beside Forget, 197.4 px of Inter 400 at 15 px
 *                   (7.41)
 *   the group title 322 px of Inter 500 at 11 px in capitals (7.15)
 */
const BUDGETS = {
  title: 29,
  notNow: 18,
  recommended: 25,
  remember: 39,
  thisTv: 39,
  keepMirroring: 39,
  stage: 17,
  lyrics: 17,
  mirror: 17,
  group: 45,
  unnamed: 26,
  forget: 14,
} as const

export const TV = /* @__PURE__ */ defineCopy(
  'i18n:tv',
  EN,
  {
    es: () => import('./tv.messages.es'),
    de: () => import('./tv.messages.de'),
    fr: () => import('./tv.messages.fr'),
    it: () => import('./tv.messages.it'),
    hr: () => import('./tv.messages.hr'),
  },
  { budgets: BUDGETS },
)

// ============================================================
// The More sheet, the messages: its groups, its rows and their lines
// ============================================================
//
// TRANSLATOR NOTE. The More sheet opens from the last tab. It lists the
// rooms that have no tab of their own (Karaoke, Piano, Guitar), then what
// the singer does with others (Leagues, Legend), then the singer's own
// (Account, Settings). Each row is a name and one short line under it that
// says what is true now, or else what the row is for.
//
//   Piano, Guitar   the rooms' names, as on their doors
//   Leagues         the weekly ladder a singer climbs by singing
//   a rung          a league's level on that ladder; `{rung}` is its name,
//                   kept in English (Mercling, Sparkwing, Skyvox, Highnova,
//                   Starcrest, Mercapex), so it never takes an ending
//   a run           one go at an exercise or a song
//
// Kept in English in every language (sameAsEnglish): `karaoke`, the
// Karaoke room's name, and `legend`, the Legend room's name. "Legend" in
// `legendClosed` is that name too.
//
// Every name and every line sits on one line of a row and is cut short
// with "…" when it is longer than the row (the budgets below).

import { defineCopy, ordinal, plural } from '@/lib/i18n/copy'

const EN = {
  // The sheet's name to a screen reader: the tab's name that opens it.
  title: 'More',

  // ── The three groups' headings, drawn in capitals ──
  rooms: 'Rooms',
  // Leagues and Legend: what the singer does with other singers.
  together: 'Together',
  // Account and Settings.
  you: 'You',

  // ── The rows' names ──
  karaoke: 'Karaoke',
  piano: 'Piano',
  guitar: 'Guitar',
  leagues: 'Leagues',
  legend: 'Legend',
  account: 'Account',
  settings: 'Settings',
  // A dot on a row with something new behind it, to a screen reader.
  new: 'New',

  // ── Karaoke's line ──
  // Songs of the singer's own being split into voice and band.
  karaokeOnTheirWay: plural({
    one: '{n} song on its way',
    other: '{n} songs on their way',
  }),
  // Songs of the singer's own, split and not sung yet.
  karaokeNew: plural({
    one: '{n} new song to sing',
    other: '{n} new songs to sing',
  }),
  // Every song the room holds.
  karaokeReady: plural({ one: '{n} song ready', other: '{n} songs ready' }),
  // With no songs yet: what the room is for.
  karaokeIdle: 'Sing along with the words',

  // ── Piano's line ──
  // `{song}` is the title of the song left paused in the room.
  pianoPaused: 'Paused: {song}',
  pianoIdle: 'Play along with falling notes',

  // ── Guitar's line ──
  // The songs the singer saved in the Guitar room from a file of their own.
  guitarSongs: plural({
    one: '{n} song of yours',
    other: '{n} songs of yours',
  }),
  guitarIdle: 'Tuner, chords and songs',

  // ── Account's line ──
  // `{name}` is the name the singer's account goes by.
  accountSignedIn: 'Signed in as {name}',

  // ── Leagues' line ──
  leaguesSignedOut: 'Sign in to climb',
  // Before this week's league is known: what Leagues are for.
  leaguesIdle: 'A rung higher every week',
  // `{rung}` is the league's rung, kept in English.
  leaguesNoPoints: '{rung}, no points yet this week',
  // The singer's place in this week's league: `{n}` is the place, `{size}`
  // how many singers the league has. "Skyvox, 3rd of 30".
  leaguesPlace: ordinal({
    one: '{rung}, {n}st of {size}',
    two: '{rung}, {n}nd of {size}',
    few: '{rung}, {n}rd of {size}',
    other: '{rung}, {n}th of {size}',
  }),

  // ── Legend's line ──
  // Before the running Legend is known: what the room is.
  legendIdle: 'The line everyone sings',
  legendClosed: 'No Legend is open right now',
  // The singer's best take on the running Legend, `{best}` a whole number
  // from 0 to 100, before its percent sign: write the sign the way your
  // language does ("82 %" in French).
  legendBest: 'Sung, best {best}%',

  // ── Settings' line ──
  // The device refused the microphone: the one thing worth saying.
  settingsMicOff: 'The microphone is off',
  settingsIdle: 'Microphone, storage, appearance',
} as const

export type MoreMessages = typeof EN

/**
 * The longest text each slot holds at 390 px, measured in a store-contents
 * build: a slot's width over the wider of an English and a Spanish sample's
 * average advance in its font. A row's name is 240 px of Inter 500 at
 * 17 px (8.47 px a character) beside the dot of something new, a row's line
 * 240 px of Inter 400 at 13 px (6.42), and a heading 326 px of Inter 500 at
 * 13 px in capitals with its letter spacing (8.45). A `{name}` counts as
 * written.
 */
const BUDGETS = {
  rooms: 38,
  together: 38,
  you: 38,
  karaoke: 28,
  piano: 28,
  guitar: 28,
  leagues: 28,
  legend: 28,
  account: 28,
  settings: 28,
  karaokeOnTheirWay: 37,
  karaokeNew: 37,
  karaokeReady: 37,
  karaokeIdle: 37,
  pianoPaused: 37,
  pianoIdle: 37,
  guitarSongs: 37,
  guitarIdle: 37,
  accountSignedIn: 37,
  leaguesSignedOut: 37,
  leaguesIdle: 37,
  leaguesNoPoints: 37,
  leaguesPlace: 37,
  legendIdle: 37,
  legendClosed: 37,
  legendBest: 37,
  settingsMicOff: 37,
  settingsIdle: 37,
} as const

export const MORE = /* @__PURE__ */ defineCopy(
  'i18n:more',
  EN,
  {
    es: () => import('./more.messages.es'),
    de: () => import('./more.messages.de'),
  },
  { budgets: BUDGETS },
)

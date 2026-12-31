// ============================================================
// The Warm-up, the messages: its path, its stops and its level
// ============================================================
//
// TRANSLATOR NOTE. The Warm-up runs Merc's rooms one after another, one
// short take each, on a path of stops that climbs the screen: Lip roll, Ng
// slides, Long note, Echo and First note, then the singer's song on top.
// Back from each stop, a card says how it went, then the path offers the
// next stop, which opens by itself after a few seconds unless the singer
// chooses Stay here. Once every room is sung or skipped, the singer is
// warmed up for the day. The rooms' names are their screens' titles,
// translated there. The words the path shows only with Premium are in
// warm-up.cloud.messages.ts.
//
//   a stop       one room of the Warm-up, or the song on top
//   warm up      sing the Warm-up through; warmed up: done for the day
//   skip         pass a stop over without singing it
//   Learning, Singer, Professional   the levels' names, as the level
//                control shows them
//
// `{name}` is a stop's name as the path shows it ("Ng slides", or Your
// song). `{line}` is a stop's result as its room words it ("86% lit", "8
// of 9 on pitch"). `{done}` is how many of the day's `{n}` rooms are sung.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The chip under the bar ──
  // Before a run: about how long the Warm-up takes, in minutes.
  minutes: plural({ other: '{n} min' }),
  // Back the same day after leaving halfway: the rooms sung so far. Also
  // the end's second title, under Warmed up.
  today: plural({ other: '{done} of {n} today' }),
  // Opened again the same day once warmed up, over the week's dots.
  warmedUpToday: 'Warmed up today',

  // ── The path ──
  // The list of stops, by its name to a screen reader.
  stops: 'Warm-up stops',
  // The stop on top.
  song: 'Your song',
  // Two rooms' stops, on the path and in Next: the room's name as it
  // stands, or a shorter form of it where that runs past the edge.
  lipRoll: 'Lip roll',
  firstNote: 'First note',
  // Under a stop's name once it is skipped.
  skipped: 'Skipped',
  // Each stop as a screen reader hears it: its name, then where it
  // stands: still to come, the one the path offers now, sung, or skipped.
  stopSaid: select({
    waiting: '{name}, waiting',
    next: '{name}, next',
    done: '{name}, done',
    skipped: '{name}, skipped',
  }),
  // A stop sung, with its result.
  stopSaidLine: '{name}, done, {line}',

  // ── The buttons ──
  // A fresh run.
  start: 'Start warm-up',
  // The stop the path offers now.
  next: 'Next: {name}',
  // Pass the next stop over without singing it, and the same button by its
  // name to a screen reader, which says the stop it skips.
  skip: 'Skip',
  skipStop: 'Skip {name}',
  // The countdown's pause, by its name to a screen reader.
  stay: 'Stay here',
  // What a screen reader hears as the countdown starts. `{stay}` is the
  // pause's name, as the button above says it.
  countdown: plural({
    other: 'Next: {name} in {n} seconds. Choose {stay} to wait.',
  }),
  // The card back from a stop: its result, or that it was skipped.
  card: '{name}: {line}',
  cardSkipped: '{name} skipped',
  // On the card: sing that stop once more.
  again: 'Again',

  // ── The end ──
  // The title once every room is sung or skipped.
  warmedUp: 'Warmed up',
  // What a screen reader hears at the end: the title and the rooms sung.
  endSaid: plural({ other: 'Warmed up, {done} of {n} today' }),
  // Leave the path.
  done: 'Done',
  // Open the song on top.
  sing: 'Sing a song',
  // Opened again the same day once warmed up: a new run.
  warmUpAgain: 'Warm up again',

  // ── The level, as the level control's sheet says each ──
  // What each level asks across the stops. Echo and the first note name
  // rooms of the Warm-up: write Echo as that room's title is written.
  levelLearning:
    "Slow waves and slides with plenty of room, more room around the long note, three slow notes a phrase in Echo, and the first note's line from the start.",
  levelSinger:
    'Steady waves and slides, a light vibrato on the long note, four notes a phrase in Echo, and the first note by ear.',
  levelProfessional:
    'Quick waves and slides with no notes in the breaths, a near-straight long note, five quick notes a phrase in Echo, and no line for the first note until you land.',
  // The same, for a Warm-up without First note.
  levelLearningNoFirstNote:
    'Slow waves and slides with plenty of room, more room around the long note, and three slow notes a phrase in Echo.',
  levelSingerNoFirstNote:
    'Steady waves and slides, a light vibrato on the long note, and four notes a phrase in Echo.',
  levelProfessionalNoFirstNote:
    'Quick waves and slides with no notes in the breaths, a near-straight long note, and five quick notes a phrase in Echo.',
} as const

export type WarmUpMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font. The words over
 * the path are centered on the whole screen and held to its 16 px margins.
 *
 *   minutes, today, warmedUpToday
 *                 the chip under the bar: 328 px of text between the
 *                 margins, less its padding and border, in Inter 600 at
 *                 14 px (7.03 px a character)
 *   today         also the end's line under its title: 358 px of Inter 500
 *                 at 18 px (8.97): the smaller
 *   warmedUp      the end's title: 358 px of Inter 700 at 30 px (15.19)
 *   song          the top stop's name, which never wraps and grows away
 *                 from its stop: 104.8 px to the screen's 16 px margin, in
 *                 Inter 500 at 18 px (8.97)
 *   lipRoll, firstNote
 *                 the first stop and the one under the top, the same way:
 *                 105.5 px to the margin, 121.5 px to the edge. The German
 *                 "Lippentriller" is 102.8 px
 *   skipped       the line under a stop's name, the same way: 101.8 px at
 *                 the narrowest stop (Long note's), in Inter 400 at 13 px
 *                 (6.42)
 *   start         alone under the path: 321.3 px of Inter 600 at 17 px (8.54)
 *   skip, next    side by side as the countdown runs, with its 52 px pause:
 *                 Skip has 88.8 px beside "Next: Long note", the widest
 *                 English, and Next 157.9 px beside Skip
 *   again         at the card's right end: 139.3 px of Inter 600 at 16 px
 *                 (8.04) before "Lip roll: 88% lit" beside it wraps
 *   done, warmUpAgain, sing
 *                 two buttons that share a row: 137.1 px each, in Inter 600
 *                 at 17 px
 *
 * A day has at most five rooms, so `{done}` and `{n}` draw one digit, and
 * the minutes two at most. Each budget gets back what its placeholders
 * count over that as written: today holds 39 drawn, 46 as written. `{name}`
 * in Next is a room's title, ten characters at the longest Next shows in
 * English ("First note"), four over as written: Next holds 18 drawn, 14 as
 * written. A longer title is cut short with "…", as the button cuts its
 * words.
 */
const BUDGETS = {
  minutes: 47,
  today: 46,
  warmedUpToday: 46,
  song: 11,
  lipRoll: 13,
  firstNote: 12,
  skipped: 15,
  start: 37,
  skip: 10,
  next: 14,
  again: 17,
  warmedUp: 23,
  done: 16,
  sing: 16,
  warmUpAgain: 16,
} as const

export const WARM_UP = /* @__PURE__ */ defineCopy(
  'i18n:warm-up',
  EN,
  {
    es: () => import('./warm-up.messages.es'),
    de: () => import('./warm-up.messages.de'),
    fr: () => import('./warm-up.messages.fr'),
    it: () => import('./warm-up.messages.it'),
    hr: () => import('./warm-up.messages.hr'),
  },
  { budgets: BUDGETS },
)

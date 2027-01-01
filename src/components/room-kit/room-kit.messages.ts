// ============================================================
// The room kit, the messages: the mic, a result, the level, a Warm-up stop
// ============================================================
//
// TRANSLATOR NOTE. Every exercise room of Merc's is drawn from one kit: a
// stage with Merc in it, a big round mic button under the stage, and a bar
// at the top with the room's title, its level pill and "?". These are the
// words the kit says in every room. A room's own words are its own.
//
//   the mic       the big round button that starts a take and stops it.
//                 Its name, which a screen reader says, tells what it is
//                 doing and what a tap does.
//   a take        one run of the exercise, from the tap that starts it to
//                 its result
//   the level     how close to a note counts: Learning, Singer or
//                 Professional, the same setting as the Accuracy Tier in
//                 Settings
//   a stop        one room of the Warm-up, a routine that runs several
//                 rooms one after another
//
// Merc is a name, kept in English. `{level}` is a level's name as the pill
// shows it. `{name}` is the Warm-up's name, as its title says it.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The mic, by its name to a screen reader ──
  // Open, but not the singer's turn: a count-in, Merc singing, the demo.
  micWait: 'Wait for your turn. Tap to stop',
  // Open, and the singer's turn.
  micListening: 'Listening. Tap to stop',
  // Open, after a run's last round, until its result shows.
  micResult: 'Your result is coming. Tap to stop',
  // Closed, at a result.
  micOff: 'Microphone off',
  // While it opens, after the tap.
  micOpening: 'Opening the microphone',
  // Open before a run, listening for the easy note the singer picks.
  micSettle: 'Listening for your note. Tap to stop',

  // ── The chip over the stage ──
  // The singer's turn, after Merc's. Also the title of the card that ends
  // the demo, when the singer tries it.
  yourTurn: 'Your turn',

  // ── A result: the same again, or out of the room ──
  again: 'Again',
  done: 'Done',

  // ── The mic would not open ──
  // For any reason but a refusal: another app has it, or it failed.
  micFailed:
    'The microphone did not open. Check that no other app is using it, then try again.',
  // The phone refused it, and the app cannot open Settings from here.
  micRefused:
    'Merc needs the microphone to hear you. Allow it in Settings, then try again.',
  // The phone refused it. Open Settings is the button under this line, and
  // the app looks at the mic again by itself when the singer comes back.
  micRefusedSettings:
    'Merc needs the microphone to hear you. Allow it in Settings.',
  // The phone's Settings, opened at this app's page.
  openSettings: 'Open Settings',
  tryAgain: 'Try again',

  // ── The level: a pill in the bar, and the sheet it opens ──
  // The pill's name to a screen reader. The pill shows the level's name.
  levelPill: 'Level: {level}',
  // The sheet's heading, and its name.
  level: 'Level',
  // Under the heading. In the app, whose Settings has no such setting:
  levelLineApp: 'Your other exercises use this level too.',
  // And on the web, where Accuracy Tier is the setting's heading in Settings
  // (`tier` in src/components/settings-practice.messages.ts): write the two
  // alike.
  levelLine:
    'This is the Accuracy Tier from Settings, so your other exercises use it too.',
  // The sheet's close button, by its name.
  close: 'Close',
  // The three levels as a group, by its name.
  levels: 'Levels',

  // ── A room as a stop of the Warm-up ──
  // Where the level pill was, before the take: on to the next stop.
  skipStop: 'Skip stop',
  // The result held before the Warm-up goes on, to a screen reader: a tap
  // anywhere goes back to the Warm-up.
  backToWarmUp: 'Back to the warm-up',
  // The chip before the take: which stop, `{index}` of the Warm-up's `{n}`.
  stopOf: plural({ other: '{name} {index} of {n}' }),
} as const

export type RoomKitMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   again, done   a result's two buttons, side by side: 167 px each, in
 *                 Inter 600 at 17 px (8.54 px a character), and the Legend
 *                 room's, 140 px each in Inter 600 at 16 px (8.04 px): the
 *                 smaller
 *   openSettings, tryAgain
 *                 the mic's way back: alone, the row's 356 px; side by
 *                 side once a trip to Settings changed nothing, 167 px
 *                 each, as Again and Done: the smaller. German's
 *                 "Einstellungen öffnen" is 169.2 px and stands on one
 *                 line there: drawn from their CSS, the two buttons give
 *                 their words 171.5 px each
 *   skipStop      in the bar, where the level pill was, in Inter 600 at
 *                 13 px (6.53 px): 107 px, what the bar leaves beside
 *                 Back and "?" once the room's title has its own budget
 *                 (screen-titles.messages.ts, 13 characters)
 *   stopOf        the chip over the stage: 224 px in Lip roll, in Inter
 *                 600 at 14 px (7.03 px)
 *   yourTurn      the demo's end card's title, 311 px in Inter 700 at
 *                 20 px (10.13 px), and a room's chip (31, as stopOf):
 *                 the smaller
 *   level         the level sheet's heading beside its close button:
 *                 300 px in Inter 600 at 18 px (9.04 px)
 */
const BUDGETS = {
  again: 17,
  done: 17,
  openSettings: 20,
  tryAgain: 19,
  skipStop: 16,
  stopOf: 31,
  yourTurn: 30,
  level: 33,
} as const

export const ROOM_KIT = /* @__PURE__ */ defineCopy(
  'i18n:room-kit',
  EN,
  {
    es: () => import('./room-kit.messages.es'),
    de: () => import('./room-kit.messages.de'),
    fr: () => import('./room-kit.messages.fr'),
    it: () => import('./room-kit.messages.it'),
    hr: () => import('./room-kit.messages.hr'),
  },
  { budgets: BUDGETS },
)

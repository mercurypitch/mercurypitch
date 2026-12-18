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
  // Under the heading. Accuracy Tier is the setting's name in Settings.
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

export const ROOM_KIT = /* @__PURE__ */ defineCopy('i18n:room-kit', EN)

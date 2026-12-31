// ============================================================
// Voice Mirror, the messages: the tasks, from the overview to the last note
// ============================================================
//
// TRANSLATOR NOTE. Voice Mirror asks a visitor for three short tasks and
// listens to each: slide the voice up and down like a siren, hold one note,
// and sing back five notes that it plays. The visitor may never have sung for
// a machine before, and reads most of this a second before they sing: short,
// friendly and plain, never a test and never a judgment.
//
//   take          one recording of the singer, of a few seconds
//   voice twin    a famous singer whose type of voice is theirs. Playful
//   voiceprint    the picture that comes out of it
//   range         from the lowest to the highest note somebody sings
//
// What stands beside the canvas during a take is in take-cues.messages.ts.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── The overview, before the first run ──
  // Its title and the two sentences under it. Small over the title stands
  // `howItWorks` of mirror-start.messages.ts.
  overviewTitle: 'Three little tasks, one voiceprint',
  overviewLede:
    "Watch what to do. The timed part takes about a minute, and each task starts when you say you're ready.",
  // Four cards, each with a small animated drawing: the first two halves of
  // the siren, the held note, the notes to sing back. The first card says
  // what the task itself says (`says` below), and so does the title of the
  // second (`task`).
  holdCard: 'Hold a note',
  matchCard: 'Sing it back',
  overviewSays: select({
    'glide-down': 'Then slide back down, top to bottom. Same siren, reversed.',
    hold: 'Pick any comfortable note and keep it steady. The ring tightens.',
    match: 'Hear a tone, then match it with your voice. Any octave counts.',
  }),
  // To a screen reader: a card's drawing, by what it shows, and which of the
  // cards is lit.
  demo: 'Animated demo: {instruction}',
  showingStep: 'Showing step {n} of {all}',
  letsGo: "Let's go",
  back: 'Back',

  // ── The microphone ──
  micTitle: 'One thing first',
  // The browser is asking the visitor for the microphone.
  waiting: 'Waiting for microphone permission…',
  // The microphone is open and is being tried for two seconds.
  checking: 'Checking your microphone. Say "ahh"…',
  // Under it: what the device calls that microphone, "USB Mic".
  listeningTo: 'Listening to: {microphone}',
  // It opened, and next to nothing comes in.
  quiet: "We're not hearing much from your microphone.",
  // Then what to do, where the device has no other microphone.
  quietAdvice:
    "Close other apps that might be using the mic, check the microphone permission in your phone's browser settings, then test again.",
  // And where it has. `{microphone}` is what the device calls the one in use,
  // or `defaultInput` where it does not say.
  picked:
    "The browser picked {microphone}. If that's not the mic in front of you, switch it here and test again.",
  defaultInput: 'a default input',
  // Over the list of the microphones to pick from, and in it for one with no
  // name.
  microphone: 'Microphone',
  testAgain: 'Test again',
  continueAnyway: 'Continue anyway',
  backToStart: 'Back to start',
  // It did not open: the visitor or the browser said no, or the microphone
  // they picked from the list would not start. Often the browser's reason
  // stands there instead (mic-errors.messages.ts).
  denied: 'Microphone access was denied. Allow mic access to continue.',
  notOpened: 'Could not open that microphone.',
  tryAgain: 'Try again',

  // ── A task ──
  // Which of the three it is, over its name. The siren up and the siren down
  // are one task.
  taskOf: 'Task {n} of 3',
  task: select({
    'glide-up': 'Glide up',
    'glide-down': 'Glide down',
    hold: 'Hold',
    match: 'Match',
  }),
  // What to do. In the third, a ring on the canvas closes around the note as
  // it is held.
  says: select({
    'glide-up':
      'Slide like a siren, from your lowest comfy note to your highest comfortable note.',
    'glide-down': 'Now slide back down, top to bottom. Same siren, reversed.',
    hold: 'Pick any comfortable note and hold it steady. The ring tightens as you hold.',
    match: 'Listen to the tone, then match it back. Any octave counts.',
  }),
  // The notes of the last task, one after another. The second is said when a
  // take had no note in it, and that note comes once more.
  noteOf: 'Note {n} of {all}',
  noteAgain: "Note {n} of {all}. We couldn't hear a note there. One more try!",
  // The button that starts the countdown.
  imReady: "I'm ready",
  // Over the countdown "3, 2, 1": before the voice slides or holds, before
  // the first note to sing back sounds, and after one has sounded.
  countIn: select({
    breath: 'Take a breath.',
    first: 'Here comes the first note.',
    keep: 'Keep that note in your head.',
  }),
  // A take may end early: the button, and what stands under it.
  done: "I'm done",
  weKeep: "We keep what we've heard.",

  // ── Free Sing ──
  // In place of the tasks: one long take of anything.
  freeTitle: 'Free take',
  freeSays:
    'Anything you like, for 40 seconds. Your shower song counts. No targets, no judgment: we map what your voice actually does.',

  // ── The voice twin, after the second task ──
  // Under the famous singer's portrait: who they are, `who` below, and why
  // it is they. The second is for a voice of no known type.
  twin: '{singer}: {who}, the voice type your range overlaps most. A broad guide, not a verdict.',
  twinNoType:
    '{singer}: a famous singer of the voice type your range overlaps most. A broad guide, not a verdict.',
  // `{who}` in the line above, by the singer's type of voice. The singers of
  // the first four are men, the others women.
  who: select({
    bass: 'a famous bass',
    'bass-baritone': 'a famous bass-baritone',
    baritone: 'a famous baritone',
    tenor: 'a famous tenor',
    alto: 'a famous alto',
    'mezzo-soprano': 'a famous mezzo-soprano',
    soprano: 'a famous soprano',
  }),
  // The way on to the last task, and what it takes, said under the buttons.
  addAccuracy: 'Add my accuracy score',
  fiveNotes: 'Five short notes to sing back (about a minute).',
  // Copies a link that shows this voice twin to a friend.
  copyLink: 'Copy a link to this',
} as const

export type MirrorRunMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, where a line is 350 px
 * wide. Found by drawing English and Spanish in the web build. The page draws
 * in the device's own font: here Inter.
 *
 *   overviewTitle   two lines of 700 at 27.2 px (13.4 px a character)
 *   micTitle, task, one line of the same. A second pushes the canvas of a
 *   freeTitle       task down. `task` names a card of the overview too, which
 *                   holds 34
 *   holdCard,       a card's name on one line of 316 px, 600 at 16.3 px (8 px)
 *   matchCard
 *   letsGo,         a button on one line, 600 at 16.8 px (8.2 px).
 *   testAgain,      `tryAgain` and `backToStart` stand side by side up to 22
 *   continueAnyway, characters together, and one under the other past that
 *   backToStart,
 *   tryAgain,
 *   imReady,
 *   addAccuracy
 *   back, copyLink  a quiet button, 400 at 14.4 px (6.9 px)
 *   microphone      over the list, 400 at 10 px in capitals, 320 px wide
 *   taskOf          over a task's name, 400 at 13.6 px in capitals, 1.9 px
 *                   apart (10 px)
 *   noteOf          one line of 400 at 16 px (7.7 px)
 *   countIn         over the countdown, 400 at 15.2 px (7.3 px)
 *   done, weKeep    under the canvas, 600 at 14.7 px (7.2 px) and 400 at
 *                   12.8 px (6.1 px)
 */
const BUDGETS = {
  overviewTitle: 45,
  micTitle: 24,
  task: 24,
  freeTitle: 24,
  holdCard: 34,
  matchCard: 34,
  letsGo: 33,
  testAgain: 33,
  continueAnyway: 33,
  backToStart: 33,
  tryAgain: 33,
  imReady: 33,
  addAccuracy: 33,
  back: 46,
  copyLink: 43,
  microphone: 39,
  taskOf: 34,
  noteOf: 44,
  countIn: 46,
  done: 42,
  weKeep: 55,
} as const

export const MIRROR_RUN = /* @__PURE__ */ defineCopy(
  'i18n:mirror-run',
  EN,
  {},
  { budgets: BUDGETS },
)

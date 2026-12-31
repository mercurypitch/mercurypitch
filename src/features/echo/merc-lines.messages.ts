// ============================================================
// Merc's lines in Echo, the messages
// ============================================================
//
// TRANSLATOR NOTE. What Merc says in his bubble in Echo: a room where Merc
// sings a short phrase and the singer sings it back, note for note. Each
// note sung on pitch lights a star, and a phrase sung whole joins the sky.
// Merc speaks English only: where he says a line aloud (the room's opening
// lines), his English recording plays while his bubble shows your
// translation, like a subtitle. So keep each line close to its English: a
// singer may hear one and read the other.
//
// His rule for every line: plain words, one register, each line says what
// the voice did and what to do about it. Never about the singer: the lines
// are about the sound.
//
//   a phrase     the few notes Merc sings, which the singer sings back
//   on pitch     sung right on the note
//   flat, sharp  sung a little under, or a little over, the note: not the
//                written flat and sharp signs
//   a star lit   a note sung on pitch
//
// `{note}`, `{sung}` and `{target}` are notes' names ("C4", "F#3"), never
// translated. `{level}` is the level's name as the level control shows
// it: Learning, Singer or Professional. `{landed}` is how many notes were
// sung on pitch, of `{n}`.
//
// A line about one note of the phrase names it by its place, whole for
// each place: the case is the place, from 1 to 6, and `other` for a later
// one, where `{nth}` is its number. A phrase has at most five notes today.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  // The first is also the Warm-up's cue, which plays the same recording.
  introFirst: 'I sing it first. Then you sing it back.',
  introListen: 'Listen to my phrase, then sing it back to me.',
  // No note to start from yet: the singer's own note starts the phrases
  // (said aloud).
  anyEasy: "Sing any easy note first. I'll start my phrases there.",
  anyStart: "Start on a note that feels easy. I'll build my phrases on it.",
  // Merc caught the singer's note.
  foundFirst: "Got it: {note}. Here's the first phrase.",
  foundFrom: "{note} it is. Here's my first phrase.",

  // ── While a phrase is sung back ──
  // Singing while Merc still sings: all the mic hears is his voice.
  earlyLast: 'Wait for my last note, then sing.',
  earlyFinish: 'Let me finish, then sing it back.',
  // One note of the phrase sung under its pitch: come up.
  flatLift: select({
    '1': 'The first note sat flat. Lift it a little.',
    '2': 'The second note sat flat. Lift it a little.',
    '3': 'The third note sat flat. Lift it a little.',
    '4': 'The fourth note sat flat. Lift it a little.',
    '5': 'The fifth note sat flat. Lift it a little.',
    '6': 'The sixth note sat flat. Lift it a little.',
    other: 'The number {nth} note sat flat. Lift it a little.',
  }),
  flatUp: select({
    '1': 'The first note was a touch flat. Aim higher.',
    '2': 'The second note was a touch flat. Aim higher.',
    '3': 'The third note was a touch flat. Aim higher.',
    '4': 'The fourth note was a touch flat. Aim higher.',
    '5': 'The fifth note was a touch flat. Aim higher.',
    '6': 'The sixth note was a touch flat. Aim higher.',
    other: 'The number {nth} note was a touch flat. Aim higher.',
  }),
  // One note of the phrase sung over its pitch: come down.
  sharpEase: select({
    '1': 'The first note went sharp. Ease it down.',
    '2': 'The second note went sharp. Ease it down.',
    '3': 'The third note went sharp. Ease it down.',
    '4': 'The fourth note went sharp. Ease it down.',
    '5': 'The fifth note went sharp. Ease it down.',
    '6': 'The sixth note went sharp. Ease it down.',
    other: 'The number {nth} note went sharp. Ease it down.',
  }),
  sharpDown: select({
    '1': 'The first note was a touch sharp. Come down a little.',
    '2': 'The second note was a touch sharp. Come down a little.',
    '3': 'The third note was a touch sharp. Come down a little.',
    '4': 'The fourth note was a touch sharp. Come down a little.',
    '5': 'The fifth note was a touch sharp. Come down a little.',
    '6': 'The sixth note was a touch sharp. Come down a little.',
    other: 'The number {nth} note was a touch sharp. Come down a little.',
  }),
  // Another note than Merc's: the note sung, and the one he sang.
  otherWas: 'You sang {sung}. That note was {target}.',
  otherLanded: 'That was {sung}. I sang {target}.',
  // Sliding through the notes without landing on them.
  slidLand: 'Land on each note before you move on.',
  slidStay: 'Stay on each note a moment, then move.',
  // Nothing heard after Merc's phrase.
  silentAfter: "I didn't hear you. Sing it back after my last note.",
  silentTurn: 'Nothing reached me. When my last note ends, it is your turn.',

  // ── After each phrase ──
  // Every note of the phrase's `{n}` on pitch.
  allCount: plural({ other: 'All {n} notes. Next phrase.' }),
  allPitch: "All on pitch. Here's the next one.",
  // Some of them.
  someNext: plural({ other: '{landed} of {n}. Next one.' }),
  someOn: plural({ other: '{landed} of {n} on pitch. Next phrase.' }),
  // Merc sings the phrase again, when the singer asks.
  replayOnce: 'Once more. Listen.',
  replayAgain: 'Here it is again.',

  // ── At the result: the run's `{n}` notes ──
  // All on pitch.
  resultAll: plural({ other: 'All {n} notes on pitch.' }),
  resultEvery: plural({ other: 'Every note on pitch: {n} of {n}.' }),
  // What slipped most, and the one fix: jumps up landed flat,
  leapsFlat: 'Your jumps up landed flat. Aim higher on the leaps.',
  // steps down ran sharp,
  stepsSharp: 'Steps down ran sharp. Let them fall a little further.',
  // or the phrases' last notes slipped.
  endsSlipped: 'The last notes slipped. Hold the end of each phrase a moment.',
  // Otherwise the count.
  resultOn: plural({ other: '{landed} of {n} on pitch.' }),
  resultStars: plural({ other: '{landed} of {n} stars lit.' }),
  // More than the singer's best at this level.
  bestLevel: plural({ other: 'New best at {level}: {landed} of {n}.' }),
  // Again, after a run.
  againNew: 'New phrases, same level.',
  againFresh: 'Fresh phrases. Same level.',

  // ── At rest ──
  // A minute with no voice: the mic closed.
  restOff: 'No voice for a minute, so the mic is off. Tap it to sing.',
  // The singer left the app mid-run: the run was dropped.
  leftStopped: 'That run stopped when you left. Tap the mic to start again.',
} as const

export type EchoMercMessages = typeof EN

export const ECHO_MERC = /* @__PURE__ */ defineCopy('i18n:echo-merc', EN, {
  es: () => import('./merc-lines.messages.es'),
  de: () => import('./merc-lines.messages.de'),
  fr: () => import('./merc-lines.messages.fr'),
  it: () => import('./merc-lines.messages.it'),
  hr: () => import('./merc-lines.messages.hr'),
})

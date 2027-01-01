// ============================================================
// The native onboarding, the messages: Merc's first note with the singer
// ============================================================
//
// TRANSLATOR NOTE. The onboarding is a new singer's first minute: Merc says
// hello, asks for one note, names it, finds the singer's range, shows their
// voice, sings one line with them, and shows them where to go next. Merc's
// lines are plain and specific, one sentence at a time, and never say
// "wrong", "failed" or "bad". What the last step says of a singer's own
// songs is in onboarding.cloud.messages.ts.
//
// Merc speaks English only. His bubble shows his line in the app's
// language, like a subtitle. He says some of these lines aloud, from English
// recordings (merc-spoken.ts): an English line reworded here needs a new
// recording, and aloud.test.ts says which.
//
// Words that would translate badly here:
//
//   Sing          in "Start here: the Sing room." the room's name, kept as
//                 the app names its rooms; elsewhere the verb
//   flat, sharp   sung below or above the note, never a mood
//   a hair        by a very little
//   'ahh', 'ooo'  the vowel to sing, written as it sounds; write the vowel
//                 your language would sing
//   legend        in `twinMeaning`, a famous singer; not a room's name
//
// A note's name ("E2", "F♯3") is never translated: `{note}`, `{low}` and
// `{high}` are always note names. Merc is always Merc.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // The onboarding layer's name, to a screen reader.
  title: 'Your first note',
  // Top right on every step, small: past this step, to the next.
  skip: 'Skip',
  // The bars at the top, to a screen reader: how far along the singer is.
  stepOf: 'Step {step} of {steps}',

  // ── The first note ──
  // Merc's first line, as he lands.
  hello: "Hi, I'm Merc.",
  // His second, among the rooms' doors: where a new singer starts. "Sing"
  // is the room's name.
  startHere: 'Start here: the Sing room.',
  // His ask, and while he waits for a voice.
  ask: 'Sing me one note, any note.',
  // The label of a line Merc hums as an example; a tap hums it.
  example: 'Example',
  // Its name to a screen reader: what a tap does.
  hearExample: 'Hear the example',
  // Under the mic, and its name: what a tap does.
  sing: 'Sing a note',
  // Before the microphone is first asked for.
  listens: 'Merc listens while you sing and draws your pitch on screen.',
  // The mic's name while it opens.
  opening: 'Opening the microphone',
  // The mic's name to a screen reader while it listens: what a tap does.
  // Not on screen, where it read as something the singer had to do.
  listening: 'Listening. Tap to stop',
  // Under the mic while it listens, and the line under that.
  micListening: 'Listening',
  stopsItself: 'It stops by itself. No need to tap.',
  // A voice is in, and the ring round the mic fills.
  hold: 'Hold it there.',
  // The note was let go of too soon; Merc is still listening.
  holdLonger: 'Hold it a little longer.',
  // Five seconds of sound with no note in it: too far away, or a noisy room.
  comeCloser: "I can't quite hear a note. Come a little closer.",
  // Five seconds of silence.
  anyNote: "Any note at all. Just say 'ahh' and hold it.",
  // Half a minute of it: the mic is shut, and a tap tries again.
  missed: "I didn't hear a note. Tap the mic to try again.",
  // Under a check mark, where the mic was: the note, or the range, is in.
  gotIt: 'Got it',
  // The mic's name on the range, before a tap starts it.
  findRange: 'Find my range',
  // With a range already kept on this device, and on the reveal, small: the
  // two glides once more.
  findRangeAgain: 'Find my range again',
  // Merc, as a skipped range lets the singer go on to the sung line.
  skipped: "No problem. Let's sing a line instead.",
  // The same, when the range was opened from the account step's "Find your
  // range first" and skipped: that step comes back, with the row on it.
  skippedToKeep: "It's here when you want it.",
  // Under a refused mic's Try again: the one way on.
  withoutMic: 'Continue without the mic',
  // Merc, when the device has the mic turned off for the app.
  micOff: "I can't hear you. The microphone is off in Settings.",
  // And after a Try again that changed nothing.
  micStillOff: 'Still off. Turn on Microphone in Settings.',
  // Merc, when the mic would not open for another reason.
  micFailed: "The microphone didn't open. Another app may be using it.",
  // And after a Try again that changed nothing.
  micStillFailed: 'Still not open. Close the other app, then try again.',
  // The microphone's promise, by the first ask for it, by the device in
  // hand.
  voicePromise: select({
    phone: 'Your voice stays on this phone.',
    iPad: 'Your voice stays on this iPad.',
    tablet: 'Your voice stays on this tablet.',
  }),
  // The note sung, named back. The case is the English article before the
  // note's name ("an E2", "a C4"); a language without one writes the same
  // sentence in both.
  heard: select({ a: "That's a {note}.", an: "That's an {note}." }),
  // Under the named note: what the name means, to somebody who has never
  // read one.
  noteMeaning:
    '{note} is the name of the note you sang. Higher notes get higher numbers.',

  // ── The range ──
  // The layer's name on the range.
  rangeTitle: 'Your range',
  // Over the range: what it is for. A voiceprint is the picture of a voice
  // the next step shows.
  rangeOffer: 'Find your range and get your voiceprint',
  // The first glide, and the ask before a tap starts it. It starts about
  // where the singer talks, and goes only as far as feels easy. Merc says it
  // and then shows it, on 'ooo', and the singer waits for both: keep these
  // three short.
  slideDown: "Start near your speaking voice. Glide down while it's easy.",
  // The second glide. He shows it from the note the first one started on.
  slideUp: "Now glide up while it's easy.",
  // The same, for a deep voice: it stops before head voice (the light, thin
  // sound at the top, falsetto), or before the voice cracks.
  slideUpDeep: 'Now glide up, and stop before it turns thin or cracks.',
  // Five seconds and no voice, on each glide.
  slideDownNudge: "Any easy note on 'ooo', then glide down.",
  slideUpNudge: "The same note on 'ooo', then glide up.",
  // Under the mic while Merc shows a glide, before the singer's.
  listenFirst: 'Listen first, then you try.',
  // No range in what was heard: the mic is shut, a tap tries again.
  unheard: "I couldn't follow that one. Tap the mic and glide on 'ooo'.",
  // A range of one note, more or less.
  narrow: 'That stayed close to one note. Tap the mic and glide further.',
  // With a range already kept on this device: to the reveal of it.
  seeVoice: 'See my voice',
  // The range just found, lowest note to highest. Ranges move, hence
  // "today".
  rangeLine: "{low} to {high}. That's your range today.",
  // Under the range just found: how wide it is. `{span}` is one of the
  // span messages below, "about two octaves".
  rangeMeaning: 'Your lowest note to your highest: {span}.',

  // How wide a range is, in octaves a new singer can picture, rounded to
  // the nearest half octave. Each stands alone: after "Your lowest note to
  // your highest:" and after the range on the reveal ("E2 to G4 ·").
  spanUnder: 'under an octave',
  // A whole number of octaves, by the count. English writes counts up to
  // ten as words, so each is a case; from 11 up, `spanWholeMany`.
  spanWhole: select({
    '1': 'about an octave',
    '2': 'about two octaves',
    '3': 'about three octaves',
    '4': 'about four octaves',
    '5': 'about five octaves',
    '6': 'about six octaves',
    '7': 'about seven octaves',
    '8': 'about eight octaves',
    '9': 'about nine octaves',
    '10': 'about ten octaves',
  }),
  spanWholeMany: plural({ other: 'about {n} octaves' }),
  // The count of whole octaves, and a half more.
  spanAndHalf: select({
    '1': 'about an octave and a half',
    '2': 'about two and a half octaves',
    '3': 'about three and a half octaves',
    '4': 'about four and a half octaves',
    '5': 'about five and a half octaves',
    '6': 'about six and a half octaves',
    '7': 'about seven and a half octaves',
    '8': 'about eight and a half octaves',
    '9': 'about nine and a half octaves',
    '10': 'about ten and a half octaves',
  }),
  spanAndHalfMany: plural({ other: 'about {n} and a half octaves' }),

  // ── The reveal ──
  // The layer's name on the reveal, and the card's headline for a range
  // that matches no voice type.
  revealTitle: 'Your voice',
  // The card's headline: the voice type the range matches best.
  voiceType: select({
    Bass: "You're a bass",
    'Bass-baritone': "You're a bass-baritone",
    Baritone: "You're a baritone",
    Tenor: "You're a tenor",
    Alto: "You're an alto",
    'Mezzo-soprano': "You're a mezzo-soprano",
    Soprano: "You're a soprano",
  }),
  // The range on the card, and how wide it is. `{span}` is a span message.
  rangeSubline: '{low} to {high} \u00b7 {span}',
  twinLabel: 'Your voice twin',
  // Under the twin's name: what a voice twin is. A legend is a famous
  // singer here. The no-break space keeps "a range" on one line.
  twinMeaning: 'A legend with a\u00a0range like yours.',
  voiceprint: "That's your voiceprint. It changes as you practice.",
  // The reveal's button with no account yet: to the step that keeps it.
  keepVoiceprint: 'Keep my voiceprint',
  // And with one: on to the sung line.
  singWithMerc: 'Sing a line with Merc',
  // From the sung line to what follows it.
  continue: 'Continue',
  share: 'Share',
  // The share sheet's title.
  shareTitle: 'My voiceprint',
  // The line the share sheet is handed: the singer's twin when there is
  // one, a famous singer's name, and their range when there is none.
  shareTwin: '{twin} is my voice twin.',
  shareRange: 'My range is {low} to {high}.',
  // Where there is no share sheet, the link is copied instead.
  linkCopied: 'Link copied.',
  // Neither the sheet nor the clipboard would take it.
  shareFailed: "Couldn't open the share sheet.",

  // ── The sung line ──
  // The layer's name on the line.
  lineTitle: 'Sing one line',
  // Merc's ask: he sings first, then the singer.
  lineAsk: 'Listen first, then sing it back.',
  // The same, for a singer who has heard it and asked for it again.
  lineAskAgain: 'Here it is again. Listen, then sing it back.',
  // He has sung it, and the singer can start whenever they like. For
  // somebody who has never sung a melody back: how to go about it. "Three
  // notes" is the button under the mic.
  lineGo: 'New to singing? Hear it a few times, or start with three notes.',
  // The same, with the three notes picked: each is lower than the one
  // before it.
  threeGo: 'Three notes, each a step lower. Hear them as often as you like.',
  // Under the mic before the first tap: what the tap starts.
  lineHow: "Merc sings it first, then it's your turn.",
  // The mic's name before Merc has sung it: what a tap does.
  singLine: 'Sing the line',
  // And once he has: the singer sings it back to him.
  singBack: 'Sing it back',
  // Small, under the mic: Merc sings it once more, as often as it is tapped.
  hearAgain: 'Hear it again',
  // Beside it: the short tune in place of the line, and the line in place of
  // the short tune.
  threeNotes: 'Three notes',
  wholeLine: 'The whole line',
  // Under the mic while Merc sings: whose turn it is.
  mercsTurn: "Merc's turn",
  // The button beside that, at the screen's edge: the singer would rather not
  // hear him out, and sings now. One or two short words, for a phone 320 wide.
  myTurn: 'My turn',
  // Under that, while he sings it for them to learn: humming along helps, and
  // nothing they hum is scored.
  humAlong: "Hum along if you like. This part isn't scored.",
  // Under that, with the mic open: nothing more to tap.
  turnNext: 'Your turn comes right after.',
  // Merc is done: under the mic while the beats are counted, and read out.
  getReady: 'Get ready',
  // Its name to a screen reader then: what a tap does.
  getReadyStop: 'Get ready. Tap to stop',
  // No voice at all in the turn: the mic is shut, a tap tries again.
  lineUnheard: "I couldn't hear that one. Tap the mic and sing it back.",
  // Sing it again, from Merc's part.
  again: 'Once more',
  // Under four in ten on the line, the big button: the short tune first.
  tryThree: 'Try three notes',
  // The score: notes sung on pitch, of the notes there are. `{n}` is ten on
  // the line and three on the short tune.
  lineScore: plural({ other: '{hit} of {n} notes on pitch' }),

  // Merc's word on the sung line, by how much of it was on pitch. Every
  // note on pitch: the count of the notes, as English writes it. The line
  // has ten notes and the short tune three, so "All ten. Clean." and "All
  // three. Clean." are the ones a singer sees; the other cases keep the
  // English the app has for a tune of another length.
  allClean: select({
    '0': 'All none. Clean.',
    '1': 'All one. Clean.',
    '2': 'All two. Clean.',
    '3': 'All three. Clean.',
    '4': 'All four. Clean.',
    '5': 'All five. Clean.',
    '6': 'All six. Clean.',
    '7': 'All seven. Clean.',
    '8': 'All eight. Clean.',
    '9': 'All nine. Clean.',
    '10': 'All ten. Clean.',
  }),
  allCleanMany: plural({ other: 'All {n}. Clean.' }),
  // Seven in ten or more on pitch. The rest were sung a little under the
  // note ("a hair flat"), under it, a little over, over it, not at all, or
  // some of each.
  nearlyHairFlat: 'Nearly all. The rest sat a hair flat.',
  nearlyFlat: 'Nearly all. The rest sat flat. Sing them higher.',
  nearlyHairSharp: 'Nearly all. The rest sat a hair sharp.',
  nearlySharp: 'Nearly all. The rest sat sharp. Sing them lower.',
  nearlyUnsung: 'Nearly all. The rest went by unsung.',
  nearlyMixed: 'Nearly all. Listen once more for the rest.',
  // Four in ten or more: the same, and the high notes sung under. The count
  // is of the notes that were not on pitch: one, only on the short tune.
  startHighFlat: 'Good start. The high notes want a little more lift.',
  startFlatLittle: plural({
    one: 'Good start. One note sat flat. Sing it a little higher.',
    other: 'Good start. Some notes sat flat. Sing them a little higher.',
  }),
  startFlat: plural({
    one: 'Good start. One note sat flat. Sing it higher.',
    other: 'Good start. Some notes sat flat. Sing them higher.',
  }),
  startSharpLittle: plural({
    one: 'Good start. One note sat sharp. Sing it a little lower.',
    other: 'Good start. Some notes sat sharp. Sing them a little lower.',
  }),
  startSharp: plural({
    one: 'Good start. One note sat sharp. Sing it lower.',
    other: 'Good start. Some notes sat sharp. Sing them lower.',
  }),
  startUnsung: plural({
    one: 'Good start. One note went by unsung. Sing every one.',
    other: 'Good start. Some notes went by unsung. Sing every one.',
  }),
  startMixed: 'Good start. Listen once more, then match me note for note.',
  // Under four in ten, on the short tune.
  warmingUp: 'Your voice is still warming up. Try it once more.',
  // The same on the whole line: the big button under it is Try three notes.
  warmingUpLine: 'Your voice is still warming up. Try three notes first.',

  // ── What to do next ──
  // The last step, its headline and its name: everything until now was about
  // pitch, and good singing is more than that.
  nextTitle: 'Pitch is one part of singing',
  // Merc, under it: what else a voice is, and that all of it can be trained.
  // "Tone" is the color of a voice, bright or warm, not a note.
  nextSays:
    'Breath, tone, timing and feeling shape how you sound too. Exercises and songs build them all.',
  // Three ways on, each a button: its name, and under it what is behind it.
  // The Warm-up's exercises, and about how long all of them take. The space
  // before "min" is one that no line breaks at.
  doorWarmUp: 'Warm up',
  doorWarmUpLine: plural({
    other: 'Breath, tone and a steady note, in about {n}\u00a0min.',
  }),
  // The Ear Lab: listening drills.
  doorEar: 'Train your ear',
  doorEarLine: 'Hear pitch and timing better, and sing them better.',
  // The Karaoke room, by what one does there; the line under it, with the
  // songs that come with the app.
  doorSong: 'Sing karaoke',
  doorSongLine: 'Follow the words, and see your pitch as you sing.',
  // Under the three, plain: to the screen with every room's door.
  allRooms: 'See all the rooms',
} as const

export type OnboardingMessages = typeof EN

/**
 * What Merc says on the sung line. He stands at the side there and his line
 * beside him, in a row held at three lines of the bubble (LineView.module.css),
 * so the lane under it stays where it is as he speaks. A line has 186 px of
 * Inter 500 at 17 px on a phone 360 px wide, 216 at 390, and three of the
 * narrow ones hold 63 characters at the most, the English of `threeGo`. A
 * translation of about that many may still run to a fourth: look at it on a
 * narrow phone.
 */
const SUNG_LINE = 63

const BUDGETS = {
  lineAsk: SUNG_LINE,
  lineAskAgain: SUNG_LINE,
  lineGo: SUNG_LINE,
  threeGo: SUNG_LINE,
  lineUnheard: SUNG_LINE,
  allClean: SUNG_LINE,
  allCleanMany: SUNG_LINE,
  nearlyHairFlat: SUNG_LINE,
  nearlyFlat: SUNG_LINE,
  nearlyHairSharp: SUNG_LINE,
  nearlySharp: SUNG_LINE,
  nearlyUnsung: SUNG_LINE,
  nearlyMixed: SUNG_LINE,
  startHighFlat: SUNG_LINE,
  startFlatLittle: SUNG_LINE,
  startFlat: SUNG_LINE,
  startSharpLittle: SUNG_LINE,
  startSharp: SUNG_LINE,
  startUnsung: SUNG_LINE,
  startMixed: SUNG_LINE,
  warmingUp: SUNG_LINE,
  warmingUpLine: SUNG_LINE,
} as const

export const ONBOARDING = /* @__PURE__ */ defineCopy(
  'i18n:onboarding',
  EN,
  {
    es: () => import('./onboarding.messages.es'),
    de: () => import('./onboarding.messages.de'),
    fr: () => import('./onboarding.messages.fr'),
    it: () => import('./onboarding.messages.it'),
    hr: () => import('./onboarding.messages.hr'),
  },
  { budgets: BUDGETS },
)

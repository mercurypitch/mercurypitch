// ============================================================
// The karaoke studio's guide, the messages: what it does, step by step
// ============================================================
//
// TRANSLATOR NOTE. "Guide" in the studio's options opens a short guide of
// four steps, drawn one at a time: what Karaoke does, where a song
// comes from, how it is sung, and how one is found by singing it. Each step
// has a heading at the top and a few short lines, most of them a phrase in
// bold over a sentence. With Mercury Pitch Cloud the first two steps say how
// a singer adds a song instead: those lines are in
// karaoke-room.cloud.messages.ts.
//
//   Karaoke            the Karaoke room and its studio
//   the room           the Karaoke room, where a song plays and is sung
//   the studio         "Manage songs", where this guide is
//   the vocal          the recorded singer's voice; "vocals" is the same
//   the backing        the song without that voice
//   stems              a song taken apart into its voice and its
//                      instruments, one sound file for each
//   the stage mic      the button on the stage that takes the vocal away
//   the gear           the button that opens the studio's options
//   a match            a song that fits what was sung
//
// Karaoke, Mercury Sing and LRCLIB, a website that keeps lyrics, are names
// and stay as they are. A word of the guide that names a button, a heading
// or a screen is that button's own: say it as the app does there. "Songs" is
// the heading of the room's list of songs and "Examples" one in it (`viewSongs`
// in karaoke-studio.messages.ts, `examples` in karaoke-room.messages.ts),
// "View" a heading in the studio's options (`view`), and More, Settings,
// Karaoke and Mercury Sing, with arrows between them, the way through the
// app's screens. The app writes each placeholder, so it stays as it is.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── The way through ──
  // The arrows on either side of the heading and the dots under it, to a
  // screen reader. `{n}` is a step's number, from 1.
  previousStep: 'Previous step',
  nextStep: 'Next step',
  goToStep: 'Go to step {n}',
  // The button at the foot: on to the next step, and on the last one out of
  // the guide.
  next: 'Next',
  close: 'Close',

  // ── The first step ──
  // Its heading, in every build.
  whatItDoes: 'What Karaoke does',
  // Without Cloud. `{examples}` is `theExamples`, drawn in bold.
  playsExamples:
    'It plays {examples} as karaoke tracks: each one has its vocals and its backing as separate stems, so you can mute the original singer, keep the band, and have the app score your pitch against the real melody.',
  theExamples: 'the example songs',
  // Three short lines, each beside a small picture. The first is for a build
  // without Cloud, the other two for every build.
  exampleSongs: 'Example songs, part of the app',
  splitApart: 'Vocals and backing split apart',
  lyricsAndScore: 'Lyrics, pitch trail and a score',
  // At the foot, without Cloud: a sentence in bold, then the rest.
  nothingStreamed: 'Nothing is streamed or downloaded.',
  playOffline: 'The example songs play offline.',

  // ── The second step, without Cloud ──
  // Its heading, then the heading over its three numbered lines, which is
  // over the third step's too.
  examplesStep: 'The example songs',
  inTheRoom: 'In the Karaoke room',
  tapTitle: 'Tap the song’s title',
  tapTitleText: 'The Songs list opens. The examples are under Examples.',
  pickExample: 'Pick an example',
  pickExampleText: 'It is ready to sing, with its lyrics.',
  inTheStudio: 'Or choose one in the studio',
  inTheStudioText: 'It goes back to the Karaoke room to be sung.',

  // ── The third step: singing ──
  singIt: 'Sing it',
  muteVocal: 'Mute the vocal',
  muteVocalText:
    'Tap the stage mic on the right to mute the vocal and sing it yourself. Drag it to keep the vocal low as a guide while you learn it.',
  turnMicOn: 'Turn the mic on',
  turnMicOnText:
    'Your pitch is drawn against the extracted melody as you sing, and scored per note when the take ends.',
  addLyrics: 'Add lyrics',
  addLyricsText:
    'The room finds synced lyrics where they exist. For a song without them, it offers to search LRCLIB, or to add your own.',

  // ── The last step: finding a song by singing it ──
  // Its heading is Mercury Sing. Its first lines, without Cloud: `{name}` is
  // Mercury Sing and `{sing}` the "Sing" of the studio's options, both drawn
  // in bold (karaoke-song-card.messages.ts, karaoke-studio.messages.ts).
  // "Learns" a song: becomes able to find it.
  findsSong:
    '{name} finds a song when you sing or hum it. In the studio it’s called {sing}, under View in the gear. It learns each song with notes while Mercury Sing is open in the Karaoke room.',
  tapMic: 'Tap the microphone',
  tapMicText: 'Sing or hum a few seconds of the melody.',
  pickMatch: 'Pick the match',
  pickMatchText: 'Candidates are ranked by how closely the melody lines up.',
  backToRoom: 'Back to the room',
  backToRoomText: 'The Karaoke room plays the match, ready to sing.',
  // At the foot: a sentence in bold, then the rest.
  readySetting: 'Getting songs ready is a setting.',
  readySettingText:
    'More → Settings → Karaoke → Mercury Sing decides whether new songs are made ready to find.',
} as const

export type KaraokeGuideMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and a
 * Spanish sample's average character, in the slot's font, and one less where
 * a sample that long broke the slot.
 *
 *   whatItDoes, examplesStep, singIt
 *                 a step's heading between the two arrows, cut short with
 *                 "…": 238.5 px of Inter 600 at 13.12 px (6.58 px a
 *                 character)
 *   inTheRoom     the heading over a step's lines: 335 px of Inter 700 at
 *                 16 px (8.1)
 *   next          the button at the foot, less the arrow after it: 306 px of
 *                 Inter 600 at 14.08 px (7.07)
 *   close         the same without an arrow: 334 px
 *
 * The rest wraps. The three short lines of the first step stand in cards side
 * by side, 79 px of Inter 400 at 13.6 px (6.71) each: a word of more than 11
 * characters makes its card wider and the other two narrower. An arrow's name
 * to a screen reader has no slot on a phone.
 */
const BUDGETS = {
  next: 43,
  close: 47,
  whatItDoes: 36,
  examplesStep: 36,
  inTheRoom: 40,
  singIt: 36,
} as const

export const KARAOKE_GUIDE = /* @__PURE__ */ defineCopy(
  'i18n:karaoke-guide',
  EN,
  {
    es: () => import('./karaoke-guide.messages.es'),
    de: () => import('./karaoke-guide.messages.de'),
    fr: () => import('./karaoke-guide.messages.fr'),
    it: () => import('./karaoke-guide.messages.it'),
    hr: () => import('./karaoke-guide.messages.hr'),
  },
  { budgets: BUDGETS },
)

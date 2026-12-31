// ============================================================
// Break glass with your voice, the messages of the room
// ============================================================
//
// TRANSLATOR NOTE. A page of the website where a singer breaks a glass with
// their voice. They slide from low to high once, and the glass takes a note
// near the top of what they reached. Then they sing that note and hold it: the
// longer they hold it, the more the glass shakes, until it shatters. A try
// that comes close leaves a crack that stays.
//
//   the glass    a pane that stands on the page. The page calls it a mirror
//                too, because it draws the voice while the singer sings
//   it rings at  the note this glass answers to. A real glass does the same:
//                tap it, and that is the note you hear
//   the gold     the line across the pane that marks this note
//   line
//   a rep        one try, eight seconds of singing, as in a gym: a session has
//                as many as the singer wants
//   a take       the recording of one rep (glass-takes.messages.ts)
//   to land a    to reach it with the voice
//   note
//   a lock       a stretch of singing that stays on the note
//   resonance    how strongly the glass shakes with the voice, up to 100%
//   integrity    how whole the glass still is, from 100% down
//   flat, sharp  sung a little under, or a little over, the note: not the
//                written flat and sharp signs
//   cents        hundredths of a semitone, written ¢, and nothing to do with
//                money
//
// Merc is not here: nobody speaks these lines aloud. Voice Mirror and Karaoke
// Night, two other pages of the website, are names, and so is TypeGPU, the
// software that draws the glass. Hear Yourself is the place in the app that
// holds the takes a singer keeps. Note names (E4) are never translated.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── In a corner of every screen but the first ──
  // The small "i" that opens the text below, to a screen reader.
  privacyName: 'Privacy: how your audio is handled',
  // Quotes the button Keep of a take (glass-takes.messages.ts).
  privacy:
    'Private by design: your audio never leaves this device. Analysis runs in your browser. Unkept takes are gone when you leave; a take enters local Hear Yourself history only when you choose Keep. Your numbers stay on device.',

  // ── At the foot of the page ──
  poweredBy: 'Powered by TypeGPU',
  // On a link while its page loads.
  opening: select({
    mirror: 'Opening the Voice Mirror…',
    karaoke: 'Opening Karaoke Night…',
  }),

  // ── Finding the singer's note ──
  // The ceiling is the highest note a singer can hold.
  ceilingTitle: 'Find your ceiling',
  // The siren is an example that plays: a tone that slides up.
  ceilingHow:
    'Slide low to high, like the siren. The glass tunes itself to you.',
  // Under it, when the slide was too short or too quiet.
  glideAgain:
    'We could not hear enough of a glide. One more try, a little longer and louder.',
  // Under the drawing of a line that climbs. The stylesheet writes it in
  // capitals.
  lowToHigh: 'low → high',
  // A button, here and once the glass has its note.
  ready: "I'm ready",
  // The tip on the bar that moves with the voice.
  level: 'Microphone input level',
  // After a second slide that could not be used.
  unheardTitle: "We couldn't hear enough",
  unheardWays: 'A quieter room, or singing a little louder, usually fixes it.',
  startOver: 'Start over',

  // ── The glass has its note ──
  // Over the note's name in large letters: "this glass rings at" / "E4". The
  // stylesheet writes it in capitals.
  ringsAt: 'this glass rings at',
  // In its place for a singer whose slide was too narrow, so that the note is
  // an estimate. {ringsAt} is the line above, whole.
  mapped: 'We mapped what we heard: {ringsAt}',
  pour: 'Land it, hold it, pour into it. Every close call weakens the glass.',

  // ── A rep ──
  // Over the title. The stylesheet writes it in capitals.
  rep: 'Rep {n}',
  // The line under the title while the singer sings, and from the seventh rep
  // on in its place.
  reach: 'Reach {note} and hold it steady.',
  rest: 'Rest your voice a moment. Steadier beats louder.',
  // A button under every screen of a session.
  endSession: 'End session',

  // The title of the screen. `start` stands there while the seconds before the
  // rep count down; the rest answer the voice and change with it, never faster
  // than twice a second. {cents} has its sign: "69¢".
  coach: select({
    start: 'Sing to the glass',
    // Nothing is heard.
    breathe: 'Take a breath. The glass is listening.',
    // On the note, and then on it long enough that the glass is about to go.
    steady: 'There. Hold it steady.',
    locked: 'Locked. Keep pouring into it.',
    // Far under the note, and far over it.
    up: 'Slide up to the gold line.',
    down: 'Come down to the gold line.',
    // Close to it.
    flat: "You're {cents} flat. Ease up.",
    sharp: "You're {cents} sharp. Ease off.",
  }),

  // The four readouts under the glass: a name in small capitals (the
  // stylesheet's), and a figure under it.
  offset: 'Offset',
  resonance: 'Resonance',
  integrity: 'Integrity',
  repName: 'Rep',
  // In place of the figure under `offset` ("+60¢"): on the note, and further
  // off than a figure can say.
  onNote: 'locked',
  farOff: select({ low: 'low', high: 'high' }),

  // ── After a rep ──
  // While the singer hears it again. The sliders are those of the effects
  // (glass-effects.messages.ts).
  heardTitle: 'That was you',
  heardHow:
    'Getting used to your voice IS the exercise. Shape the room with the sliders.',
  // And before the next one: "it" is the note.
  gapTitle: 'You know where it lives now',
  gapHow: 'Replay your takes, tweak the room, go when ready.',
  singAgain: 'Sing again',
} as const

export type GlassRoomMessages = typeof EN

/**
 * The longest text each tight place holds, drawn at its full length in English
 * and in Spanish at 390 by 844, and at 320 px wide where it says so:
 *
 *   ready,           a button's words, Outfit 600 at 15 px, in 260 px
 *   startOver,
 *   singAgain
 *   coach            Outfit 700 at 16.4 px, one line of 318 px that ends in
 *                    "…" where it is longer: `breathe` fills it. A phone 320 px
 *                    wide shows 34 characters of it whole, at 14 px
 *   reach            Inter at 13 px, one line, cut the same way: 38 characters
 *                    in the 248 px of that phone. {note} is written with 6 and
 *                    drawn with 2 or 3
 *   rest, gapHow     the same line, in the 318 px at 390
 *   heardHow         the same line. The English is cut there already, and
 *                    whole on a wider screen: no longer than it is
 *   offset,          the names in the four chips, capitals of Inter at 9.5 px.
 *   resonance,       Two chips share a row of 248 px on the narrowest phone
 *   integrity,
 *   repName
 *   onNote, farOff   the figure's place in the first chip, six letters of a
 *                    typewriter face at 15 px. A longer word makes the chip
 *                    jump each time the voice comes to the note
 */
const BUDGETS = {
  ready: 33,
  startOver: 33,
  coach: 38,
  reach: 41,
  rest: 49,
  offset: 11,
  resonance: 11,
  integrity: 11,
  repName: 11,
  onNote: 6,
  farOff: 6,
  heardHow: 76,
  gapHow: 49,
  singAgain: 33,
} as const

export const GLASS_ROOM = /* @__PURE__ */ defineCopy(
  'i18n:glass-room',
  EN,
  {
    es: () => import('./glass-room.messages.es'),
    de: () => import('./glass-room.messages.de'),
    fr: () => import('./glass-room.messages.fr'),
    it: () => import('./glass-room.messages.it'),
    hr: () => import('./glass-room.messages.hr'),
  },
  { budgets: BUDGETS },
)

// ============================================================
// The key a song is sung in, the messages: the stepper and Find my key
// ============================================================
//
// TRANSLATOR NOTE. The whole song can be moved up or down until it suits the
// singer's voice, a semitone at a time. A row of buttons does it by hand,
// and "Find my key" by ear: it knows the singer's range, or asks which of
// six voices is nearest theirs, and moves the song's melody into it.
//
//   key          what a song is played in ("A major"): never a key on a
//                keyboard, and not one single note
//   fits         most of the melody lies inside the singer's range
//   range        from the lowest note a singer sings to the highest
//   the backing  the song without its singer
//   Find my key  the button's name: say it the same way in every line
//
// The app writes each placeholder, so it stays as it is. `{key}` and `{n}`
// are how far the song is from its own key, in semitones, always with a sign
// ("+2", "−3"), or "0" for the song's own key. `{note}` is the name of the
// key's own note ("B♭"), never translated.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The stepper ──
  // What the row is: its name to a screen reader, and its label where the
  // room's options draw one.
  key: 'Key',
  lower: 'Lower the key',
  raise: 'Raise the key',
  // Between the two, how far the song has moved; a tap puts it back. Its
  // tip, then its name while the song is in its own key and once it is not.
  toOriginal: 'Back to the original key',
  atOriginal: 'Key 0, the original key',
  fromOriginal: 'Key {key}, back to the original key',
  // The tip past four semitones either way.
  stretched: 'Beyond ±4 semitones the backing can sound processed',
  // The button at the end, and its tip.
  findMyKey: 'Find my key',
  findMyKeyTip: 'Fit the song to your voice',
  // The same button once the app knows a key that suits the singer: what it
  // offers, then its name to a screen reader, then its tip.
  tryKey: 'Try {key}',
  tryKeyName: 'Find my key: try {key}',
  fits: plural({
    one: '{n} semitone fits your voice',
    other: '{n} semitones fit your voice',
  }),
  // The same, where the song suits a voice that sings every note an octave
  // away from the one written.
  fitsLower: plural({
    one: '{n} semitone fits your voice, sung an octave lower than written',
    other: '{n} semitones fit your voice, sung an octave lower than written',
  }),
  fitsHigher: plural({
    one: '{n} semitone fits your voice, sung an octave higher than written',
    other: '{n} semitones fit your voice, sung an octave higher than written',
  }),
  // The key the song is played in now, beside the stepper.
  keyName: select({ major: '{note} major', minor: '{note} minor' }),
  // Why the buttons do nothing.
  unavailable: 'Changing the key is not available right now',

  // ── Which is your voice? ──
  // The question Find my key asks a singer it knows no range for, over a
  // list of six voices, from soprano to bass, each with its range.
  voiceTitle: 'Which is your voice?',
  voiceHint:
    'Find my key moves the song into your range. Pick the voice closest to yours.',
  // The line under the question instead, once a voice is picked and the song
  // suits it as it is played: in its own key, or in the one it was moved to.
  voiceFitsOwn:
    "The song's own key already fits your voice. Pick another voice to try a different key.",
  voiceFits:
    'Key {key} already fits your voice. Pick another voice to try a different key.',
  // Its two buttons.
  backToOriginal: 'Back to original key',
  cancel: 'Cancel',

  // ── What Find my key says ──
  // It has to work the melody out first, which takes some seconds.
  finding: 'Finding the melody first. This takes a moment.',
  // It cannot, on this device. The two signs are the stepper's buttons.
  noMelodyHere:
    "Find my key needs the song's melody, and it cannot be found on this device. Set the key with − and + instead.",
  stillLoading:
    'The song is still loading. Press Find my key again once it plays.',
  // It listened, and heard nobody sing.
  noMelody: 'No melody was found in the vocal, so the song keeps its key.',
  // It moved the song.
  moved: 'Key {key} fits your voice.',
  // The song suits the singer as it is played: in its own key, or in the
  // one it was moved to before.
  alreadyOwn: "The song's own key already fits your voice.",
  already: 'Key {key} already fits your voice.',
  // The singer moved the song by hand while it was still working: it leaves
  // their choice alone, and says the key it would have picked.
  keptOwn:
    "The song's own key fits your voice. You moved the key meanwhile, so it stays where you put it.",
  kept: 'Key {key} fits your voice. You moved the key meanwhile, so it stays where you put it.',
} as const

export type KeyShiftMessages = typeof EN

/**
 * The English as written, for the web's key chip (KeyChip.tsx): it reads
 * `stretched` through `KEY_SHIFT_STRETCH_NOTE`, and the website's words move
 * with the website's own phase.
 */
export const KEY_SHIFT_ENGLISH: KeyShiftMessages = EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and a
 * Spanish sample's average character, in the slot's font.
 *
 *   findMyKey, tryKey
 *                 one button, beside the stepper in the room's options:
 *                 154.8 px of Inter 400 at 15.2 px (7.5 px a character), 20
 *                 characters. A longer one goes under the stepper. Italian's
 *                 21 for `findMyKey` are 143.1 px. `{key}` draws 2 characters
 *                 ("−3") and counts 5 as written, so `tryKey` gets 3 back
 *   keyName       a line of its own over the stepper, which never wraps:
 *                 350 px in the same font, 46 characters. `{note}` draws 2
 *                 ("B♭") and counts 6, so 4 come back
 *   voiceTitle    the question on one line: 301 px of Inter 700 at 16 px
 *                 (8.1)
 *   backToOriginal, cancel
 *                 the picker's two buttons side by side: 225 px of Inter 400
 *                 at 13.6 px (6.71) for the two, 33 characters. In a longer
 *                 pair the second goes under the first
 *
 * The voices' names have their own budget (src/lib/voice-names.messages.ts).
 * What Find my key says wraps.
 */
const BUDGETS = {
  findMyKey: 21,
  tryKey: 23,
  keyName: 50,
  voiceTitle: 37,
  backToOriginal: 23,
  cancel: 10,
} as const

export const KEY_SHIFT = /* @__PURE__ */ defineCopy(
  'i18n:key-shift',
  EN,
  {
    es: () => import('./key-shift.messages.es'),
    de: () => import('./key-shift.messages.de'),
    fr: () => import('./key-shift.messages.fr'),
    it: () => import('./key-shift.messages.it'),
    hr: () => import('./key-shift.messages.hr'),
  },
  { budgets: BUDGETS },
)

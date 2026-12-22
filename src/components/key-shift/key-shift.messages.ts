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
  // offers, then its name to a screen reader, then its tip. The English says
  // "semitones" at one as well; your language need not.
  tryKey: 'Try {key}',
  tryKeyName: 'Find my key: try {key}',
  fits: plural({ other: '{n} semitones fits your voice' }),
  // The same, where the song suits a voice that sings every note an octave
  // away from the one written.
  fitsLower: plural({
    other: '{n} semitones fits your voice, sung an octave lower than written',
  }),
  fitsHigher: plural({
    other: '{n} semitones fits your voice, sung an octave higher than written',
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

export const KEY_SHIFT = /* @__PURE__ */ defineCopy('i18n:key-shift', EN, {})

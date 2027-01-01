// ============================================================
// Settings, Practice: how the notes sound that the app plays, the messages
// ============================================================
//
// TRANSLATOR NOTE. Three groups under Settings, Practice: how a note of the
// melody begins and ends, how fast the melody is played, and how much echo it
// has. Each setting is a name, a slider or a list beside it with its value,
// and a small line under both.
//
// The envelope is how loud one note is from its start to its end, in four
// steps, and ADSR is their initials in English: the rise (Attack), the first
// fall (Decay), the level while the note is held (Sustain), and the fading
// once it ends (Release). Keep ADSR, and write the four as musicians do in
// your language; many keep the English words.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── The envelope ──
  envelope: 'Tone Envelope (ADSR)',
  envelopeText:
    'Adjust the Attack, Decay, Sustain, Release envelope for note playback.',
  attack: 'Attack',
  attackText: 'Time to reach full volume',
  decay: 'Decay',
  decayText: 'Time to fall to sustain level',
  sustain: 'Sustain',
  sustainText: 'Volume during note held',
  release: 'Release',
  releaseText: 'Time to fade after note ends',
  // Their values: {n} is a whole number, of milliseconds or of hundredths of
  // the full volume. The second is the wet mix's value as well, below.
  ms: '{n} ms',
  percent: '{n} %',

  // ── How fast ──
  playbackSpeed: 'Playback Speed',
  playbackSpeedText: 'Adjust the playback speed of the practice melody.',
  speed: 'Speed',
  // The value: {speed} times as fast as written, "0.75 x".
  times: '{speed} x',
  // The slider's two ends.
  speedText: '0.25 x = slowest, 2.0 x = fastest',

  // ── How much echo ──
  reverb: 'Reverb',
  reverbText: 'Add reverb (echo) to the practice playback for a richer sound.',
  // The setting, and its four choices: none, or the kind of place the melody
  // seems to sound in, from the smallest. A hall is a concert hall.
  reverbType: 'Type',
  reverbKind: select({
    off: 'Off',
    room: 'Room',
    hall: 'Hall',
    cathedral: 'Cathedral',
  }),
  // "Wet" is the sound with the echo and "dry" the sound without it.
  wetMix: 'Wet Mix',
  wetMixText: 'How much reverb vs dry signal',
} as const

export type SettingsSoundMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build at
 * 390 px. What is not listed wraps, or takes the next line of its row.
 *
 *   attack to release, speed, wetMix
 *                 at the left of a slider, 163 px, Inter 400 at 13.6 px (7.1
 *                 px a letter); past that the value goes under its slider
 *   ms, percent, times
 *                 at the right of a slider, 45 px, the same letters: six as
 *                 they are drawn, so the unit is no longer than the English
 *   reverbKind    one line in a list, 254 px at every width, Inter 500 at
 *                 13.6 px (6.9); a longer one is cut
 */
const BUDGETS = {
  attack: 23,
  decay: 23,
  sustain: 23,
  release: 23,
  ms: 6,
  percent: 5,
  speed: 23,
  times: 9,
  reverbKind: 37,
  wetMix: 23,
} as const

export const SETTINGS_SOUND = /* @__PURE__ */ defineCopy(
  'i18n:settings-sound',
  EN,
  {},
  { budgets: BUDGETS },
)

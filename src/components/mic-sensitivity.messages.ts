// ============================================================
// How closely the microphone listens, the messages
// ============================================================
//
// TRANSLATOR NOTE. A singer tells the website two things about the microphone:
// how strictly to score them, and how noisy their room is. Both stand in the
// panel at the side of a page, which is narrow, and the second in Settings
// too.
//
// The room is a slider with three names under it, Quiet, Home and Noisy
// (src/lib/sensitivity-names.messages.ts). The further it stands to the
// right, the louder a sound has to be for the website to take it for singing:
// what is softer does not pass the "gate".

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── How strictly to score ──
  // Over three buttons: Learning, Singer and Professional
  // (src/stores/exercise-level.messages.ts). The second says what the three
  // are together, to a screen reader.
  strictness: 'Strictness',
  strictnessName: 'Scoring strictness',

  // ── The room ──
  // Over the slider, with the name of the room it stands at on the same line:
  // "Between Home and Noisy". The second is the slider's name to a screen
  // reader, and the phone app's Microphone screen says it in five languages
  // (`roomNoise` in microphone.messages.ts): the same here.
  room: 'Room',
  roomName: 'Room noise',
  // Under it. "Of you" is of the singer's voice. {gate} is a number from 1 to
  // 10: "1", "2.2".
  gate: 'Further right ignores more of the room, and more of you with it. The gate sits at {gate} of 10.',

  // ── What gets through ──
  // While the microphone is on: how much of the last ten seconds was loud
  // enough. {share} is a percentage in bold, "75%". The second stands there
  // before anything was heard.
  share: '{share} of the last 10s cleared the gate',
  nothingYet: 'Sing to see how much gets through',

  // ── The button that measures the room ──
  // It listens for a second and sets the slider by itself. `calibrating` is on
  // it meanwhile, and `calibrateTip` is its tip. The app's screen has a longer
  // text for the same thing (`autoCalibrate`).
  calibrate: 'Auto-calibrate',
  calibrating: 'Calibrating…',
  calibrateTip: 'Sample the room for ~1s and pick a sensitivity',
} as const

export type MicSensitivityMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the panel as a phone has
 * it, a drawer of 241 px:
 *
 *   room       shares its line with the name of the room the slider stands at,
 *              136 px at its longest in six languages ("Entre Silencieux et
 *              Chez toi"), and has 97 px of Inter 400 at 11.2 px (5.5 px a
 *              letter)
 *   the button   203 px on one line, of Inter 400 at 12 px (6)
 */
const BUDGETS = {
  room: 17,
  calibrate: 34,
  calibrating: 34,
} as const

export const MIC_SENSITIVITY = /* @__PURE__ */ defineCopy(
  'i18n:mic-sensitivity',
  EN,
  {},
  { budgets: BUDGETS },
)

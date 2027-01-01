// ============================================================
// The kinds of input, the messages
// ============================================================
//
// TRANSLATOR NOTE. An input is whatever sends sound to the computer. Where the
// website lists them, in the microphone's check, in the welcome and in Studio,
// a small label behind an input's name says what kind of thing it is:
// "Scarlett 4i4 USB" is a `usb`, "AirPods" a `bluetooth`. A label stands alone,
// beside others like it, and is a word or two.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  kind: select({
    // The microphone in the computer itself.
    'built-in': 'Built-in',
    usb: 'USB',
    bluetooth: 'Bluetooth',
    // Headphones with a microphone, on a wire.
    headset: 'Headset',
    camera: 'Webcam',
    // The one in a monitor or a television.
    display: 'Display',
    // One that a program makes: a meeting's, a streamer's.
    virtual: 'Virtual',
    // What the computer itself plays, sent back as an input.
    loopback: 'Loopback',
  }),
} as const

export type InputKindsMessages = typeof EN

/**
 * The label stands behind the input's name, in Inter 700 at 10.24 px in the
 * microphone's check, 600 at 11.52 px in the welcome and 500 at 11 px in
 * Studio, often beside another ("System default"). With twelve letters, 76 px
 * in the check, the two share a line there at 390 px wide. A longer one moves
 * to the next line.
 */
const BUDGETS = {
  kind: 12,
} as const

export const INPUT_KINDS = /* @__PURE__ */ defineCopy(
  'i18n:input-kinds',
  EN,
  {},
  { budgets: BUDGETS },
)

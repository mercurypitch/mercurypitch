// ============================================================
// The device link dialog, the messages: "this device is asking. Yes?"
// ============================================================
//
// TRANSLATOR NOTE. Another device (most often a TV) is signing in to the
// singer's account: it shows a QR code, the singer scans it with the phone
// already signed in, and this dialog opens on that phone. Nothing happens
// until the singer approves. "Mercury Pitch" is the app's name and stays as
// it is.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The dialog's title.
  title: 'Sign in on another device?',
  // The name of the title's × button, for a screen reader.
  closeName: 'Close',
  // While the request is looked up.
  checking: 'Checking that request…',
  // The request, in one paragraph. {device} is the name the other device
  // gave ("Living room TV"), or `aDevice`, drawn in bold: keep it where the
  // sentence needs it.
  asking:
    '{device} is asking to sign in to your account. It will have access to your library, your progress and your credits.',
  // Fills {device} above where the other device gave no name: the start
  // of the sentence in English.
  aDevice: 'A device',
  warn: 'Only approve this if it is your device and you started this yourself, on a screen you can see right now.',
  cancel: 'Cancel',
  approve: 'Approve',
  approving: 'Approving…',
  approved:
    'Approved. The other device is signing in now. You can put this away.',
  done: 'Done',
  // This phone is not signed in.
  signInFirst: 'Sign in on this device first, then approve the request.',
  signIn: 'Sign in',
  used: 'That code has already been used. Ask the other device for a new one.',
  expired: 'That code has expired. Ask the other device for a new one.',
  close: 'Close',
  offline:
    'Could not reach Mercury Pitch. Check your connection and try again.',
} as const

export type DeviceLinkMessages = typeof EN

/**
 * The longest text each button holds at 390 px, measured in a
 * store-contents build: its room over the wider of an English and a
 * Spanish sample's average advance in its font, Inter 700 at 13.5 px (6.84
 * px a character).
 *
 *   two buttons   Cancel beside Approve or Sign in: half the actions row,
 *                 312 px less a 10 px gap, less each button's padding and
 *                 border, 117 px
 *   one button    Done, and Close under a request that cannot go on: the
 *                 row less the same, 278 px
 */
const BUDGETS = {
  cancel: 17,
  approve: 17,
  approving: 17,
  signIn: 17,
  done: 40,
  close: 40,
} as const

export const DEVICE_LINK = /* @__PURE__ */ defineCopy(
  'i18n:device-link',
  EN,
  {
    es: () => import('./device-link.messages.es'),
    de: () => import('./device-link.messages.de'),
    fr: () => import('./device-link.messages.fr'),
    it: () => import('./device-link.messages.it'),
    hr: () => import('./device-link.messages.hr'),
  },
  { budgets: BUDGETS },
)

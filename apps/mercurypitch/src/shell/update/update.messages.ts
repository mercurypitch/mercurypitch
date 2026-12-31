// ============================================================
// The update screen, the messages: "Update Mercury Pitch"
// ============================================================
//
// TRANSLATOR NOTE. The one screen a build too old for Mercury Pitch's servers
// shows, over everything, until the app is updated from its store. Nothing
// closes it: the button opens this app's page in the store, and on an iPhone
// whose build has no link to give, the last line says where to go instead.
//
//   {version}     the app's version as its store shows it, "1.0.0": never
//                 translated, never written another way
//   takes         what the singer sang and kept, the glossary's `toma`
//   App Store, Google Play
//                 the stores' own names, in every language
//
// The sentence names the device in hand, a case each for a phone, an iPad
// and a tablet (CONVENTIONS.md section 9). It says where the takes and songs
// stay, never what does not happen to them.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // The screen's title, over the sentence.
  title: 'Update Mercury Pitch',
  // Under the title. What has happened, then what is safe.
  text: select({
    phone:
      "Version {version} no longer works with Mercury Pitch's servers. Your takes and songs stay on this phone.",
    iPad: "Version {version} no longer works with Mercury Pitch's servers. Your takes and songs stay on this iPad.",
    tablet:
      "Version {version} no longer works with Mercury Pitch's servers. Your takes and songs stay on this tablet.",
  }),
  // The one button, which opens this app's page in its store.
  open: select({
    appStore: 'Open the App Store',
    googlePlay: 'Open Google Play',
  }),
  // In place of the button, on an iPhone whose build has no link to the
  // app's page yet: an instruction, read and followed by hand.
  updateInStore: 'Open the App Store and update Mercury Pitch there.',
} as const

export type UpdateMessages = typeof EN

/**
 * The button holds its words on one line on the narrowest phone: the alert
 * is 272 px wide on a 320 px screen (its 24 px margins), less the button's
 * 16 px padding each side, so 240 px of Inter 600 at 17 px (8.54 px a
 * character, the wider of an English and a Spanish sample). On a wider
 * phone, and at a larger text size, it wraps rather than being cut off.
 */
const BUDGETS = { open: 28 } as const

export const UPDATE = /* @__PURE__ */ defineCopy(
  'i18n:update-screen',
  EN,
  {
    es: () => import('./update.messages.es'),
    de: () => import('./update.messages.de'),
    fr: () => import('./update.messages.fr'),
    it: () => import('./update.messages.it'),
    hr: () => import('./update.messages.hr'),
  },
  { budgets: BUDGETS },
)

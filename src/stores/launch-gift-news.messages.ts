// ============================================================
// The launch gift, the messages: that it came, waits or is gone
// ============================================================
//
// TRANSLATOR NOTE. Notices that slip in at the edge of the page. What the
// gift is stands in src/lib/launch-gift.messages.ts. Whoever reads these has
// an account now, and Settings counts credits: 1 credit pays for 1 song
// that is separated into the voice and the band.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // The gift has come. `tryOne` stands behind it, or `emailConfirmed` before.
  added: plural({ one: '{n} credit added.', other: '{n} credits added.' }),
  // One credit, on a song of theirs.
  tryOne: 'Try one in Karaoke Night.',
  // The link in the mail was opened.
  emailConfirmed: 'Email confirmed.',
  // The gift was on offer as they signed up, and others had taken all of it
  // before they confirmed their email.
  runOut: 'The launch gift has run out. Your account is ready.',
  // Right after a sign-up. The offer stands behind it where there is one
  // (launch-gift.messages.ts `offer`).
  confirm: plural({
    one: 'Confirm your email to get {n} free song separation.',
    other: 'Confirm your email to get up to {n} free song separations.',
  }),
  // The button that claims the gift did not work, and nobody said why.
  notClaimed: 'Could not claim the credits.',
} as const

export type LaunchGiftNewsMessages = typeof EN

export const LAUNCH_GIFT_NEWS = /* @__PURE__ */ defineCopy(
  'i18n:launch-gift-news',
  EN,
  {
    es: () => import('./launch-gift-news.messages.es'),
    de: () => import('./launch-gift-news.messages.de'),
    fr: () => import('./launch-gift-news.messages.fr'),
    it: () => import('./launch-gift-news.messages.it'),
    hr: () => import('./launch-gift-news.messages.hr'),
  },
)

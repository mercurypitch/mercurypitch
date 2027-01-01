// ============================================================
// The launch gift, the messages: what a new account gets at the moment
// ============================================================
//
// TRANSLATOR NOTE. While an offer runs, a new account gets a few songs free.
// A song is sent to us and comes back as two tracks, the voice and the band,
// so that a singer can take the voice's place in Karaoke Night, which scores
// every note sung. A long song uses up more than one, so any number above one
// is "up to". Whoever reads these has no account yet: they know songs, and
// have not met credits. The gift's name stands over them
// (mirror-account.messages.ts `gift`), and the header says with a verb what
// it does (header-account.messages.ts `claim`).
//
// The offer under it is a promise with a number and a day in it: whoever uses
// the whole gift by the end of that day gets credits on top of the next pack
// they buy. It says what the English says, nothing more and nothing less. One
// credit pays for one song, a long one for more.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // The gift by what it buys, on a line of its own.
  title: plural({
    one: '{n} free song separation',
    other: 'Up to {n} free song separations',
  }),
  // Under it: why that is worth having. A visitor's plan says the same on its
  // card for Karaoke Night, under the title "Sing along, scored" (`singAlong`
  // in src/features/plan/plan-cards.messages.ts).
  body: 'Sing your favorite songs at Karaoke Night and see how you score.',
  // Under the button that makes the account.
  arrives: 'Your gift arrives when your email is confirmed.',
  // {goal} is the whole gift, the number of `title` again, and {day} a day
  // without its year: "14 January". {n} is the number of extra credits.
  offer: plural({
    other:
      'Use all {goal} by {day} and your next credit pack comes with {n} extra credits.',
  }),
} as const

export type LaunchGiftMessages = typeof EN

export const LAUNCH_GIFT = /* @__PURE__ */ defineCopy('i18n:launch-gift', EN, {
  es: () => import('./launch-gift.messages.es'),
  de: () => import('./launch-gift.messages.de'),
  fr: () => import('./launch-gift.messages.fr'),
  it: () => import('./launch-gift.messages.it'),
  hr: () => import('./launch-gift.messages.hr'),
})

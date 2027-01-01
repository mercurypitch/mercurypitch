// ============================================================
// A song our servers separate, because this device can't, the messages
// ============================================================
//
// TRANSLATOR NOTE. To sing a song of one's own, it is first separated into the
// voice and the music. An iPhone's or iPad's browser can't do that, so this
// stands where the song a visitor picked would be: one sentence why, then the
// ways on. Our servers do it for credits, a computer does it for free, and the
// example songs are ready now.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // Why this device doesn't do it.
  why: select({
    phone:
      'Separating a song needs more memory than an iPhone gives a web page.',
    iPad: 'Separating a song needs more memory than an iPad gives a web page.',
    tablet:
      'Separating a song needs more memory than an iPad gives a web page.',
  }),
  // The same in Settings and on the price list, where nobody has picked a song.
  whyServers: select({
    phone:
      'Separating a song needs more memory than an iPhone gives a web page, so our servers do it.',
    iPad: 'Separating a song needs more memory than an iPad gives a web page, so our servers do it.',
    tablet:
      'Separating a song needs more memory than an iPad gives a web page, so our servers do it.',
  }),

  // The first way: our servers. Its price, then its button.
  ours: plural({
    one: 'Our servers separate it for {n} credit.',
    other: 'Our servers separate it for {n} credits.',
  }),
  // The same while the price can't be read.
  oursNoPrice: 'Our servers can separate it.',
  // A link to the list of prices.
  costs: 'What a song costs',
  signIn: 'Sign in',
  getCredits: 'Get credits',
  separate: 'Separate it',

  // The second way: the same page on a computer. The button hands this page's
  // address to another device, or copies it.
  computer: 'On a computer, this page does it for free.',
  sendAddress: 'Send the address',
  addressCopied: 'Address copied',

  // The third way.
  example: 'Sing an example song',

  // After signing in with Google, which leaves the page and loses the file.
  pickAgain: "You're signed in. Pick your song again.",

  // The small cross beside the name of the picked song.
  remove: 'Remove {name}',
} as const

export type SongNeedsServerMessages = typeof EN

export const SONG_NEEDS_SERVER = /* @__PURE__ */ defineCopy(
  'i18n:song-needs-server',
  EN,
)

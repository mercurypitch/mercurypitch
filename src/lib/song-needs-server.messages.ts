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
      'Taking the voice out of a song needs more memory than an iPhone gives a web page.',
    iPad: 'Taking the voice out of a song needs more memory than an iPad gives a web page.',
    tablet:
      'Taking the voice out of a song needs more memory than an iPad gives a web page.',
  }),
  // The same in Settings and on the price list, where nobody has picked a song.
  whyServers: select({
    phone:
      'Taking the voice out of a song needs more memory than an iPhone gives a web page, so our servers do it.',
    iPad: 'Taking the voice out of a song needs more memory than an iPad gives a web page, so our servers do it.',
    tablet:
      'Taking the voice out of a song needs more memory than an iPad gives a web page, so our servers do it.',
  }),

  // The first way: our servers. Its price, then its button.
  ours: plural({
    one: 'Our servers do it for {n} credit.',
    other: 'Our servers do it for {n} credits.',
  }),
  // The same where the length of the song can't be read: a long one costs more.
  oursFrom: plural({
    one: 'Our servers do it from {n} credit.',
    other: 'Our servers do it from {n} credits.',
  }),
  // The same while the price can't be read.
  oursNoPrice: 'Our servers can do it.',
  // A link to the list of prices.
  costs: 'What a song costs',
  signIn: 'Sign in',
  getCredits: 'Get credits',
  separate: 'Separate it',

  // The second way: the same page on a computer. The button sends the link to
  // this page to another device, or copies it.
  computer: 'On a computer, this page does it for free.',
  sendLink: 'Send the link',
  linkCopied: 'Link copied',

  // The third way: a song that is ready now, and its button.
  orSing: 'Or sing right away.',
  example: 'Sing an example song',

  // After signing in with Google, which leaves the page and loses the file.
  pickAgain: "You're signed in. Pick your song again.",
  // The same for an account without credits, over a button to get some.
  creditsFirst: "You're signed in. Get credits, then pick your song again.",

  // In the Studio's list of picked songs, beside each song, while the message
  // stands there.
  notYet: 'Not separated yet',

  // The small cross beside the name of the picked song.
  remove: 'Remove {name}',
} as const

export type SongNeedsServerMessages = typeof EN

export const SONG_NEEDS_SERVER = /* @__PURE__ */ defineCopy(
  'i18n:song-needs-server',
  EN,
)

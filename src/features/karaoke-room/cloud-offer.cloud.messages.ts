// ============================================================
// The Cloud offer, the messages: what a singer reads before paying
// ============================================================
//
// TRANSLATOR NOTE. Mercury Pitch Cloud is the app's one subscription, paid
// every month through the App Store or Google Play. This is the sheet that
// offers it, with the store's own price, and the small sheet that follows
// once it is bought. A singer decides here whether to pay, and the stores'
// reviewers check these words against what the app does. So a line marked
// MONEY promises what its note says, no more and no less, and the owner
// reads its translation before it ships. Nothing here pushes: no
// exclamation, no "only", no "now", no hurry.
//
//   Mercury Pitch Cloud  the subscription's name, kept in every language,
//               as are Merc, the small companion who sings with you, and
//               Google Play. The App Store and the iPhone's Files app are
//               named as Apple names them in the language
//   a song      a recording the singer brings, which our servers split into
//               its voice and its music, to sing over. Songs are counted as
//               songs, never as credits
//   room        one of Merc's nine exercises, each a place of its own
//   confirm     the store says the purchase went through, or a singer opens
//               the link that proves an email address is theirs
//
// Some of it stands on other screens too, as messages of their own, and
// should read alike in a language: First note has the title and the first
// two steps (first-note-songs.cloud.messages.ts), and the Warm-up says that
// its free run is used (warm-up.cloud.messages.ts).
//
// Read only where KARAOKE_IMPORT is on: the native shell draws the sheet
// behind it (CloudOffer.tsx), and Settings' subscription group is behind it
// too (CloudGroup.tsx). A build without Cloud carries none of these words,
// in any language.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The top of the sheet ──
  // The button at the top right, there from the first moment. It closes the
  // sheet, and no offer opens by itself for a week.
  notNow: 'Not now',
  // The title, in large type on one line, and the sheet's name to a screen
  // reader. What the singer gets: songs of their own to sing over. Settings
  // says it under "See the plan" too.
  title: 'Sing your own songs',
  // The title when one of Merc's rooms opened the sheet, its free runs used.
  roomTitle: 'Keep training with Merc',
  // Under that title, one paragraph of two sentences. First what was free
  // and is used: `{room}` is the room's name, "Leap", as given. `one` where
  // the room gave a single free run, `more` where it gave several. A run is
  // the exercise sung once from start to end.
  roomRuns: select({
    one: "You've had your free run of {room}.",
    more: "You've had your free runs of {room}.",
  }),
  // The same of the Warm-up, whose one free run is a whole warm-up.
  roomWarmUp: "You've had your free warm-up.",
  // MONEY. The second sentence: what the subscription opens. Every one of
  // Merc's rooms, with no limit to the runs, and songs of the singer's own,
  // whose number a month stands lower down.
  roomOpens:
    'Every Merc room, as often as you like, and your own songs to sing.',

  // ── The three steps, numbered on screen ──
  // Each is a short command, with a smaller line under it.
  // 1. Where the song comes from: the Files app on an iPhone or an iPad.
  pickFromFiles: 'Pick a song from Files',
  // The same on Android, which has no app of that name. An Android device is
  // a phone or a tablet; `iPad` is there for completeness.
  pickFromDevice: select({
    phone: 'Pick a song from your phone',
    iPad: 'Pick a song from your iPad',
    tablet: 'Pick a song from your tablet',
  }),
  // What the file may be. The first four are the names of formats.
  pickDetail: 'MP3, M4A, WAV or FLAC, up to 12 minutes',
  // 2. The voice is the recording's own singer. The song goes to Mercury
  // Pitch's servers for this, which is why the sentence names them.
  split: 'Our servers take the voice out',
  // "It" is that voice: played softly under the music to sing along with, or
  // silent.
  splitDetail: 'Keep it as a quiet guide, or switch it off',
  // 3. On the device in hand.
  sing: select({
    phone: 'Sing it on this phone',
    iPad: 'Sing it on this iPad',
    tablet: 'Sing it on this tablet',
  }),
  // The song is kept on the device, and plays without a connection.
  singDetail: 'Saved here. Plays offline.',

  // ── The plan, and its price ──
  // MONEY. What the app gives without the subscription. Google Play asks an
  // offer to make that clear. It names only what is never counted or held
  // back: the Sing room, the Ear Lab's drills and the Karaoke room's example
  // songs. Merc's rooms and the free song an account brings are counted, and
  // the song can be switched off, so it must not promise them, nor a number,
  // nor how long. One sentence, two lines at most.
  staysFree:
    'The Sing room, the Ear Lab drills and the example songs are free without a subscription.',
  // MONEY. Under "20 songs a month" (`perMonth` in
  // karaoke-songs.cloud.messages.ts): songs not used stay for the months
  // after, until there are `{n}` of them, 50 today. \u00a0 is a space that
  // never breaks: it keeps the number on the line of the word before it.
  carryOver: plural({
    other: 'Unused songs carry over, up to\u00a0{n}',
  }),
  // MONEY. On the right of the plan, on a line of its own under the price as
  // the store writes it: "€4.99" over "a month". Every month costs that.
  perMonth: 'a month',
  // In the price's place while the store is asked. Only a screen reader
  // hears it: the screen shows a shimmer.
  askingPrice: 'Asking the store for the price',
  // The button there instead, when the store could not say.
  retry: 'Retry',

  // ── The line over the Subscribe button ──
  // One at a time, up to three lines. While a purchase waits on the store,
  // which is named where the device says which one it is.
  waiting: select({
    store: 'Waiting for the store to confirm…',
    appStore: 'Waiting for the App Store to confirm…',
    googlePlay: 'Waiting for Google Play to confirm…',
  }),
  // The same after eight seconds.
  stillWaiting: select({
    store:
      'Still waiting for the store. A slow connection makes this take longer; your songs arrive as soon as it confirms.',
    appStore:
      'Still waiting for the App Store. A slow connection makes this take longer; your songs arrive as soon as it confirms.',
    googlePlay:
      'Still waiting for Google Play. A slow connection makes this take longer; your songs arrive as soon as it confirms.',
  }),
  // The store has no subscription to sell, or there is no store.
  notAvailable: 'Subscriptions are not available yet.',
  // The store did not answer when it was asked for the price.
  priceFailed:
    'The price could not be loaded. Check the connection and try again.',
  // The device has no connection.
  offline: "You're offline. Connect to the internet, then try again.",
  // The store sold nothing new: its account already pays for the
  // subscription, which belongs to another Mercury Pitch account. The second
  // sentence names the button at the sheet's foot (`restorePurchase`): write
  // it as that button says it.
  heldElsewhere:
    "You're already subscribed, on another account. Tap Restore purchase to move it here.",
  // The same, to a phone with nobody signed in: the other account is most
  // likely the singer's own, as after a new install.
  heldElsewhereSignIn:
    "You're already subscribed, on another account. Sign in to it to use your songs, or tap Restore purchase to move the subscription here.",
  // Someone else has to approve the purchase first, as a parent does.
  pending:
    'The purchase is waiting for approval. The songs arrive once it is approved.',
  // The store answered with an error.
  purchaseFailed:
    'The store could not complete the purchase. Try again in a moment.',
  // Our own server did not answer, so the store was not asked at all.
  noServer:
    'Our servers could not be reached, so nothing was bought. Try again in a moment.',

  // ── The buttons, and the small print ──
  // The one large button: it opens the store's own payment sheet.
  subscribe: 'Subscribe',
  // On it while the store works, beside a spinner.
  subscribing: 'Subscribing…',
  // MONEY. A text button under it, for a singer without an account: an
  // account brings one song a month free, without the subscription, and only
  // once its email address is confirmed. Both conditions have to stay in the
  // sentence. The number is always 1. Two lines at most.
  freeAccount: 'Sign up and confirm your email for 1 free song a month',
  // MONEY. The renewal terms both stores ask for beside a price. It renews by
  // itself every month until it is canceled, and it can be canceled at any
  // time. "Settings" are the app's and an iPhone's own: both lead to the
  // store's page for it, so use the word they share.
  terms: 'Renews every month until you cancel. Cancel any time in Settings.',
  // The stores' own name for the button that brings a subscription already
  // paid for to this device: use the words the App Store uses in the
  // language. A row in Settings too.
  restorePurchase: 'Restore purchase',
  // On the sheet's button while it does.
  restoring: 'Restoring…',
  // Two links to web pages, after it with a dot between: the terms of use,
  // and the privacy policy.
  termsLink: 'Terms',
  privacyLink: 'Privacy',

  // ── Once it is bought ──
  // The title of the small sheet that follows, and its name to a screen
  // reader. The singer may be of any gender: in a language that would have
  // to choose, say that they have the subscription.
  subscribed: "You're subscribed",
  // The cross beside it, for a screen reader.
  close: 'Close',
  // MONEY. Its one paragraph. The songs are here: `{n}` a month, 20 today.
  songsHere: plural({ other: '{n} songs a month are yours.' }),
  // MONEY. Or the month has none left, with when more come after it
  // (`usedUpUntil` and its like, karaoke-songs.cloud.messages.ts).
  noneLeft: 'No songs are left this month.',
  // Or the store has said yes and our server has not heard yet: seconds.
  songsComing: 'Your songs are on their way. They arrive in a moment.',
  // Or it has still not heard after half a minute.
  songsLate: 'Your songs arrive within a few minutes.',
  // MONEY. After any of the three, in the same paragraph, on a device without
  // an account. What an account takes to the next device is the subscription
  // and the songs still left to use, not the songs already made: their sound
  // stays on the device that made them, so never say that "your songs" come
  // along.
  keepWithAccount: select({
    phone:
      'With an account you keep your subscription on a new phone, and the songs you have left.',
    iPad: 'With an account you keep your subscription on a new iPad, and the songs you have left.',
    tablet:
      'With an account you keep your subscription on a new tablet, and the songs you have left.',
  }),
  // The button for that, and the text button under it that leaves it. The
  // first is also the small link before `restorePurchase` at the offer's
  // foot, for a singer who has an account already: signing in, not up.
  signIn: 'Sign in',
  later: 'Later',
  // The only button where there is an account: it closes the sheet.
  done: 'Done',

  // ── In the offer's place, on an iPhone that already pays ──
  // The same small sheet under the same title, when the phone's Apple
  // account has the subscription but nobody signed in here does: after a new
  // install, above all. Under the title, with the button `signIn`.
  onPhoneSignIn: 'Sign in to use your songs.',
  // The text button under that: to sign in to, or make, an account other
  // than the one that has the subscription.
  anotherAccount: 'Use another account',
  // On the large button after the sign-in, for a few seconds at most, beside
  // a spinner: our server is asked whether this account has it.
  onPhoneChecking: 'Looking for your songs…',
  // MONEY. As far as our server knows, the account now signed in does not
  // have it: another one may, or a renewal is still on its way, so name no
  // other account as its place. "It" is the subscription. The link at the
  // foot is `restorePurchase`: write it as that link says it.
  onPhoneWithout:
    "This account doesn't have it yet. Restore purchase moves it here from any other account.",
  // Or our server did not answer. The button under it is `retry`.
  onPhoneUnheard: 'Our servers could not be reached. Try again in a moment.',
} as const

export type CloudOfferMessages = typeof EN

/**
 * The longest text each tight slot of the sheet holds at 390 px, measured in
 * a store-contents build: a slot's width over the wider of an English and a
 * Spanish sample's average character, in the slot's font. Each was drawn at
 * its full length there, and one that did not stand has a character or two
 * less.
 *
 *   notNow        129 px of Inter 600 at 15 px (7.53 px a character): from
 *                 the sheet's grabber, in the middle, to the button's right
 *   title,        one line of 358 px of Outfit 700 at 30 px (13.74). A
 *   roomTitle     second takes 34 px, and an iPhone with a notch has 30 px
 *                 to spare over the plan
 *   a step        one line of 318 px beside its number: Inter 600 at 16 px
 *                 (8.04) for its title, Inter 400 at 13.5 px (6.67) for the
 *                 line under it
 *   staysFree,    two lines of 358 px, less one character a line: Inter 400
 *   terms         at 13 px (6.42)
 *   freeAccount   the same of Inter 600 at 15 px (7.53)
 *   perMonth      the price's own 84 px, of Inter 400 at 13 px (6.42)
 *   retry         the same less 4 px at each side, of Inter 600 at 15 px
 *                 (7.53). Either one longer takes from the plan beside it
 *   subscribe     the button less 16 px at each side: 326 px of Inter 600 at
 *                 17 px (8.54). subscribing has 28 px less, for its spinner.
 *                 signIn has the same button, and less at the foot.
 *                 onPhoneChecking has subscribing's, with the spinner
 *   later, done,  the same 326 px of Inter 600 at 15 px (7.53)
 *   anotherAccount
 *   the foot      two pairs, each on one line: signIn with restorePurchase, or
 *                 restoring in its place, and termsLink with privacyLink.
 *                 358 px less 40 for a pair's padding and its dot leave 318
 *                 of Inter 400 at 13 px (6.42) to two: 49 characters. Both
 *                 pairs share a line where they fit it, as in English. In
 *                 Settings restorePurchase has more, 34 characters
 *   subscribed    302 px of Outfit 700 at 22 px (10.3) beside the cross
 *
 * A room's paragraph, the line over Subscribe and the paragraph once it is
 * bought wrap, so they have none. What they take past their English comes
 * out of the empty room over the plan: 111 px on a screen of 390 by 844, the
 * 30 px on an iPhone of that size, none there in a room's offer. Past that
 * the sheet scrolls.
 */
const BUDGETS = {
  notNow: 17,
  title: 24,
  roomTitle: 24,
  pickFromFiles: 39,
  pickFromDevice: 39,
  pickDetail: 47,
  split: 39,
  splitDetail: 47,
  sing: 39,
  singDetail: 47,
  staysFree: 108,
  perMonth: 12,
  retry: 10,
  subscribe: 38,
  subscribing: 34,
  freeAccount: 92,
  terms: 108,
  restorePurchase: 22,
  restoring: 22,
  termsLink: 10,
  privacyLink: 15,
  subscribed: 28,
  signIn: 27,
  later: 43,
  done: 43,
  anotherAccount: 43,
  onPhoneChecking: 34,
} as const

export const CLOUD_OFFER = /* @__PURE__ */ defineCopy(
  'i18n:cloud-offer',
  EN,
  {
    es: () => import('./cloud-offer.cloud.messages.es'),
    de: () => import('./cloud-offer.cloud.messages.de'),
    fr: () => import('./cloud-offer.cloud.messages.fr'),
    it: () => import('./cloud-offer.cloud.messages.it'),
    hr: () => import('./cloud-offer.cloud.messages.hr'),
  },
  { budgets: BUDGETS },
)

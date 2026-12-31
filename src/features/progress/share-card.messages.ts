// ============================================================
// The share card, the messages: the words of the card itself
// ============================================================
//
// TRANSLATOR NOTE. A singer can turn one moment of their practice into a
// picture, to send or to keep: the share card. It carries a claim ("82% on
// Octave Leap"), a line under it, up to three figures and a date. Those are
// in progress-moment.messages.ts and progress-share.messages.ts. Here is
// what is the same on every card: the line over the claim, what a screen
// reader says of the picture, what goes out beside it, and what is said once
// it is sent.
//
// "Mercury Pitch" is the app's name and "mercurypitch.com/progress" its
// address. Both stay as they are.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // On the card, over the claim. The app draws it in spaced capitals,
  // "O N E   M O M E N T"; write it as plain words.
  kicker: 'One moment',

  // ── The picture in words ──
  // What a screen reader says of the card: the claim, the line under it, the
  // figures, the caption over a voice's trace and the date, each ended with
  // ". ", and then these. A figure is its value and what that measures,
  // "82% challenge score"; several have commas between them.
  figure: '{value} {label}',
  // The name a singer chose to put on the card, "@aria".
  sharedAs: 'Shared as {handle}',
  // Last, what the picture is: a card of the app's Progress page.
  picture: 'Mercury Pitch Progress',

  // ── What goes out beside the picture ──
  // The title and the text the other app gets with it: the subject of an
  // email, the start of a post. The singer is the one speaking.
  shareTitle: 'My Mercury Pitch progress',
  // The card's claim, then where it was made.
  shareClaim: '{claim} (mercurypitch.com/progress)',
  // The same for a card without a claim.
  shareText: 'One moment from my practice (mercurypitch.com/progress)',

  // ── How it ended ──
  // Under the sheet, and read out as it appears.
  ended: select({
    shared: 'Progress card shared.',
    // Saved as a file, on a device that has no share sheet.
    downloaded: 'Progress card downloaded.',
    // The singer closed the device's share sheet.
    dismissed: 'Share sheet closed. Nothing was shared or downloaded.',
    failed: 'The progress card could not be exported. Please try again.',
  }),
} as const

export type ShareCardMessages = typeof EN

/**
 * One line across the card, 904 px of its 1080 where that is least (the
 * story), in Inter 650 at 24 px, each letter a capital with a space after
 * it. Measured as the budgets of progress-moment.messages.ts were.
 */
const BUDGETS = { kicker: 42 } as const

export const SHARE_CARD = /* @__PURE__ */ defineCopy(
  'i18n:progress-card',
  EN,
  {
    es: () => import('./share-card.messages.es'),
    de: () => import('./share-card.messages.de'),
    fr: () => import('./share-card.messages.fr'),
    it: () => import('./share-card.messages.it'),
    hr: () => import('./share-card.messages.hr'),
  },
  { budgets: BUDGETS },
)

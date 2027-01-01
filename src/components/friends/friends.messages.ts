// ============================================================
// Friends on the website, the messages: a singer's code, and who asked
// ============================================================
//
// TRANSLATOR NOTE. The website's leaderboard, over its list of friends. A
// singer has a code of their own to give away and a box for a friend's code,
// and under both stand the singers who asked to be friends. Friends see each
// other's streak and scores.
//
//   a friend code   eight letters and digits, "K7QM-2X4B". Whoever types it in
//                   is that singer's friend at once
//   an invite link  a link to the website with the code in it
//   anonymous       with no account: this browser alone knows who they are
//   a streak        days in a row with practice
//
// `{name}` is another singer's name as they wrote it, and stays as it is.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── For a singer with no account ──
  // A title, why, and the button. "To answer you" is to answer somebody who
  // asks them to be friends.
  accountTitle: 'Friends need an account',
  accountWhy:
    'An anonymous profile goes when the browser is cleared, and cannot be signed into from a second device to answer you.',
  createAccount: 'Create an account',

  // ── The singer's own code ──
  // The label over it, and two buttons beside it.
  yourCode: 'Your friend code',
  copyCode: 'Copy code',
  copyLink: 'Copy invite link',
  // Notes in the corner of the page, after either button.
  copied: select({
    code: 'Code copied',
    link: 'Invite link copied',
  }),
  // The same where the browser does not let a page copy.
  notCopied: select({
    code: "Couldn't copy. Select the code.",
    link: "Couldn't copy. Select the invite link.",
  }),

  // ── A friend's code ──
  // The label over the box, the box's name to a screen reader, and the button
  // beside it.
  addTitle: 'Add a friend',
  codeField: 'Friend code',
  add: 'Add',
  // Notes in the corner of the page, once they are friends. The second is for
  // a singer whose name did not come.
  added: '{name} added',
  addedNoName: 'Friend added',

  // ── When it did not work ──
  // In red, under the box: nobody has that code, or our server gave a reason
  // these words do not know.
  notAdded: 'Could not add friend',
  // The reasons they do know: this browser has no account, the site was
  // built with no server behind it, our server did not answer, and a singer
  // tried to add themself.
  stopped: select({
    'needs-account': 'Create an account to add friends',
    'no-connection': 'Friends need a connection',
    'no-answer': 'Could not reach the server',
    yourself: 'You can’t friend yourself',
  }),

  // ── Who asked to be friends ──
  // The name of that part of the page, to a screen reader, and the title over
  // the names: one singer asked, or more.
  requests: 'Friend requests',
  askedOne: 'One singer wants to be friends',
  asked: plural({ other: '{n} singers want to be friends' }),
  // MUST BE CLEAR. What a singer agrees to with `accept`: "them" is whoever
  // asked.
  accepting:
    'Accepting shares your streak and scores with them, and theirs with you.',
  // The two buttons beside each name, each with its whole name for a screen
  // reader.
  accept: 'Accept',
  acceptName: 'Accept {name}',
  decline: 'Decline',
  declineName: 'Decline {name}',
} as const

export type FriendsMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build. At 390 px
 * the two buttons beside a name share 138 px, `accept` in Inter 600 and
 * `decline` in 400, both at 13 px (6.35 and 6.24 px a character). `add` stands
 * beside its box on a phone of 320 px up to 63 px of 600.
 */
const BUDGETS = {
  add: 10,
  accept: 10,
  decline: 11,
} as const

export const FRIENDS = /* @__PURE__ */ defineCopy(
  'i18n:friends',
  EN,
  {},
  { budgets: BUDGETS },
)

// ============================================================
// Your voice in the website's Settings, the messages
// ============================================================
//
// TRANSLATOR NOTE. Settings, Account, on the website: the last part of it, on
// the voiceprints a singer made and how their voice has moved since the first
// one. The newest stands at the top, with the portrait of the famous singer it
// was matched with, and the older ones follow in a row. A click on the
// portrait opens it large, and a click on it there turns it over, like a card,
// to the singer's own numbers.
//
//   a voiceprint     the picture Voice Mirror draws of a voice, and its
//                    readings (src/lib/voiceprint.messages.ts)
//   voice map        the minute of singing that measures it
//   range            from the lowest to the highest note somebody sang
//   steadiness       how still they held one note, from 0 to 100
//   accuracy         how close to the notes they sang, from 0 to 100
//   semitone         the step from one piano key to the very next
//   twin             their voice twin: a famous singer whose type of voice is
//                    theirs. A playful match, and never "you sound like"
//   the constellation  the page that shows all of a singer's voice as stars
//
// `{singer}` is the famous singer's name, and `{notes}` two notes, "C3–C5":
// both stay as they are. The words for a copied link, "your voice twin" and
// the line that says since when a voice has moved are the voiceprint's own
// (src/lib/voiceprint.messages.ts).
//
// Some of these stand in other places in the same words. Write them as there:
// `keep`, `keptOne` and `kept` in the phone app, which asks the same (its
// voiceprint-ask.messages.ts), and `notNow` in its keep.messages.ts;
// `copyLink` and `copyLinkHint` on Voice Mirror's results
// (src/features/mirror/mirror-results.messages.ts); `explore` on the Progress
// page (`exploreConstellation`,
// src/features/progress/progress-record.messages.ts).

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // Over all of it.
  title: 'Your voice',

  // ── While there is no voiceprint to show ──
  looking: 'Checking your saved voiceprints…',
  // The voice map is offered on the site's first screen.
  none: 'No voiceprint yet. Take the guided voice map from the home screen and your range, steadiness and twin will show up here.',

  // ── Voiceprints made on this device before anybody signed in ──
  // A box at the top, once after signing in: a device can be shared, so they
  // join the account only when the singer says so. "Here" is in the account.
  foundOne:
    'A voiceprint made on this device before signing in is not part of this account yet. Keep it here?',
  found: plural({
    other:
      '{n} voiceprints made on this device before signing in are not part of this account yet. Keep them here?',
  }),
  // Its two buttons. "To keep" is to save them to the account.
  keep: 'Keep on this account',
  notNow: 'Not now',
  // In place of `keep`, while they are being saved.
  saving: 'Saving…',
  // Notes in the corner of the page, once they are.
  keptOne: 'Voiceprint saved to your account.',
  kept: plural({ other: '{n} voiceprints saved to your account.' }),

  // ── The newest ──
  // The portrait is a button that opens it large: its tip, and its name to a
  // screen reader.
  fullSize: 'See {singer} full size',
  // Three buttons beside the singer's name, the first two with a tip each.
  // The card is a picture made to be sent, with the twin and the numbers.
  share: 'Share',
  shareHint: 'Share this voiceprint card (twin + your numbers)',
  copyLink: 'Copy link',
  copyLinkHint: 'Copy a link that opens this voiceprint',
  // To the page with the constellation. A singer's card on the Community page
  // has the same button.
  explore: 'Explore constellation',

  // ── The readings ──
  // Side by side under the name, `{notes}` and `{score}` in bold: "C3–C5
  // range", "91 steadiness". The last three stand in one more place each, on
  // the back of the portrait, "24 semitones · 91 steadiness · 88 accuracy",
  // and in the line under them with a sign before the number: "+3 semitones",
  // "−2 steadiness". English says "semitones" for one of them too.
  range: '{notes} range',
  steadiness: '{score} steadiness',
  accuracy: '{score} accuracy',
  semitones: plural({ other: '{n} semitones' }),
  // Under them, what has moved since the first voiceprint of all: "Since Aug
  // 1, 2026: +4 semitones, −2 steadiness". That line is the voiceprint's
  // `since`, and this stands in it after the colon when nothing has moved.
  steady: 'holding steady',

  // At the foot, for a singer who is signed in, and for one who is not.
  // "Above" is the button that signs in.
  onAccount: 'Kept on your account: every one, on every device you sing on.',
  onDevice:
    'These are saved on this device. Create an account above to make as many as you like, keep them all, and have them follow you to any device you sing on.',

  // ── The portrait, large ──
  // Its name to a screen reader.
  portrait: '{singer} portrait',
  // Under it, small, after the singer's name and a dot: what a click does,
  // and while the other side is being drawn.
  flip: 'click card to flip',
  drawing: 'preparing card…',
  // What the other side shows, to a screen reader, after the singer's name
  // and a comma.
  card: 'your voiceprint card',
  // The tip of the button that sends the side in sight: the numbers, or the
  // portrait.
  shareCard: 'Share this card (twin + your numbers)',
  sharePortrait: 'Share your twin portrait card',

  // ── After Share ──
  // Notes in the corner of the page: there is no picture for this one, or,
  // where the browser has no menu to share with, it was saved as a file.
  noCard: 'This voiceprint has no twin card to share.',
  cardSaved: 'Card saved, and the link is copied. Paste it beside the picture.',
  // The same where the link could not be copied. "Copy link" is `copyLink`.
  linkNotCopied:
    'Card saved. The link did not copy here. Use Copy link for that.',
} as const

export type VoiceSectionMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build at 390 px:
 * the two buttons of the box at the top stand side by side and share 266 px,
 * `keep` and `saving` in Inter 600 at 12.48 px (6.09 px a character) and
 * `notNow` in 400 (5.98). The other buttons go on to a next line.
 */
const BUDGETS = {
  keep: 26,
  saving: 26,
  notNow: 14,
} as const

export const VOICE_SECTION = /* @__PURE__ */ defineCopy(
  'i18n:voice-section',
  EN,
  {},
  { budgets: BUDGETS },
)

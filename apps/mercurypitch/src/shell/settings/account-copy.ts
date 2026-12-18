// ============================================================
// Account copy — every line that says what an account keeps
// ============================================================
//
// One module, and no second copy of any of these anywhere else: the lines
// that promise what an account syncs or backs up, and the lines that say
// what stays on the phone without one. Which of the promises come free and
// which come with a subscription is not decided yet ("your history on your
// next phone and on the web" may be a paid benefit), so they live where one
// edit changes every screen that shows them, and the tests read them from
// here rather than spelling them out again.
//
// Nothing here says "free", "paid" or a price. A claim like that belongs in
// this file too, the day there is one to make.
//
// The app runs on an iPad and an Android tablet too, so a line that names
// the device in hand reads it when it is shown (device-noun.ts): "this
// phone" on a phone, "this iPad" on an iPad. The objects keep their shape;
// those lines are getters, and the bare lines are functions.

import { deviceNoun, thisDevice, thisDeviceLower } from '@/lib/device-noun'
import { SIGN_IN } from './sign-in.messages'

/** What an account adds: the offer and the Account screen both list these. */
export function accountPromises(): readonly string[] {
  const here = thisDeviceLower()
  return [
    `Your whole history, not only what ${here} keeps`,
    `On your next ${deviceNoun()}, and on the web`,
    `Still yours if ${here} is lost`,
  ]
}

/**
 * The line under the sign-in sheet's title. It says the account is reachable
 * from the next phone and from the web, so it is a promise like the three
 * above and lives with them.
 */
export function signInEverywhere(): string {
  return SIGN_IN.everywhere(deviceNoun())
}

/** The title over the promises on the Account screen. */
export const ACCOUNT_ADDS_TITLE = 'An account adds'

/** What stays on the device either way. Said wherever the promises are. */
export function takesStayHere(): string {
  return `Takes stay on ${thisDeviceLower()}.`
}

/**
 * Keep, the account offer (S7b §3.5 and §6; S6 decision 02): a sheet once,
 * a beat after a take is kept in the Sing room, and whenever the Save your
 * progress row in Settings or the Cloud offer's free account asks for it.
 * Which rows it shows depends on what the phone holds and what the build
 * sells (AccountOffer.tsx); the words are all here.
 */
export const KEEP = {
  notNow: 'Not now',
  /** The title over a measured range. */
  titleVoiceprint: 'Keep your voiceprint',
  /** The title with no range measured, and the Settings row's label. */
  titleProgress: 'Save your progress',
  /** Over the voiceprint card. */
  voiceprintLabel: 'Your voiceprint',
  everywhere: 'Your progress on every phone and the web',
  /** Only in a build that splits songs (D5 and 15.1). */
  freeSong: '1 free karaoke song every month',
  /** In the small print, with the free song: the server gives the month's
   *  song only to an account with its email confirmed (getsFreeSong,
   *  db-worker songs-allowance.ts; owner, 16 Oct). Apple, Google and an
   *  emailed code all confirm it as the account is made, so for an account
   *  made here the song is there at once: a caveat, not a benefit, so it is
   *  not one of the rows. */
  freeSongEmail: 'The free song is yours once your email is confirmed.',
  /** With no range measured, while a range finder is there to run. The
   *  range is two slides of at most eight seconds each from the voice's
   *  start (range-take.ts), and the named note under Find my range says
   *  about 20 seconds: one task, one number. */
  findRange: 'Find your range first. About 20 seconds.',
  apple: 'Continue with Apple',
  google: 'Continue with Google',
  email: 'Use email',
} as const

/**
 * The one line of loss framing: true, specific, said once (S7b §3.5).
 *
 * It says who can open the practice, not where it is kept. A device with no
 * account still gets an anonymous identity once something asks for one, and
 * this offer asks as it opens in a build that sells Cloud (account-offer.ts,
 * `open`). From then on settings sync writes practice to that identity
 * (settings-service.ts, `cloudActive`), so "stays on this phone only" was
 * untrue on the very screen that said it. What does hold: the identity is
 * opened with a secret only this device has, so no other device reaches it.
 */
export function keepFact(): string {
  return `Without an account, only ${thisDeviceLower()} can open it.`
}

/**
 * The launch gift's row, while the server says it runs: "Launch gift for new
 * accounts: 5 more songs, until 1 January". It names new accounts because
 * only a new one gets it: signing in to an account that already exists gets
 * no gift (db-worker launch-offer.ts). The count and the day are the
 * server's (GET /api/billing/promo/featured, `appGift`), never written in
 * here. The day is a plain fact, never a countdown (S7b §5).
 */
export function keepGiftLine(songs: number, until: string | null): string {
  const more = songs === 1 ? '1 more song' : `${songs} more songs`
  const gift = `Launch gift for new accounts: ${more}`
  return until === null ? gift : `${gift}, until ${until}`
}

/** The Account row in Settings. */
export const ACCOUNT_ROW = {
  label: 'Account',
  get signedOutSub(): string {
    return `Practicing on ${thisDeviceLower()}`
  },
  signedOutValue: 'Sign in',
} as const

/** The More sheet's Account row with no account on the phone: the owner's
 *  words. "Keep" is Keep's sense, the account offer's, not "or lose them". */
export const MORE_ACCOUNT_SIGNED_OUT = 'Sign in to keep your runs'

/** The card on the Account screen with no account on the phone. */
export const ACCOUNT_SIGNED_OUT = {
  title: 'No account yet',
  get body(): string {
    return `Everything you practice is kept on ${thisDeviceLower()}.`
  },
} as const

/** The note over the card when the account cannot be reached (REQ-NAM-049). */
export const ACCOUNT_OFFLINE = {
  title: 'Could not reach your account just now.',
  get body(): string {
    return `You are still signed in on ${thisDeviceLower()}; your practice here is safe.`
  },
} as const

/**
 * The card after this phone signed out of an account (REQ-NAM-054): the
 * account's history is not shown, not gone, and the phone's practice stays.
 */
export const ACCOUNT_SIGNED_OUT_HERE = {
  title: 'Signed out',
  get body(): string {
    return `Your account's history shows again when you sign in. Everything you practice is kept on ${thisDeviceLower()}.`
  },
} as const

/** The one question before signing out (4f, REQ-NAM-054). */
export const SIGN_OUT_QUESTION = {
  title: 'Sign out?',
  get text(): string {
    return `Your practice stays on ${thisDeviceLower()}. Sign in again any time to see your account's history.`
  },
  confirm: 'Sign out',
} as const

/**
 * Under a private Apple relay address. The web's words, verbatim: it is the
 * only way into the account where there is no Apple sheet.
 */
export const RELAY_NOTE =
  'Your private Apple address. Keep a note of it: it signs you in with an email code on the web or Android.'

/**
 * Two-step sign-in as a state (S6 decision 04 A): it is set up on the web,
 * and a sign-in on this phone asks for the code whenever it is on.
 */
export const TWO_STEP = {
  label: 'Two-step sign-in',
  get offSub(): string {
    return `Turn it on from the web. ${thisDevice()} asks for the code.`
  },
  get onSub(): string {
    return `Change it from the web. ${thisDevice()} asks for the code.`
  },
} as const

/**
 * The one-time note after signing in to an account that already existed
 * (4b, REQ-NAM-043 to 045). It says the account's history reached this
 * phone, and what did not: takes stay on the device that kept them, which
 * may be another one, so this line names no device.
 */
export const FILL_NOTE = {
  get lead(): string {
    return `Your account's history is on ${thisDeviceLower()} now:`
  },
  takes: 'Takes stay on the device that kept them.',
  failedTitle: "Could not load your account's history just now.",
  get failedBody(): string {
    return `What ${thisDeviceLower()} kept is still here.`
  },
} as const

/** "38 runs and 2 voiceprints.", the counts after FILL_NOTE.lead. */
export function fillLine(runs: number, voiceprints: number): string {
  if (runs === 0 && voiceprints === 0) return 'no runs or voiceprints yet.'
  const count = (n: number, one: string, many: string): string =>
    `${n} ${n === 1 ? one : many}`
  return `${count(runs, 'run', 'runs')} and ${count(voiceprints, 'voiceprint', 'voiceprints')}.`
}

/**
 * The ask after a sign-in to an account that already existed (owner, 16 Oct):
 * the voiceprints made on this phone before signing in are not the
 * account's until the singer says so, because a phone can be shared (D2).
 * The web's Voice section asks the same, in the same words
 * (VoiceSection.tsx), with the device in hand named.
 */
export const VOICEPRINT_ASK = {
  keep: 'Keep on this account',
  saving: 'Saving…',
  notNow: 'Not now',
} as const

/** The ask's title: "Keep this voiceprint on your account?" */
export function voiceprintAskTitle(count: number): string {
  return count === 1
    ? 'Keep this voiceprint on your account?'
    : 'Keep these voiceprints on your account?'
}

/** Under the title, and the Account screen's note: what is not there yet. */
export function voiceprintAskBody(count: number): string {
  const here = thisDeviceLower()
  return count === 1
    ? `A voiceprint made on ${here} before signing in is not part of this account yet.`
    : `${count} voiceprints made on ${here} before signing in are not part of this account yet.`
}

/** Said once they are kept: the web's words. */
export function voiceprintsKept(count: number): string {
  return count === 1
    ? 'Voiceprint saved to your account.'
    : `${count} voiceprints saved to your account.`
}

/** The Delete account screen (5a): the loss named before anything happens. */
export const DELETE_ACCOUNT = {
  lead: 'Deleting cannot be undone. This is what happens.',
  goesTitle: 'What goes',
  goes: [
    'Your account, and each way of signing in to it',
    'The history and voiceprints kept in it',
    'Leaderboard entries and any unspent credits',
  ],
  /** For a guest: the account made online for the phone has no way of
   *  signing in to it. The other two lines are the same. */
  get guestGoes(): readonly string[] {
    return [
      `The account saved online for ${thisDeviceLower()}`,
      ...this.goes.slice(1),
    ]
  },
  /** Only for an account made with Sign in with Apple. */
  apple: {
    label: 'Sign in with Apple stops for Mercury Pitch',
    sub: 'Apple is told to forget the link.',
  },
  get staysTitle(): string {
    return `What stays on ${thisDeviceLower()}`
  },
  stays: {
    label: 'Takes and practice kept here',
    get sub(): string {
      return `They stay, under a new identity for ${thisDeviceLower()}.`
    },
  },
  /** A way to delete it with no app (REQ-NAM-060). */
  elsewhere:
    'No app to hand? The same button is in Settings at mercurypitch.com, once you sign in.',
  button: 'Delete account',
} as const

/** The one question before deleting (5b, decision 03 A). */
export const DELETE_QUESTION = {
  title: 'Delete your account?',
  text: 'This cannot be undone. Your account and the history kept in it are erased.',
  confirm: 'Delete',
} as const

/** The line on Settings after a deletion (5d, REQ-NAM-059). */
export function accountDeleted(): string {
  return `Your account is deleted. Practice on ${thisDeviceLower()} stays here.`
}

/**
 * Storage (6a, 6b): where each kind of record is kept, as the Storage screen
 * and its questions say it. Takes are never uploaded. Voiceprints go online
 * whenever the phone holds a session, an account's or the phone's own, so
 * only a phone that never held one can say a cleared voiceprint cannot come
 * back.
 */
export const STORAGE_COPY = {
  get clearTakes(): string {
    return `They are only on ${thisDeviceLower()}, so they cannot come back. Your history and voiceprints stay.`
  },
  clearVoiceprints: {
    get account(): string {
      return `The copies on ${thisDeviceLower()} go. Your account keeps the ones it holds.`
    },
    get online(): string {
      return `The copies on ${thisDeviceLower()} go. Copies saved online with your history stay.`
    },
    get phoneOnly(): string {
      return `They are only on ${thisDeviceLower()}, so they cannot come back. Your history and takes stay.`
    },
  },
} as const

/** The Takes row's line: "23 takes, only on this phone" (or this iPad). */
export function takesLine(count: number): string {
  return `${count} ${count === 1 ? 'take' : 'takes'}, only on ${thisDeviceLower()}`
}

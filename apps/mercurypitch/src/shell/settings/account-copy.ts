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
// The words themselves are messages in the app's language
// (account.messages.ts and the modules beside it). This module reads them,
// each when it is shown, and keeps the names the screens have always read
// them by: the objects keep their shape, with a getter for each line, and
// the bare lines are functions.
//
// The app runs on an iPad and an Android tablet too, so a line that names
// the device in hand is a whole sentence for each (device-noun.ts): "this
// phone" on a phone, "this iPad" on an iPad.

import { deviceNoun } from '@/lib/device-noun'
import { IS_NATIVE_BUILD, KARAOKE_IMPORT } from '@/lib/native-build'
import { ACCOUNT } from './account.messages'
import { DELETE_ACCOUNT_COPY } from './delete-account.messages'
import { KEEP_CLOUD } from './keep.cloud.messages'
import { KEEP_COPY } from './keep.messages'
import { SIGN_IN } from './sign-in.messages'
import { VOICEPRINT_ASK_COPY } from './voiceprint-ask.messages'

/** What an account adds: the offer and the Account screen both list these. */
export function accountPromises(): readonly string[] {
  const noun = deviceNoun()
  return [
    ACCOUNT.promiseHistory,
    ACCOUNT.promiseNext(noun),
    ACCOUNT.promiseLost(noun),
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

/** What stays on the device either way. Said wherever the promises are. */
export function takesStayHere(): string {
  return ACCOUNT.takesStay(deviceNoun())
}

/**
 * Keep, the account offer (S7b §3.5 and §6; S6 decision 02): a sheet once,
 * a beat after a take is kept in the Sing room, and whenever the Save your
 * progress row in Settings or the Cloud offer's free account asks for it.
 * Which rows it shows depends on what the phone holds and what the build
 * sells (AccountOffer.tsx); the words are keep.messages.ts and, for a build
 * that sells Cloud, keep.cloud.messages.ts.
 */
export const KEEP = {
  get notNow(): string {
    return KEEP_COPY.notNow
  },
  /** The title over a measured range. */
  get titleVoiceprint(): string {
    return KEEP_COPY.titleVoiceprint
  },
  /** The title with no range measured, and the Settings row's label. */
  get titleProgress(): string {
    return KEEP_COPY.titleProgress
  },
  /** Over the voiceprint card. */
  get voiceprintLabel(): string {
    return KEEP_COPY.voiceprintLabel
  },
  get everywhere(): string {
    return KEEP_COPY.everywhere
  },
  /** Keep's row in the free song's place, signed out of an account that has
   *  the subscription. Folded as `freeSong` is. */
  get onAccount(): string {
    return IS_NATIVE_BUILD && !KARAOKE_IMPORT ? '' : KEEP_CLOUD.onAccount
  },
  /** Or on a phone whose own store account pays for it. */
  get onPhone(): string {
    return IS_NATIVE_BUILD && !KARAOKE_IMPORT ? '' : KEEP_CLOUD.onPhone
  },
  /** Only in a build that splits songs (D5 and 15.1). A plain conditional
   *  on the constants, which a native build without Cloud folds to nothing,
   *  leaving Cloud's words (keep.cloud.messages.ts) out of it. */
  get freeSong(): string {
    return IS_NATIVE_BUILD && !KARAOKE_IMPORT ? '' : KEEP_CLOUD.freeSong
  },
  /** In the small print, with the free song: the server gives the month's
   *  song only to an account with its email confirmed (getsFreeSong,
   *  db-worker songs-allowance.ts; owner, 16 Oct). Apple, Google and an
   *  emailed code all confirm it as the account is made, so for an account
   *  made here the song is there at once: a caveat, not a benefit, so it is
   *  not one of the rows. Folded as `freeSong` is. */
  get freeSongEmail(): string {
    return IS_NATIVE_BUILD && !KARAOKE_IMPORT ? '' : KEEP_CLOUD.freeSongEmail
  },
  /** With no range measured, while a range finder is there to run. The
   *  range is two slides of at most eight seconds each from the voice's
   *  start (range-take.ts), and the named note under Find my range says
   *  about 20 seconds: one task, one number. */
  get findRange(): string {
    return KEEP_COPY.findRange
  },
  /** The sign-in sheet's words for the same two buttons. */
  get apple(): string {
    return SIGN_IN.apple
  },
  get google(): string {
    return SIGN_IN.google
  },
  get email(): string {
    return KEEP_COPY.email
  },
}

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
  return KEEP_COPY.fact(deviceNoun())
}

/**
 * The launch gift's row, while the server says it runs: "Launch gift for new
 * accounts: 5 more songs, until 1 January". It names new accounts because
 * only a new one gets it: signing in to an account that already exists gets
 * no gift (db-worker launch-offer.ts). The count and the day are the
 * server's (GET /api/billing/promo/featured, `appGift`), never written in
 * here. The day is a plain fact, never a countdown (S7b §5). Only a build
 * that sells Cloud shows it, so one without folds this to nothing.
 */
export function keepGiftLine(songs: number, until: string | null): string {
  if (IS_NATIVE_BUILD && !KARAOKE_IMPORT) return ''
  const more = KEEP_CLOUD.giftSongs(songs)
  return until === null
    ? KEEP_CLOUD.gift({ songs: more })
    : KEEP_CLOUD.giftUntil({ songs: more, day: until })
}

/** The Account row in Settings. */
export const ACCOUNT_ROW = {
  get label(): string {
    return ACCOUNT.rowLabel
  },
  get signedOutSub(): string {
    return ACCOUNT.rowSub(deviceNoun())
  },
  get signedOutValue(): string {
    return ACCOUNT.rowValue
  },
}

/** The card on the Account screen with no account on the phone. */
export const ACCOUNT_SIGNED_OUT = {
  get title(): string {
    return ACCOUNT.noAccountTitle
  },
  get body(): string {
    return ACCOUNT.noAccountBody(deviceNoun())
  },
}

/** The note over the card when the account cannot be reached (REQ-NAM-049). */
export const ACCOUNT_OFFLINE = {
  get title(): string {
    return ACCOUNT.offlineTitle
  },
  get body(): string {
    return ACCOUNT.offlineBody(deviceNoun())
  },
}

/**
 * The card after this phone signed out of an account (REQ-NAM-054): the
 * account's history is not shown, not gone, and the phone's practice stays.
 */
export const ACCOUNT_SIGNED_OUT_HERE = {
  get title(): string {
    return ACCOUNT.signedOutTitle
  },
  get body(): string {
    return ACCOUNT.signedOutBody(deviceNoun())
  },
}

/** The one question before signing out (4f, REQ-NAM-054). */
export const SIGN_OUT_QUESTION = {
  get title(): string {
    return ACCOUNT.signOutTitle
  },
  get text(): string {
    return ACCOUNT.signOutText(deviceNoun())
  },
  get confirm(): string {
    return ACCOUNT.signOutConfirm
  },
}

/**
 * Two-step sign-in as a state (S6 decision 04 A): it is set up on the web,
 * and a sign-in on this phone asks for the code whenever it is on.
 */
export const TWO_STEP = {
  get label(): string {
    return ACCOUNT.twoStep
  },
  get offSub(): string {
    return ACCOUNT.twoStepOff(deviceNoun())
  },
  get onSub(): string {
    return ACCOUNT.twoStepOn(deviceNoun())
  },
}

/**
 * The one-time note after signing in to an account that already existed
 * (4b, REQ-NAM-043 to 045). It says the account's history reached this
 * phone, and what did not: takes stay on the device that kept them, which
 * may be another one, so that line names no device.
 */
export const FILL_NOTE = {
  get lead(): string {
    return ACCOUNT.fillLead(deviceNoun())
  },
  get takes(): string {
    return ACCOUNT.fillTakes
  },
  get failedTitle(): string {
    return ACCOUNT.fillFailedTitle
  },
  get failedBody(): string {
    return ACCOUNT.fillFailedBody(deviceNoun())
  },
}

/** "38 runs and 2 voiceprints.", the counts after FILL_NOTE.lead. */
export function fillLine(runs: number, voiceprints: number): string {
  if (runs === 0 && voiceprints === 0) return ACCOUNT.fillNone
  return ACCOUNT.fillCounts({
    runs: ACCOUNT.fillRuns(runs),
    voiceprints: ACCOUNT.fillVoiceprints(voiceprints),
  })
}

/**
 * The ask after a sign-in to an account that already existed (owner, 16 Oct):
 * the voiceprints made on this phone before signing in are not the
 * account's until the singer says so, because a phone can be shared (D2).
 * The web's Voice section asks the same, in the same words
 * (VoiceSection.tsx), with the device in hand named. The words are
 * voiceprint-ask.messages.ts, with Keep's Not now and the Account screen's
 * Saving…
 */
export const VOICEPRINT_ASK = {
  get keep(): string {
    return VOICEPRINT_ASK_COPY.keep
  },
  get saving(): string {
    return ACCOUNT.saving
  },
  get notNow(): string {
    return KEEP_COPY.notNow
  },
}

/** The ask's title: "Keep this voiceprint on your account?" */
export function voiceprintAskTitle(count: number): string {
  return VOICEPRINT_ASK_COPY.title(count === 1 ? 'one' : 'more')
}

/** Under the title, and the Account screen's note: what is not there yet. */
export function voiceprintAskBody(count: number): string {
  const noun = deviceNoun()
  if (count === 1) return VOICEPRINT_ASK_COPY.bodyOne(noun)
  if (noun === 'iPad') return VOICEPRINT_ASK_COPY.bodyIpad(count)
  if (noun === 'tablet') return VOICEPRINT_ASK_COPY.bodyTablet(count)
  return VOICEPRINT_ASK_COPY.bodyPhone(count)
}

/** Said once they are kept: the web's words. */
export function voiceprintsKept(count: number): string {
  return count === 1
    ? VOICEPRINT_ASK_COPY.keptOne
    : VOICEPRINT_ASK_COPY.kept(count)
}

/**
 * The Delete account screen (5a): the loss named before anything happens.
 * The words are delete-account.messages.ts.
 */
export const DELETE_ACCOUNT = {
  get lead(): string {
    return DELETE_ACCOUNT_COPY.lead
  },
  get goesTitle(): string {
    return DELETE_ACCOUNT_COPY.goesTitle
  },
  get goes(): readonly string[] {
    return [
      DELETE_ACCOUNT_COPY.goesAccount,
      DELETE_ACCOUNT_COPY.goesHistory,
      DELETE_ACCOUNT_COPY.goesBoards,
    ]
  },
  /** For a guest: the account made online for the phone has no way of
   *  signing in to it. The other two lines are the same. */
  get guestGoes(): readonly string[] {
    return [DELETE_ACCOUNT_COPY.goesGuest(deviceNoun()), ...this.goes.slice(1)]
  },
  /** Only for an account made with Sign in with Apple. */
  apple: {
    get label(): string {
      return DELETE_ACCOUNT_COPY.appleLabel
    },
    get sub(): string {
      return DELETE_ACCOUNT_COPY.appleSub
    },
  },
  get staysTitle(): string {
    return DELETE_ACCOUNT_COPY.staysTitle(deviceNoun())
  },
  stays: {
    get label(): string {
      return DELETE_ACCOUNT_COPY.staysLabel
    },
    get sub(): string {
      return DELETE_ACCOUNT_COPY.staysSub(deviceNoun())
    },
  },
  /** A way to delete it with no app (REQ-NAM-060). */
  get elsewhere(): string {
    return DELETE_ACCOUNT_COPY.elsewhere
  },
  get button(): string {
    return DELETE_ACCOUNT_COPY.button
  },
}

/** The one question before deleting (5b, decision 03 A). */
export const DELETE_QUESTION = {
  get title(): string {
    return DELETE_ACCOUNT_COPY.questionTitle
  },
  get text(): string {
    return DELETE_ACCOUNT_COPY.questionText
  },
  get confirm(): string {
    return DELETE_ACCOUNT_COPY.questionConfirm
  },
}

/** The line on Settings after a deletion (5d, REQ-NAM-059). */
export function accountDeleted(): string {
  return DELETE_ACCOUNT_COPY.deleted(deviceNoun())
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
    return ACCOUNT.clearTakes(deviceNoun())
  },
  clearVoiceprints: {
    get account(): string {
      return ACCOUNT.clearPrintsAccount(deviceNoun())
    },
    get online(): string {
      return ACCOUNT.clearPrintsOnline(deviceNoun())
    },
    get phoneOnly(): string {
      return ACCOUNT.clearPrintsHere(deviceNoun())
    },
  },
}

/** The Takes row's line: "23 takes, only on this phone" (or this iPad). */
export function takesLine(count: number): string {
  const noun = deviceNoun()
  if (noun === 'iPad') return ACCOUNT.takesIpad(count)
  if (noun === 'tablet') return ACCOUNT.takesTablet(count)
  return ACCOUNT.takesPhone(count)
}

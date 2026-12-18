// ============================================================
// Account copy, pinned: each line built with a value, word for word
// ============================================================
//
// account-copy.ts builds its lines from the device in hand and from counts.
// Each is written out here as it reads on a phone, an iPad and an Android
// tablet, and at the counts that pick each form, so a move of these words
// into messages modules (CONVENTIONS.md section 9) shows them unchanged.
// Written before that move and left as it is by it.

import { afterEach, describe, expect, it, vi } from 'vitest'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { ACCOUNT_OFFLINE, ACCOUNT_ROW, ACCOUNT_SIGNED_OUT, ACCOUNT_SIGNED_OUT_HERE, accountDeleted, accountPromises, DELETE_ACCOUNT, FILL_NOTE, fillLine, keepFact, keepGiftLine, SIGN_OUT_QUESTION, signInEverywhere, STORAGE_COPY, takesLine, takesStayHere, TWO_STEP, voiceprintAskBody, voiceprintAskTitle, voiceprintsKept, } from './account-copy'

const ANDROID_TABLET =
  'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'

function actAsTablet(): () => void {
  const agent = vi
    .spyOn(navigator, 'userAgent', 'get')
    .mockReturnValue(ANDROID_TABLET)
  return () => agent.mockRestore()
}

type Device = 'phone' | 'iPad' | 'tablet'

const ACT_AS: Record<Device, () => () => void> = {
  phone: () => () => undefined,
  iPad: actAsIpad,
  tablet: actAsTablet,
}

/** Every line that names the device, read now. */
function deviceLines(): Record<string, unknown> {
  return {
    promises: accountPromises(),
    signInEverywhere: signInEverywhere(),
    takesStayHere: takesStayHere(),
    keepFact: keepFact(),
    rowSub: ACCOUNT_ROW.signedOutSub,
    signedOut: ACCOUNT_SIGNED_OUT.body,
    offline: ACCOUNT_OFFLINE.body,
    signedOutHere: ACCOUNT_SIGNED_OUT_HERE.body,
    signOut: SIGN_OUT_QUESTION.text,
    twoStepOff: TWO_STEP.offSub,
    twoStepOn: TWO_STEP.onSub,
    fillLead: FILL_NOTE.lead,
    fillFailed: FILL_NOTE.failedBody,
    askBody: [
      voiceprintAskBody(1),
      voiceprintAskBody(2),
      voiceprintAskBody(12),
    ],
    guestGoes: DELETE_ACCOUNT.guestGoes,
    staysTitle: DELETE_ACCOUNT.staysTitle,
    staysSub: DELETE_ACCOUNT.stays.sub,
    deleted: accountDeleted(),
    clearTakes: STORAGE_COPY.clearTakes,
    clearAccount: STORAGE_COPY.clearVoiceprints.account,
    clearOnline: STORAGE_COPY.clearVoiceprints.online,
    clearPhoneOnly: STORAGE_COPY.clearVoiceprints.phoneOnly,
    takes: [takesLine(0), takesLine(1), takesLine(23)],
  }
}

const READS: Record<Device, Record<string, unknown>> = {
  phone: {
    promises: [
      'Your whole history, not only what this phone keeps',
      'On your next phone, and on the web',
      'Still yours if this phone is lost',
    ],
    signInEverywhere:
      'Use the same way on this phone, your next one and the web.',
    takesStayHere: 'Takes stay on this phone.',
    keepFact: 'Without an account, only this phone can open it.',
    rowSub: 'Practicing on this phone',
    signedOut: 'Everything you practice is kept on this phone.',
    offline:
      'You are still signed in on this phone; your practice here is safe.',
    signedOutHere:
      "Your account's history shows again when you sign in. Everything you practice is kept on this phone.",
    signOut:
      "Your practice stays on this phone. Sign in again any time to see your account's history.",
    twoStepOff: 'Turn it on from the web. This phone asks for the code.',
    twoStepOn: 'Change it from the web. This phone asks for the code.',
    fillLead: "Your account's history is on this phone now:",
    fillFailed: 'What this phone kept is still here.',
    askBody: [
      'A voiceprint made on this phone before signing in is not part of this account yet.',
      '2 voiceprints made on this phone before signing in are not part of this account yet.',
      '12 voiceprints made on this phone before signing in are not part of this account yet.',
    ],
    guestGoes: [
      'The account saved online for this phone',
      'The history and voiceprints kept in it',
      'Leaderboard entries and any unspent credits',
    ],
    staysTitle: 'What stays on this phone',
    staysSub: 'They stay, under a new identity for this phone.',
    deleted: 'Your account is deleted. Practice on this phone stays here.',
    clearTakes:
      'They are only on this phone, so they cannot come back. Your history and voiceprints stay.',
    clearAccount:
      'The copies on this phone go. Your account keeps the ones it holds.',
    clearOnline:
      'The copies on this phone go. Copies saved online with your history stay.',
    clearPhoneOnly:
      'They are only on this phone, so they cannot come back. Your history and takes stay.',
    takes: [
      '0 takes, only on this phone',
      '1 take, only on this phone',
      '23 takes, only on this phone',
    ],
  },
  iPad: {
    promises: [
      'Your whole history, not only what this iPad keeps',
      'On your next iPad, and on the web',
      'Still yours if this iPad is lost',
    ],
    signInEverywhere:
      'Use the same way on this iPad, your next one and the web.',
    takesStayHere: 'Takes stay on this iPad.',
    keepFact: 'Without an account, only this iPad can open it.',
    rowSub: 'Practicing on this iPad',
    signedOut: 'Everything you practice is kept on this iPad.',
    offline:
      'You are still signed in on this iPad; your practice here is safe.',
    signedOutHere:
      "Your account's history shows again when you sign in. Everything you practice is kept on this iPad.",
    signOut:
      "Your practice stays on this iPad. Sign in again any time to see your account's history.",
    twoStepOff: 'Turn it on from the web. This iPad asks for the code.',
    twoStepOn: 'Change it from the web. This iPad asks for the code.',
    fillLead: "Your account's history is on this iPad now:",
    fillFailed: 'What this iPad kept is still here.',
    askBody: [
      'A voiceprint made on this iPad before signing in is not part of this account yet.',
      '2 voiceprints made on this iPad before signing in are not part of this account yet.',
      '12 voiceprints made on this iPad before signing in are not part of this account yet.',
    ],
    guestGoes: [
      'The account saved online for this iPad',
      'The history and voiceprints kept in it',
      'Leaderboard entries and any unspent credits',
    ],
    staysTitle: 'What stays on this iPad',
    staysSub: 'They stay, under a new identity for this iPad.',
    deleted: 'Your account is deleted. Practice on this iPad stays here.',
    clearTakes:
      'They are only on this iPad, so they cannot come back. Your history and voiceprints stay.',
    clearAccount:
      'The copies on this iPad go. Your account keeps the ones it holds.',
    clearOnline:
      'The copies on this iPad go. Copies saved online with your history stay.',
    clearPhoneOnly:
      'They are only on this iPad, so they cannot come back. Your history and takes stay.',
    takes: [
      '0 takes, only on this iPad',
      '1 take, only on this iPad',
      '23 takes, only on this iPad',
    ],
  },
  tablet: {
    promises: [
      'Your whole history, not only what this tablet keeps',
      'On your next tablet, and on the web',
      'Still yours if this tablet is lost',
    ],
    signInEverywhere:
      'Use the same way on this tablet, your next one and the web.',
    takesStayHere: 'Takes stay on this tablet.',
    keepFact: 'Without an account, only this tablet can open it.',
    rowSub: 'Practicing on this tablet',
    signedOut: 'Everything you practice is kept on this tablet.',
    offline:
      'You are still signed in on this tablet; your practice here is safe.',
    signedOutHere:
      "Your account's history shows again when you sign in. Everything you practice is kept on this tablet.",
    signOut:
      "Your practice stays on this tablet. Sign in again any time to see your account's history.",
    twoStepOff: 'Turn it on from the web. This tablet asks for the code.',
    twoStepOn: 'Change it from the web. This tablet asks for the code.',
    fillLead: "Your account's history is on this tablet now:",
    fillFailed: 'What this tablet kept is still here.',
    askBody: [
      'A voiceprint made on this tablet before signing in is not part of this account yet.',
      '2 voiceprints made on this tablet before signing in are not part of this account yet.',
      '12 voiceprints made on this tablet before signing in are not part of this account yet.',
    ],
    guestGoes: [
      'The account saved online for this tablet',
      'The history and voiceprints kept in it',
      'Leaderboard entries and any unspent credits',
    ],
    staysTitle: 'What stays on this tablet',
    staysSub: 'They stay, under a new identity for this tablet.',
    deleted: 'Your account is deleted. Practice on this tablet stays here.',
    clearTakes:
      'They are only on this tablet, so they cannot come back. Your history and voiceprints stay.',
    clearAccount:
      'The copies on this tablet go. Your account keeps the ones it holds.',
    clearOnline:
      'The copies on this tablet go. Copies saved online with your history stay.',
    clearPhoneOnly:
      'They are only on this tablet, so they cannot come back. Your history and takes stay.',
    takes: [
      '0 takes, only on this tablet',
      '1 take, only on this tablet',
      '23 takes, only on this tablet',
    ],
  },
}

let restore: (() => void) | null = null

afterEach(() => {
  restore?.()
  restore = null
})

describe('the lines that name the device in hand', () => {
  it.each(['phone', 'iPad', 'tablet'] as const)(
    'read word for word on a %s',
    (device) => {
      restore = ACT_AS[device]()

      expect(deviceLines()).toEqual(READS[device])
    },
  )
})

describe('the lines built from a count', () => {
  it("says Keep's launch gift with one song, with several, and with its last day or none", () => {
    expect([
      keepGiftLine(1, null),
      keepGiftLine(1, '1 January'),
      keepGiftLine(2, null),
      keepGiftLine(5, '31 March'),
    ]).toEqual([
      'Launch gift for new accounts: 1 more song',
      'Launch gift for new accounts: 1 more song, until 1 January',
      'Launch gift for new accounts: 2 more songs',
      'Launch gift for new accounts: 5 more songs, until 31 March',
    ])
  })

  it('says what reached the account after a sign-in, nothing, one of each or many', () => {
    expect([
      fillLine(0, 0),
      fillLine(1, 0),
      fillLine(0, 1),
      fillLine(1, 1),
      fillLine(38, 2),
      fillLine(2, 38),
    ]).toEqual([
      'no runs or voiceprints yet.',
      '1 run and 0 voiceprints.',
      '0 runs and 1 voiceprint.',
      '1 run and 1 voiceprint.',
      '38 runs and 2 voiceprints.',
      '2 runs and 38 voiceprints.',
    ])
  })

  it('asks after one voiceprint, or several, and says how many were kept', () => {
    expect([
      voiceprintAskTitle(1),
      voiceprintAskTitle(2),
      voiceprintAskTitle(9),
    ]).toEqual([
      'Keep this voiceprint on your account?',
      'Keep these voiceprints on your account?',
      'Keep these voiceprints on your account?',
    ])
    expect([
      voiceprintsKept(1),
      voiceprintsKept(2),
      voiceprintsKept(7),
    ]).toEqual([
      'Voiceprint saved to your account.',
      '2 voiceprints saved to your account.',
      '7 voiceprints saved to your account.',
    ])
  })
})

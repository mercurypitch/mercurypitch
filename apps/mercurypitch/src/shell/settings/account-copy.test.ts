// ============================================================
// Account copy names the device in hand: a phone, or an iPad
// ============================================================
//
// Every line here that says where the practice is kept said "this phone",
// and the app runs on an iPad too (TestFlight 0.7.1). The lines are read
// when they are shown, so the same module says either.

import { afterEach, describe, expect, it, vi } from 'vitest'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { ONBOARDING_COPY } from '../../onboarding/onboarding-copy'
import { SLIDE_MAX_SEC } from '../../onboarding/range-take'
import { ACCOUNT_OFFLINE, ACCOUNT_ROW, ACCOUNT_SIGNED_OUT, ACCOUNT_SIGNED_OUT_HERE, accountDeleted, accountPromises, DELETE_ACCOUNT, FILL_NOTE, KEEP, keepFact, keepGiftLine, SIGN_OUT_QUESTION, signInEverywhere, STORAGE_COPY, takesLine, takesStayHere, TWO_STEP, } from './account-copy'

/** Every line in the module that names where the practice is kept. */
function deviceLines(): string[] {
  // The first promise, the history, is kept online: it names no device.
  const [, nextDevice, lostDevice] = accountPromises()
  return [
    nextDevice,
    lostDevice,
    signInEverywhere(),
    takesStayHere(),
    ACCOUNT_ROW.signedOutSub,
    ACCOUNT_SIGNED_OUT.body,
    ACCOUNT_OFFLINE.body,
    ACCOUNT_SIGNED_OUT_HERE.body,
    SIGN_OUT_QUESTION.text,
    TWO_STEP.offSub,
    TWO_STEP.onSub,
    FILL_NOTE.lead,
    FILL_NOTE.failedBody,
    DELETE_ACCOUNT.staysTitle,
    DELETE_ACCOUNT.stays.sub,
    accountDeleted(),
    keepFact(),
    STORAGE_COPY.clearTakes,
    STORAGE_COPY.clearVoiceprints.account,
    STORAGE_COPY.clearVoiceprints.online,
    STORAGE_COPY.clearVoiceprints.phoneOnly,
    takesLine(23),
  ]
}

describe('account copy', () => {
  let restore: (() => void) | null = null
  afterEach(() => {
    restore?.()
    restore = null
  })

  it("says Keep's fact line in the plan's words, and its gift line for new accounts only (S7b §3.5, E6)", () => {
    expect(keepFact()).toBe('Without an account, only this phone can open it.')
    expect(keepGiftLine(5, '1 January')).toBe(
      'Launch gift for new accounts: 5 more songs, until 1 January',
    )
    expect(keepGiftLine(1, '1 January')).toBe(
      'Launch gift for new accounts: 1 more song, until 1 January',
    )
    expect(keepGiftLine(5, null)).toBe(
      'Launch gift for new accounts: 5 more songs',
    )
  })

  it("says Keep's free song, and in one sentence of the small print that it needs a confirmed email: the server gives the month's song to no other account", () => {
    expect(KEEP.freeSong).toBe('1 free karaoke song every month')
    expect(KEEP.freeSongEmail).toBe(
      'The free song is yours once your email is confirmed.',
    )
  })

  // One task, one number: the onboarding's own question before its range is
  // skipped says 20 seconds, so Keep's row says the same, never a second
  // figure for it.
  it("says the range takes about 20 seconds, the number the onboarding's question gives", () => {
    const time = (line: string): string | undefined =>
      /\d+ seconds/u.exec(line)?.[0]

    expect(KEEP.findRange).toBe('Find your range first. About 20 seconds.')
    expect(time(KEEP.findRange)).toBe(time(ONBOARDING_COPY.skipAsk.body))
    expect(SLIDE_MAX_SEC * 2).toBeLessThan(20)
  })

  it('says "this phone" on a phone, as it always has', () => {
    expect(accountPromises()).toEqual([
      'Your practice history, kept online',
      'On your next phone, and on the web',
      'Still yours if this phone is lost',
    ])
    expect(ACCOUNT_ROW.signedOutSub).toBe('Practicing on this phone')
    expect(takesLine(23)).toBe('23 takes, only on this phone')
  })

  it('names the iPad in every line that says where the practice is kept', () => {
    restore = actAsIpad()

    expect(ACCOUNT_ROW.signedOutSub).toBe('Practicing on this iPad')
    expect(TWO_STEP.offSub).toBe(
      'Turn it on from the web. This iPad asks for the code.',
    )
    expect(FILL_NOTE.lead).toBe("Your account's history is on this iPad now:")
    // The takes were kept by whichever device recorded them, so this line
    // names no device: "the iPad that kept them" is wrong on an iPad.
    expect(FILL_NOTE.takes).toBe('Takes stay on the device that kept them.')
    expect(STORAGE_COPY.clearTakes).toBe(
      'They are only on this iPad, so they cannot come back. Your history and voiceprints stay.',
    )
    for (const line of deviceLines()) {
      expect(line).toMatch(/\biPad\b/u)
      expect(line).not.toMatch(/\bphones?\b/iu)
    }
  })

  // A device with no account still gets an anonymous identity the moment
  // something asks for one (the Keep offer does as it opens, in a build that
  // sells Cloud), and settings sync then writes practice to it. So neither
  // line may say the practice is on this device "only": that was untrue.
  const ANDROID_TABLET =
    'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
  it.each([
    ['phone', (): (() => void) => () => undefined],
    ['iPad', actAsIpad],
    [
      'tablet',
      (): (() => void) => {
        const agent = vi
          .spyOn(navigator, 'userAgent', 'get')
          .mockReturnValue(ANDROID_TABLET)
        return () => agent.mockRestore()
      },
    ],
  ])(
    'never says practice without an account is on this %s only',
    (noun, actAs) => {
      restore = actAs()

      for (const line of [keepFact(), ACCOUNT_ROW.signedOutSub]) {
        expect(line).toContain(`this ${noun}`)
        expect(line).not.toMatch(/\bthis \S+ only\b|\bonly on this\b/u)
      }
    },
  )
})

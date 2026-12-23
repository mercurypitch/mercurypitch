// ============================================================
// The words the shell hands to the calls on our servers
// ============================================================
//
// In English they change nothing: what a failure or a notice says is the
// English it came with. In another language they are the app's lines, and
// they are gone once the shell is. The one thing they say in English is the
// first launch's: with no network, what still works.

import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiDeadlineError, fetchWithDeadline, resetApiUnreachableNoticeForTests, } from '@/db/api-fetch'
import { AccountError, accountNotice } from '@/lib/account-error'
import { ACCOUNT_ERRORS } from '@/lib/account-errors.messages'
import { setAppLocale } from '@/lib/i18n/locale'
import { resetLocaleForTests, withLocale } from '@/lib/i18n/testing'
import { failureLine, NO_ANSWER_TEXT } from '@/lib/no-answer-copy'
import { notifications, setNotifications } from '@/stores/notifications-store'
import { ALLEY_COPY } from '../alley/alley-copy'
import { markWelcomeSeen, resetWelcome } from '../alley/alley-welcome'
import { installServerWords } from './server-words'

const inPseudo = (read: () => string): string => withLocale('en-XA', read)
const source = (path: string): string =>
  readFileSync(new URL(path, import.meta.url), 'utf8')

const DEADLINE = new ApiDeadlineError('https://api.test/api/auth/me', 8000)
const REFUSED = new AccountError('Unauthorized', {
  own: 'deleteFailed',
  status: 401,
})

/** The notice of a call that found no server. */
async function unreachable(): Promise<string | undefined> {
  vi.stubGlobal('fetch', async () => {
    throw new TypeError('Failed to fetch')
  })
  await fetchWithDeadline('https://api.test/api/auth/me').catch(() => undefined)
  return notifications().at(-1)?.message
}

let release: () => void = () => undefined

beforeEach(() => {
  setNotifications([])
  resetApiUnreachableNoticeForTests()
  resetWelcome()
  release = installServerWords()
})

afterEach(() => {
  release()
  resetWelcome()
  setNotifications([])
  resetApiUnreachableNoticeForTests()
  resetLocaleForTests()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('in English', () => {
  it('leaves a failure and a notice the English they came with', () => {
    expect(failureLine(REFUSED)).toBe('Unauthorized')
    expect(failureLine(DEADLINE)).toBe(NO_ANSWER_TEXT)
    expect(accountNotice('sessionEnded', 'The English.')).toBe('The English.')
  })

  it('says our servers are out of reach as it always did', async () => {
    markWelcomeSeen()

    await expect(unreachable()).resolves.toBe(ACCOUNT_ERRORS.unreachable)
  })

  it('says what still works on a first launch with no network', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)

    await expect(unreachable()).resolves.toBe(ALLEY_COPY.offline)
  })
})

describe('in another language', () => {
  beforeEach(() => {
    setAppLocale('en-XA')
  })

  it("has the app's line for each", async () => {
    markWelcomeSeen()

    expect(failureLine(REFUSED)).toBe(
      inPseudo(() => ACCOUNT_ERRORS.deleteFailed({ status: 401 })),
    )
    expect(accountNotice('sessionEnded', 'The English.')).toBe(
      inPseudo(() => ACCOUNT_ERRORS.sessionEnded),
    )
    await expect(unreachable()).resolves.toBe(
      inPseudo(() => ACCOUNT_ERRORS.unreachable),
    )
  })

  it('still says what works on a first launch with no network', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)

    await expect(unreachable()).resolves.toBe(
      inPseudo(() => ALLEY_COPY.offline),
    )
  })

  it('has none once the shell is gone', async () => {
    markWelcomeSeen()
    release()

    expect(failureLine(REFUSED)).toBe('Unauthorized')
    expect(accountNotice('sessionEnded', 'The English.')).toBe('The English.')
    await expect(unreachable()).resolves.toBe(
      withLocale('en', () => ACCOUNT_ERRORS.unreachable),
    )
  })
})

describe('the shell', () => {
  // No test draws the whole shell, so what it installs is read in its source.
  it('hands the words in for as long as it is up', () => {
    expect(source('./NativeShell.tsx')).toMatch(
      /^ *onCleanup\(installServerWords\(\)\)$/mu,
    )
  })
})

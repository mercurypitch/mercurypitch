// ============================================================
// Why somebody is back from Google and not signed in, in words
// ============================================================

import { describe, expect, it } from 'vitest'
import { loadLocale } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import { sayAccountNotices } from './account-error'
import { googleReturnLine } from './google-return-line'

/** What auth-service.ts says of each code, in English. */
const ENGLISH = {
  expired_state: 'that sign-in link expired. Please try signing in again.',
  unstarted_return:
    "that sign-in didn't start in this browser, so it wasn't used. Sign in again from here.",
  account_suspended:
    'This account is suspended. Contact support if you believe this is a mistake.',
  server_error: 'server_error',
} as const

const back = (code: string, error: string = code): string =>
  googleReturnLine({ ok: false, code, error })

describe('the notice for a Google sign-in that came back with an error', () => {
  it('says in English what the service says, behind one beginning', () => {
    for (const [code, error] of Object.entries(ENGLISH)) {
      expect(back(code, error)).toBe(`Google sign-in failed: ${error}`)
    }
  })

  it('takes a Cancel at Google for a choice', () => {
    expect(back('access_denied')).toBe('Google sign-in was canceled.')
  })

  it('leaves no English in another language but a code nobody knows', async () => {
    const release = sayAccountNotices(() => 'Dieses Konto ist gesperrt.')
    await loadLocale('de')
    setAppLocale('de')

    const lines = Object.entries(ENGLISH).map(([code, error]) =>
      back(code, error),
    )
    release()

    expect(lines[0]).toMatch(/^Die Anmeldung mit Google .+abgelaufen/u)
    expect(lines[1]).toMatch(/^Diese Anmeldung mit Google .+Browser/u)
    expect(lines[2]).toBe(
      'Die Anmeldung mit Google hat nicht geklappt: Dieses Konto ist gesperrt.',
    )
    expect(lines[3]).toMatch(/: server_error$/u)
    expect(back('access_denied')).toMatch(/abgebrochen\.$/u)
  })
})

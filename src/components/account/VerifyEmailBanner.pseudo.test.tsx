// ============================================================
// The confirm-your-email nudge in the pseudo-language
// ============================================================
//
// Its line, Resend with Sending… and Sent, the X's name and tip, and each
// note it leaves at the bottom of the screen come through the language
// layer (verify-email.messages.ts), so a page in the pseudo-language shows
// none of them in plain English. What it still shows, named where it is
// asserted: the address, which is the singer's. The line is one message
// drawn around the address, so it is swept whole
// (src/tests/helpers/pseudo-rich.ts).

import { cleanup, render, waitFor } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setAppLocale } from '@/lib/i18n/locale'
import { resetLocaleForTests } from '@/lib/i18n/testing'
import { plainEnglishAcross } from '@/tests/helpers/pseudo-rich'

const stand = vi.hoisted(() => ({
  result: null as { ok: boolean; error?: string } | null,
  resend: vi.fn(),
  notify: vi.fn(),
}))

vi.mock('@/db/services/auth-service', () => ({
  authStamp: () => 0,
  hasValidToken: () => true,
  fetchMe: vi.fn(async () => ({
    user: {
      authProvider: 'password',
      email: 'singer@example.test',
      emailVerified: false,
    },
  })),
  resendVerificationEmail: stand.resend,
  takeEmailVerifyResult: () => stand.result,
}))
vi.mock('@/stores/notifications-store', () => ({
  showNotification: stand.notify,
}))
// No launch gift to claim: the note is the nudge's own.
vi.mock('@/stores/launch-gift-store', () => ({
  confirmedGiftMessage: async () => null,
}))

const { VerifyEmailBanner } = await import('./VerifyEmailBanner')

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** The address the link went to: the singer's own. */
const ADDRESS = 'singer@example.test'

async function settle(): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
}

beforeEach(() => {
  stand.result = null
  stand.resend.mockReset()
  stand.notify.mockReset()
  sessionStorage.clear()
  setAppLocale('en-XA')
})

afterEach(() => {
  cleanup()
  resetLocaleForTests()
})

async function open(): Promise<HTMLElement> {
  const { queryByTestId } = render(() => <VerifyEmailBanner />)
  await waitFor(() =>
    expect(queryByTestId('verify-email-banner')).not.toBeNull(),
  )
  const banner = queryByTestId('verify-email-banner')
  if (banner === null) throw new Error('the nudge?')
  return banner
}

describe('the nudge in the pseudo-language', () => {
  it("says its line, Resend and the X in the layer's words, but the address", async () => {
    const banner = await open()

    expect(plainEnglishAcross(banner, 'p', { names: [ADDRESS] })).toEqual([])
  })

  it("says Sending… and Sent in the layer's words", async () => {
    let sent = (): void => undefined
    stand.resend.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          sent = resolve
        }),
    )
    const banner = await open()

    banner.querySelector<HTMLButtonElement>('button')?.click()
    await settle()
    expect(banner.querySelector('button')?.textContent).toMatch(PSEUDO)

    sent()
    await settle()
    expect(plainEnglishAcross(banner, 'p', { names: [ADDRESS] })).toEqual([])
  })

  it("says a failed Resend in the layer's words", async () => {
    stand.resend.mockRejectedValue('no words')
    const banner = await open()

    banner.querySelector<HTMLButtonElement>('button')?.click()
    await settle()

    expect(stand.notify).toHaveBeenCalledWith(
      expect.stringMatching(PSEUDO),
      'error',
    )
  })

  it.each([{ ok: true }, { ok: false, error: 'expired' }, { ok: false }])(
    "says what the link did in the layer's words, for %o",
    async (result) => {
      stand.result = result

      await open()
      await settle()

      expect(stand.notify).toHaveBeenCalledWith(
        expect.stringMatching(PSEUDO),
        expect.any(String),
      )
    },
  )
})

// ============================================================
// The reset page in the pseudo-language: nothing left in plain English
// ============================================================
//
// Each of its views, the checking, the dead link, the new password, the
// done, the request and the sent, with their titles, lines, field labels,
// hints, buttons and the round button's name, and the errors the page
// writes itself, come through the language layer
// (reset-password.messages.ts), so a page in the pseudo-language shows
// none of them in plain English. What it still shows, each named where it
// is asserted: the app's name over the page, as written; the address the
// singer typed; and the password's requirements, which are
// PasswordRequirements.tsx's (src/lib/password-policy.ts). The sent line is
// one message drawn around the address, so it is swept whole
// (src/tests/helpers/pseudo-rich.ts).

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setAppLocale } from '@/lib/i18n/locale'
import { resetLocaleForTests } from '@/lib/i18n/testing'
import { PASSWORD_REQUIREMENTS } from '@/lib/password-policy'
import { plainEnglishAcross } from '@/tests/helpers/pseudo-rich'

const stand = vi.hoisted(() => ({
  check: vi.fn(),
  reset: vi.fn(),
  request: vi.fn(),
}))

vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  checkResetToken: stand.check,
  resetPassword: stand.reset,
  requestPasswordReset: stand.request,
}))
vi.mock('@/stores/ui-store', () => ({ openAuthModal: vi.fn() }))

const { ResetPasswordPage } = await import('./ResetPasswordPage')

/** The app's name over the page: a name, as written. */
const WORDMARK = ['Mercury', 'Pitch']

/** The requirements under the new password: PasswordRequirements.tsx's. */
const REQUIREMENTS = PASSWORD_REQUIREMENTS.map(({ label }) => label)

const ADDRESS = 'singer@example.test'

function page(): HTMLElement {
  return screen.getByTestId('reset-password-page')
}

function form(): HTMLFormElement {
  const found = screen.getByTestId('reset-submit').closest('form')
  if (found == null) throw new Error('no form around the button')
  return found
}

function left(): string[] {
  return plainEnglishAcross(page(), 'p', {
    names: [...WORDMARK, ...REQUIREMENTS, ADDRESS],
  })
}

async function settle(): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
}

beforeEach(() => {
  stand.check.mockReset()
  stand.reset.mockReset()
  stand.request.mockReset()
  setAppLocale('en-XA')
})

afterEach(() => {
  cleanup()
  resetLocaleForTests()
})

describe('the reset page in the pseudo-language', () => {
  it("checks a link in the layer's words, but the app's name", () => {
    stand.check.mockReturnValue(new Promise(() => undefined))

    render(() => <ResetPasswordPage token="t-1" onClose={vi.fn()} />)

    expect(left()).toEqual([])
  })

  it("says a dead link in the layer's words", async () => {
    stand.check.mockResolvedValue(false)

    render(() => <ResetPasswordPage token="t-1" onClose={vi.fn()} />)
    await settle()

    expect(screen.queryByTestId('reset-invalid')).not.toBeNull()
    expect(left()).toEqual([])
  })

  it("asks for a new password, and says its own errors, in the layer's words, but the requirements", async () => {
    stand.check.mockResolvedValue(true)
    render(() => <ResetPasswordPage token="t-1" onClose={vi.fn()} />)
    await settle()
    expect(left()).toEqual([])

    // Sent as the form's submit, past the browser's own check of the empty
    // fields, so the page's own errors show.
    fireEvent.input(screen.getByTestId('reset-password-input'), {
      target: { value: 'short' },
    })
    fireEvent.submit(form())
    expect(screen.getByTestId('reset-error').textContent).toMatch(/^⟦.*⟧$/su)

    fireEvent.input(screen.getByTestId('reset-password-input'), {
      target: { value: 'longer-password-1' },
    })
    fireEvent.input(screen.getByTestId('reset-confirm-input'), {
      target: { value: 'longer-password-2' },
    })
    fireEvent.submit(form())
    expect(screen.getByTestId('reset-error').textContent).toMatch(/^⟦.*⟧$/su)
    expect(left()).toEqual([])
  })

  it("says Saving… and the done view in the layer's words", async () => {
    let done = (): void => undefined
    stand.check.mockResolvedValue(true)
    stand.reset.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          done = resolve
        }),
    )
    render(() => <ResetPasswordPage token="t-1" onClose={vi.fn()} />)
    await settle()

    for (const id of ['reset-password-input', 'reset-confirm-input']) {
      fireEvent.input(screen.getByTestId(id), {
        target: { value: 'longer-password-1' },
      })
    }
    fireEvent.click(screen.getByTestId('reset-submit'))
    await settle()
    expect(screen.getByTestId('reset-submit').textContent).toMatch(/^⟦.*⟧$/su)

    done()
    await settle()
    expect(screen.queryByTestId('reset-done')).not.toBeNull()
    expect(left()).toEqual([])
  })

  it("asks for a link, says Sending…, then where it went, in the layer's words, but the address", async () => {
    let sent = (): void => undefined
    stand.request.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          sent = resolve
        }),
    )
    render(() => <ResetPasswordPage token={null} onClose={vi.fn()} />)
    expect(left()).toEqual([])

    fireEvent.input(screen.getByTestId('reset-email-input'), {
      target: { value: ADDRESS },
    })
    fireEvent.click(screen.getByTestId('reset-request-submit'))
    await settle()
    expect(screen.getByTestId('reset-request-submit').textContent).toMatch(
      /^⟦.*⟧$/su,
    )

    sent()
    await settle()
    expect(screen.queryByTestId('reset-request-sent')).not.toBeNull()
    expect(left()).toEqual([])
  })
})

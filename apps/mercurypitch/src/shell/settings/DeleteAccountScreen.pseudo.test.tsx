// ============================================================
// Deleting the account in the pseudo-language: nothing left in plain English
// ============================================================
//
// What goes and what stays, the Apple line, the way to do it on the web,
// the button and its Deleting…, the question it asks once, a failure that
// came with no words of its own, and the line on Settings after come
// through the language layer (delete-account.messages.ts), so a page in the
// pseudo-language shows none of them in plain English. The question's
// Cancel is the Settings alert's (SettingsAlert.tsx), through the layer
// too. This suite runs as a build without Mercury Pitch Cloud, whose own
// group on this screen is DeleteAccountCloud.tsx's.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthService from '@/db/services/auth-service'
import { deleteAccount } from '@/db/services/auth-service'
import { setAppLocale } from '@/lib/i18n/locale'
import { resetLocaleForTests } from '@/lib/i18n/testing'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { resetRunShell } from '../run-shell-store'
import { accountDeleted, DELETE_ACCOUNT, DELETE_QUESTION } from './account-copy'
import { DeleteAccountScreen } from './DeleteAccountScreen'
import { confirmSettingsAlert, resetSettingsAlert } from './settings-alert'
import { SettingsAlert } from './SettingsAlert'

const stand = vi.hoisted(() => ({
  provider: 'apple',
  signedIn: true,
}))

vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<typeof AuthService>()),
  deleteAccount: vi.fn(),
}))
vi.mock('./app-restart', () => ({ restartApp: vi.fn() }))
vi.mock('./account-state', () => ({
  accountCard: () => ({
    id: 'user-1',
    name: 'Alex',
    email: 'singer@example.test',
    provider: stand.provider,
    newsletter: false,
  }),
  accountProviderLine: () => '',
  accountSignedIn: () => stand.signedIn,
  forgetAccountCard: vi.fn(),
}))

const deleteMock = vi.mocked(deleteAccount)

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

let view: RenderedShell | null = null

function q(testId: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-testid="${testId}"]`)
}

function screen(): HTMLElement {
  const found = q('delete-account-screen')
  if (found === null) throw new Error('the Delete account screen?')
  return found
}

async function settle(): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
}

function open(): void {
  view = renderShell(() => (
    <>
      <DeleteAccountScreen />
      <SettingsAlert />
    </>
  ))
}

beforeEach(() => {
  stand.provider = 'apple'
  stand.signedIn = true
  deleteMock.mockReset()
  resetSettingsAlert()
  resetRunShell()
  setAppLocale('en-XA')
})

afterEach(() => {
  view?.unmount()
  view = null
  resetSettingsAlert()
  resetRunShell()
  resetLocaleForTests()
})

describe('the Delete account screen in the pseudo-language', () => {
  it("names what goes and what stays for an Apple account in the layer's words", () => {
    open()

    expect(
      screen().querySelector('[data-settings-row="delete-goes-apple"]'),
    ).not.toBeNull()
    expect(plainEnglish(screen())).toEqual([])
  })

  it("names a guest's losses in the layer's words", () => {
    stand.signedIn = false
    stand.provider = 'anonymous'

    open()

    expect(plainEnglish(screen())).toEqual([])
  })

  it("asks once in the layer's words, and says Deleting… in them", async () => {
    let fail = (_reason: unknown): void => undefined
    deleteMock.mockImplementation(
      () =>
        new Promise<never>((_resolve, reject) => {
          fail = reject
        }),
    )
    open()

    q('delete-account-start')?.click()
    const alert = document.querySelector('[role="alertdialog"]')
    if (alert === null) throw new Error('the question?')
    // Cancel is the Settings alert's own word (SettingsAlert.tsx).
    expect(plainEnglish(alert)).toEqual([])

    confirmSettingsAlert()
    await settle()
    expect(q('delete-account-start')?.textContent).toMatch(PSEUDO)

    // A failure with no words of its own: the screen's.
    fail('no words')
    await settle()
    expect(q('delete-account-error')?.textContent).toMatch(PSEUDO)
    expect(plainEnglish(screen())).toEqual([])
  })
})

describe("deleting's lines in the pseudo-language", () => {
  it('says each through the layer, on a phone and on an iPad', () => {
    const lines = (): string[] => [
      DELETE_ACCOUNT.lead,
      DELETE_ACCOUNT.goesTitle,
      ...DELETE_ACCOUNT.goes,
      ...DELETE_ACCOUNT.guestGoes,
      DELETE_ACCOUNT.apple.label,
      DELETE_ACCOUNT.apple.sub,
      DELETE_ACCOUNT.staysTitle,
      DELETE_ACCOUNT.stays.label,
      DELETE_ACCOUNT.stays.sub,
      DELETE_ACCOUNT.elsewhere,
      DELETE_ACCOUNT.button,
      DELETE_QUESTION.title,
      DELETE_QUESTION.text,
      DELETE_QUESTION.confirm,
      accountDeleted(),
    ]

    for (const line of lines()) expect(line).toMatch(PSEUDO)
    const restore = actAsIpad()
    try {
      for (const line of lines()) expect(line).toMatch(PSEUDO)
    } finally {
      restore()
    }
  })
})

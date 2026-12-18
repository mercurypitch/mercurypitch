// ============================================================
// The Account screens in the pseudo-language: nothing left in plain English
// ============================================================
//
// The Account screen with no account and signed in, the account's own
// settings, the notes over its card, the question before signing out, the
// screen that changes the account's name, the notes each of them leaves at
// the bottom of the screen, and the lines other screens read from
// account-copy.ts come through the language layer (account.messages.ts),
// so a page in the pseudo-language shows none of them in plain English.
// What it still shows, each named where it is asserted: the account's name
// and address, which are the singer's. The question's Cancel is the
// Settings alert's (SettingsAlert.tsx), through the layer too. The note
// after signing in says two counts inside its line, each a message of its
// own, so the sweep is the one that reads a message within a message
// (src/tests/helpers/pseudo-sweep.ts).

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthMeService from '@/db/services/auth-me-service'
import { readMe } from '@/db/services/auth-me-service'
import type * as AuthService from '@/db/services/auth-service'
import type { AuthSession } from '@/db/services/auth-sessions-service'
import { setAuthToken } from '@/db/services/user-service'
import { setAppLocale } from '@/lib/i18n/locale'
import { resetLocaleForTests } from '@/lib/i18n/testing'
import { actAsIpad } from '@/tests/helpers/ipad-navigator'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import { accountLine } from '../more-lines'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { resetRunShell } from '../run-shell-store'
import type * as AccountActions from './account-actions'
import { ACCOUNT_OFFLINE, ACCOUNT_ROW, ACCOUNT_SIGNED_OUT, ACCOUNT_SIGNED_OUT_HERE, accountPromises, FILL_NOTE, fillLine, SIGN_OUT_QUESTION, STORAGE_COPY, takesLine, takesStayHere, TWO_STEP, } from './account-copy'
import type * as AccountFillModule from './account-fill'
import { loadAccountFill, markAccountFillDue } from './account-fill'
import { accountDisplayName, providerLine, refreshAccount, resetAccountState, } from './account-state'
import { AccountNameScreen } from './AccountNameScreen'
import { AccountScreen, devicesLine } from './AccountScreen'
import { confirmSettingsAlert, resetSettingsAlert } from './settings-alert'
import { SettingsAlert } from './SettingsAlert'

const stand = vi.hoisted(() => ({
  signedOutHere: false,
  notify: vi.fn(),
  copy: vi.fn(),
  twofa: vi.fn(),
  sessions: vi.fn(),
  news: vi.fn(),
  grant: vi.fn(),
  revoke: vi.fn(),
  logout: vi.fn(),
  saveName: vi.fn(),
}))

vi.mock('@/db/services/auth-me-service', async (importOriginal) => ({
  ...(await importOriginal<typeof AuthMeService>()),
  readMe: vi.fn(),
}))
vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<typeof AuthService>()),
  logout: stand.logout,
  needsSignIn: () => stand.signedOutHere,
}))
vi.mock('@/db/services/auth-mfa-service', () => ({
  fetchTwofaStatus: stand.twofa,
}))
vi.mock('@/db/services/auth-sessions-service', () => ({
  fetchSessions: stand.sessions,
}))
vi.mock('@/db/services/newsletter-service', () => ({
  setNewsletterOptIn: stand.news,
}))
vi.mock('@/features/challenges/board-consent', () => ({
  grantBoardConsent: stand.grant,
  revokeBoardConsent: stand.revoke,
}))
vi.mock('@/stores/notifications-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  showNotification: stand.notify,
}))
vi.mock('./copy-text', () => ({ copyText: stand.copy }))
vi.mock('./account-fill', async (importOriginal) => ({
  ...(await importOriginal<typeof AccountFillModule>()),
  loadAccountFill: vi.fn(),
}))
vi.mock('./account-actions', async (importOriginal) => ({
  ...(await importOriginal<typeof AccountActions>()),
  saveAccountName: stand.saveName,
}))

const readMeMock = vi.mocked(readMe)
const fillMock = vi.mocked(loadAccountFill)

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** An address Apple made up for the singer: theirs, in every language. */
const RELAY = 'q7mz2kx4pd@privaterelay.appleid.com'

const ANDROID_TABLET =
  'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'

function actAsTablet(): () => void {
  const agent = vi
    .spyOn(navigator, 'userAgent', 'get')
    .mockReturnValue(ANDROID_TABLET)
  return () => agent.mockRestore()
}

const DEVICES = {
  phone: () => () => undefined,
  iPad: actAsIpad,
  tablet: actAsTablet,
} as const

function token(provider: string): string {
  const body = btoa(
    JSON.stringify({
      sub: 'user-1',
      provider,
      exp: Math.floor(Date.now() / 1000) + 3600,
    }),
  )
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
  return `header.${body}.signature`
}

function account(provider: 'apple' | 'google', email: string, name = 'Alex') {
  return {
    status: 'ok' as const,
    me: {
      user: {
        id: 'user-1',
        createdAt: '',
        updatedAt: '',
        authProvider: provider,
        email,
        emailVerified: true,
        lastLoginAt: null,
        isTestAccount: false,
        testAccountExpiresAt: null,
        newsletterOptIn: false,
      },
      profile: { displayName: name, leaderboardOptIn: false },
    },
  }
}

function session(id: string, current: boolean): AuthSession {
  return {
    id,
    provider: 'apple',
    label: current ? 'Safari on iPhone' : 'Chrome on Mac',
    ip: null,
    createdAt: '2026-09-01T10:00:00Z',
    lastSeenAt: '2026-09-20T10:00:00Z',
    current,
  }
}

let view: RenderedShell | null = null

function q(testId: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-testid="${testId}"]`)
}

function screen(testId = 'account-screen'): HTMLElement {
  const found = q(testId)
  if (found === null) throw new Error(`${testId}?`)
  return found
}

async function settle(): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
  }
}

/** The Account screen, with the Settings alert it asks its question in. */
async function open(): Promise<void> {
  view = renderShell(() => (
    <>
      <AccountScreen />
      <SettingsAlert />
    </>
  ))
  await settle()
}

/** Signed in as Alex with Apple, at an address Apple made up. */
async function openSignedIn(): Promise<void> {
  setAuthToken(token('apple'))
  readMeMock.mockResolvedValue(account('apple', RELAY))
  await open()
}

/** Every note the screens left at the bottom of the screen, as said. */
function notes(): string[] {
  return stand.notify.mock.calls.map(([said]) => String(said))
}

beforeEach(() => {
  for (const fn of Object.values(stand)) {
    if (typeof fn === 'function') fn.mockReset()
  }
  stand.signedOutHere = false
  localStorage.clear()
  setAuthToken(null)
  resetAccountState()
  resetRunShell()
  resetSettingsAlert()
  readMeMock.mockReset()
  fillMock.mockReset()
  stand.twofa.mockResolvedValue({
    enabled: false,
    recoveryCodesLeft: 0,
    available: true,
  })
  stand.sessions.mockResolvedValue([
    session('s-1', true),
    session('s-2', false),
  ])
  stand.news.mockResolvedValue(undefined)
  stand.grant.mockResolvedValue(true)
  stand.revoke.mockResolvedValue(true)
  stand.copy.mockResolvedValue(true)
  // The real sign-out, as far as these screens see it: the phone remembers
  // an account signed out here, then the token goes.
  stand.logout.mockImplementation(() => {
    stand.signedOutHere = true
    setAuthToken(null)
  })
  setAppLocale('en-XA')
})

afterEach(() => {
  view?.unmount()
  view = null
  setAuthToken(null)
  resetAccountState()
  resetRunShell()
  resetSettingsAlert()
  resetLocaleForTests()
})

describe('the Account screen in the pseudo-language', () => {
  it("says what an account adds, with no account, in the layer's words", async () => {
    await open()

    expect(plainEnglish(screen())).toEqual([])
    expect(
      screen().querySelector('section')?.getAttribute('aria-label'),
    ).toMatch(PSEUDO)
  })

  it("says the card after signing out here in the layer's words", async () => {
    stand.signedOutHere = true

    await open()

    expect(plainEnglish(screen())).toEqual([])
    expect(
      screen().querySelector('[data-account-card="none"] strong')?.textContent,
    ).toBe(ACCOUNT_SIGNED_OUT_HERE.title)
  })

  it("says who is signed in, how, and the account's settings in the layer's words, but the singer's name and address", async () => {
    await openSignedIn()

    // The account's name and the address Apple made: the singer's own.
    expect(plainEnglish(screen(), { names: ['Alex', RELAY] })).toEqual([])
    expect(q('account-relay-note')?.textContent).toMatch(PSEUDO)
    for (const testId of ['account-news', 'account-boards']) {
      expect(q(testId)?.getAttribute('aria-label')).toMatch(PSEUDO)
    }
  })

  it("says two-step sign-in when it is on, and a phone alone, in the layer's words", async () => {
    stand.twofa.mockResolvedValue({
      enabled: true,
      recoveryCodesLeft: 8,
      available: true,
    })
    stand.sessions.mockResolvedValue([session('s-1', true)])

    await openSignedIn()

    expect(plainEnglish(screen(), { names: ['Alex', RELAY] })).toEqual([])
  })

  it("says an account that cannot be reached, and Try again, in the layer's words", async () => {
    setAuthToken(token('google'))
    readMeMock.mockResolvedValue({ status: 'unreachable' })

    await open()

    expect(q('account-offline')).not.toBeNull()
    // No card kept yet: the account's stand-in name and how it signs in.
    expect(plainEnglish(screen())).toEqual([])
    expect(q('account-retry')?.textContent).toMatch(PSEUDO)
  })

  it("says what arrived after signing in, and a history that could not be read, in the layer's words", async () => {
    fillMock.mockResolvedValueOnce({ status: 'ok', runs: 38, voiceprints: 2 })
    markAccountFillDue('user-1')
    await openSignedIn()
    expect(q('account-fill')).not.toBeNull()
    expect(plainEnglish(screen(), { names: ['Alex', RELAY] })).toEqual([])
    view?.unmount()

    fillMock.mockResolvedValueOnce({ status: 'failed' })
    markAccountFillDue('user-1')
    await open()
    expect(q('account-fill-retry')).not.toBeNull()
    expect(plainEnglish(screen(), { names: ['Alex', RELAY] })).toEqual([])
  })

  it("says each note it leaves at the bottom of the screen in the layer's words", async () => {
    await openSignedIn()

    q('account-copy-address')?.click()
    await settle()
    stand.copy.mockResolvedValue(false)
    q('account-copy-address')?.click()
    await settle()
    q('account-news')?.click()
    await settle()
    q('account-boards')?.click()
    await settle()

    expect(notes()).toHaveLength(4)
    for (const said of notes()) expect(said).toMatch(PSEUDO)
  })

  it("says a choice the account could not keep in the layer's words", async () => {
    stand.grant.mockResolvedValue(false)
    await openSignedIn()

    q('account-boards')?.click()
    await settle()

    expect(q('account-error')?.textContent).toMatch(PSEUDO)
  })

  it("asks before signing out in the layer's words", async () => {
    await openSignedIn()

    q('account-sign-out')?.click()
    const alert = document.querySelector('[role="alertdialog"]')
    if (alert === null) throw new Error('the question?')

    // Cancel is the Settings alert's own word (SettingsAlert.tsx).
    expect(plainEnglish(alert)).toEqual([])

    confirmSettingsAlert()
    await settle()
    expect(notes()).toEqual([expect.stringMatching(PSEUDO)])
    expect(plainEnglish(screen())).toEqual([])
  })
})

describe("the account's name in the pseudo-language", () => {
  async function openName(): Promise<void> {
    setAuthToken(token('apple'))
    readMeMock.mockResolvedValue(account('apple', RELAY))
    await refreshAccount()
    view = renderShell(() => <AccountNameScreen />)
    await settle()
  }

  function type(value: string): void {
    const input = screen('account-name-screen').querySelector('input')
    if (input === null) throw new Error('the name field?')
    input.value = value
    input.dispatchEvent(new Event('input', { bubbles: true }))
  }

  it("says the field, its hint and its button in the layer's words", async () => {
    await openName()

    expect(plainEnglish(screen('account-name-screen'))).toEqual([])

    type('   ')
    expect(q('account-name-hint')?.textContent).toMatch(PSEUDO)
    expect(plainEnglish(screen('account-name-screen'))).toEqual([])
  })

  it("says Saving, and the note once saved, in the layer's words", async () => {
    let saved = (): void => undefined
    stand.saveName.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          saved = resolve
        }),
    )
    await openName()

    type('Sam')
    q('account-name-save')?.click()
    await settle()
    expect(q('account-name-save')?.textContent).toMatch(PSEUDO)

    saved()
    await settle()
    expect(notes()).toEqual([expect.stringMatching(PSEUDO)])
  })
})

describe('the account lines other screens read, in the pseudo-language', () => {
  it.each(Object.keys(DEVICES) as (keyof typeof DEVICES)[])(
    'says each through the layer, on this %s',
    (device) => {
      const restore = DEVICES[device]()
      try {
        const lines = [
          ACCOUNT_ROW.label,
          ACCOUNT_ROW.signedOutSub,
          ACCOUNT_ROW.signedOutValue,
          accountLine({ signedIn: false, name: '', provider: '' }),
          ...accountPromises(),
          takesStayHere(),
          ACCOUNT_SIGNED_OUT.title,
          ACCOUNT_SIGNED_OUT.body,
          ACCOUNT_SIGNED_OUT_HERE.title,
          ACCOUNT_SIGNED_OUT_HERE.body,
          ACCOUNT_OFFLINE.title,
          ACCOUNT_OFFLINE.body,
          SIGN_OUT_QUESTION.title,
          SIGN_OUT_QUESTION.text,
          SIGN_OUT_QUESTION.confirm,
          TWO_STEP.label,
          TWO_STEP.offSub,
          TWO_STEP.onSub,
          FILL_NOTE.lead,
          FILL_NOTE.takes,
          FILL_NOTE.failedTitle,
          FILL_NOTE.failedBody,
          fillLine(0, 0),
          STORAGE_COPY.clearTakes,
          STORAGE_COPY.clearVoiceprints.account,
          STORAGE_COPY.clearVoiceprints.online,
          STORAGE_COPY.clearVoiceprints.phoneOnly,
          takesLine(1),
          takesLine(23),
          devicesLine([session('s-1', true)]),
          devicesLine([session('s-1', true), session('s-2', false)]),
          devicesLine([
            session('s-1', true),
            session('s-2', false),
            session('s-3', false),
          ]),
          providerLine('apple'),
          providerLine('google'),
          providerLine('password'),
          providerLine(null),
          accountDisplayName(),
        ]

        for (const line of lines) expect(line).toMatch(PSEUDO)
        // The counts are messages of their own inside the line.
        expect(plainEnglish(paragraph(fillLine(38, 2)))).toEqual([])
      } finally {
        restore()
      }
    },
  )
})

function paragraph(text: string): HTMLElement {
  const p = document.createElement('p')
  p.textContent = text
  return p
}

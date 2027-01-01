// ============================================================
// The parts of Settings' account, in the pseudo-language
// ============================================================
//
// The devices, the blocked singers, two-step verification, the passkeys and
// the row that deletes the account: every state that the English tests beside
// this one hold to its words, opened in English and then turned with the
// screen open. A word read once, as the part was made, would stay in English
// and show. A failure's line has to follow too, and what our server said in
// English may not be drawn. The line a screen has ready for each thing that
// fails is seen only then, so it is held here.
//
// The walk is held to every message of the four modules it reads.

import { cleanup, render, screen } from '@solidjs/testing-library'
import type { Component } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BlockedSingersList } from '@/components/moderation/BlockedSingersList'
import { sayApiUnreachable } from '@/db/api-fetch'
import { ACCOUNT_ERRORS } from '@/lib/account-errors.messages'
import type * as Defaults from '@/lib/defaults'
import { accountLineWords, failureWords } from '@/lib/failure-words'
import { setAppLocale } from '@/lib/i18n/locale'
import { sayFailures } from '@/lib/no-answer-copy'
import { askToDelete, BLOCKED, deleteIt, deleteRow, DEVICES, PHONE, phoneSignedOut, SINGER, } from '@/tests/helpers/account-part-states'
import type { Draw } from '@/tests/helpers/account-server'
import { closeAccountPage, openAccountPage, toasts, } from '@/tests/helpers/account-server'
import { inPseudo, leftBehind, NOTHING } from '@/tests/helpers/left-behind'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { KEY, PASSKEY_DONE, PASSKEYS as PASSKEY_STATES, } from '@/tests/helpers/passkey-states'
import { RECOVERY_CODES, savedCodes, turnOff, TWO_STEPS, } from '@/tests/helpers/two-step-states'
import { DELETE_ACCOUNT_ROW } from './delete-account-row.messages'
import { DeleteAccountRow } from './DeleteAccountRow'
import { PASSKEYS } from './passkeys.messages'
import { PasskeySettings } from './PasskeySettings'
import { SESSION_LIST } from './session-list.messages'
import { SessionList } from './SessionList'
import { TWO_FACTOR } from './two-factor.messages'
import { TwoFactorSettings } from './TwoFactorSettings'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  API_BASE_URL: 'http://api.test',
}))
vi.mock('./session-list.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:session-list',
    'SESSION_LIST',
    original,
  ),
)
vi.mock('./two-factor.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:two-factor',
    'TWO_FACTOR',
    original,
  ),
)
vi.mock('./passkeys.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:passkeys',
    'PASSKEYS',
    original,
  ),
)
vi.mock('./delete-account-row.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:delete-account-row',
    'DELETE_ACCOUNT_ROW',
    original,
  ),
)

const releases: (() => void)[] = []
beforeEach(() => {
  openAccountPage()
  releases.push(
    sayFailures(failureWords),
    sayApiUnreachable(() => accountLineWords('unreachable')),
  )
})
afterEach(() => {
  cleanup()
  for (const release of releases.splice(0)) release()
  closeAccountPage()
})

const drawn =
  (Part: Component): Draw =>
  () => {
    render(() => <Part />)
  }

describe('the devices in Settings, turned', () => {
  /** The names our server gives them. */
  const NAMES = [
    'Chrome on Mac',
    PHONE,
    'Firefox on Windows',
    'Edge on Windows',
    'Chrome on Android',
    'Safari on iPad',
  ]

  it.each(Object.entries(DEVICES))('%s', async (_, reach) => {
    await reach(drawn(SessionList))

    expect(leftBehind(screen.getByTestId('session-list'), NAMES)).toEqual(
      NOTHING,
    )
  })

  it.each<[keyof typeof DEVICES, () => string]>([
    ['a list that would not load', () => SESSION_LIST.notLoaded],
    ['one that would not sign out', () => ACCOUNT_ERRORS.deviceNotSignedOut],
  ])('its own line for what failed: %s', async (state, message) => {
    setAppLocale('en-XA')

    await DEVICES[state](drawn(SessionList))

    expect(screen.getByTestId('session-list-error')).toHaveTextContent(
      inPseudo(message),
    )
  })

  it('the word after one is signed out', async () => {
    setAppLocale('en-XA')

    await phoneSignedOut(drawn(SessionList))

    expect(await toasts()).toEqual([
      inPseudo(() => SESSION_LIST.signedOut({ device: PHONE })),
    ])
  })
})

describe('the blocked singers in Settings, turned', () => {
  it.each(Object.entries(BLOCKED))('%s', async (_, reach) => {
    await reach(drawn(BlockedSingersList))

    expect(leftBehind(screen.getByTestId('blocked-singers'), [SINGER])).toEqual(
      NOTHING,
    )
  })
})

describe('two-step verification in Settings, turned', () => {
  /** The key and the codes, and two sentences that stay in English until they
   *  are worded without a dash (lib/i18n/catalog-rules.ts). */
  const GIVEN = [
    'JBSW Y3DP EHPK 3PXP',
    ...RECOVERY_CODES,
    '123456',
    'Save these now — this is the only time they are shown.',
    'Your other devices have been signed out — they got in on a password alone.',
  ]

  it.each(Object.entries(TWO_STEPS))('%s', async (_, reach) => {
    await reach(drawn(TwoFactorSettings))

    expect(leftBehind(screen.getByTestId('twofa-settings'), GIVEN)).toEqual(
      NOTHING,
    )
  })

  it.each<[keyof typeof TWO_STEPS, () => string]>([
    ['its setup refused', () => TWO_FACTOR.notStarted],
    ['its setup, once the password is typed again', () => TWO_FACTOR.confirm],
    ['its setup, once signed in again', () => TWO_FACTOR.signInAgain],
    ['a first code that does not match', () => ACCOUNT_ERRORS.codeNotMatched],
    ['a last code that does not match', () => ACCOUNT_ERRORS.codeNotMatched],
  ])('its own line for what failed: %s', async (state, message) => {
    setAppLocale('en-XA')

    await TWO_STEPS[state](drawn(TwoFactorSettings))

    expect(screen.getByTestId('twofa-error')).toHaveTextContent(
      inPseudo(message),
    )
  })

  it('the word after it is turned off', async () => {
    setAppLocale('en-XA')

    await turnOff(drawn(TwoFactorSettings))

    expect(await toasts()).toEqual([inPseudo(() => TWO_FACTOR.isOff)])
  })

  it('the file with the recovery codes', async () => {
    setAppLocale('en-XA')

    const { name, text } = await savedCodes(drawn(TwoFactorSettings))

    expect(name).toBe('mercury-pitch-recovery-codes.txt')
    expect(text.split('\n')).toEqual([
      inPseudo(() => TWO_FACTOR.fileTitle),
      '',
      inPseudo(() => TWO_FACTOR.fileOnce),
      inPseudo(() => TWO_FACTOR.fileKeep),
      '',
      ...RECOVERY_CODES,
      '',
    ])
  })
})

describe('the passkeys in Settings, turned', () => {
  /** The names our server gives them, and a sentence that stays in English
   *  until it is worded without a dash. */
  const GIVEN = [
    KEY,
    'Passkey on Mac',
    ...[3, 4, 5, 6, 7].map((n) => `Passkey ${n}`),
    '123456',
    'Sign in with your fingerprint, face or device PIN — no password and no code.',
  ]

  it.each(Object.entries(PASSKEY_STATES))('%s', async (_, reach) => {
    await reach(drawn(PasskeySettings))

    expect(leftBehind(screen.getByTestId('passkey-settings'), GIVEN)).toEqual(
      NOTHING,
    )
  })

  it.each<[keyof typeof PASSKEY_STATES, () => string]>([
    ['a list that would not load', () => PASSKEYS.notLoaded],
    [
      'one to be made once the password is typed',
      () => PASSKEYS.confirm('add'),
    ],
    ['one to be made once signed in again', () => PASSKEYS.signInAgain('add')],
    ['one that would not go', () => PASSKEYS.notRemoved],
    [
      'one to be removed once the password is typed',
      () => PASSKEYS.confirm('remove'),
    ],
    [
      'one to be removed once signed in again',
      () => PASSKEYS.signInAgain('remove'),
    ],
  ])('its own line for what failed: %s', async (state, message) => {
    setAppLocale('en-XA')

    await PASSKEY_STATES[state](drawn(PasskeySettings))

    expect(screen.getByTestId('passkey-error')).toHaveTextContent(
      inPseudo(message),
    )
  })

  it.each([
    ['made', () => PASSKEYS.added],
    ['removed', () => PASSKEYS.removed({ name: KEY })],
  ] as const)('the word after one is %s', async (what, message) => {
    setAppLocale('en-XA')

    await PASSKEY_DONE[what](drawn(PasskeySettings))

    expect(await toasts()).toEqual([inPseudo(message)])
  })
})

// The last to be drawn: an account that is deleted lets nobody in again before
// the page is loaded anew.
describe('the row that deletes the account, turned', () => {
  it('the row', async () => {
    await deleteRow(drawn(DeleteAccountRow))

    expect(leftBehind(document.body, [])).toEqual(NOTHING)
  })

  it('the question before it goes', async () => {
    await askToDelete(drawn(DeleteAccountRow))

    // The word to type is the same in every language.
    expect(
      leftBehind(screen.getByTestId('confirm-overlay'), ['delete']),
    ).toEqual(NOTHING)
  })

  it.each([
    ['fails', [() => ACCOUNT_ERRORS.deleteFailed({ status: 502 })]],
    [
      'reaches nobody',
      [() => ACCOUNT_ERRORS.unreachable, () => ACCOUNT_ERRORS.noAnswer],
    ],
    ['goes', [() => DELETE_ACCOUNT_ROW.deleted]],
  ] as const)('the word when it %s', async (how, messages) => {
    // The page is left a moment after the word, which no test waits for.
    vi.useFakeTimers({ shouldAdvanceTime: true })
    setAppLocale('en-XA')

    await deleteIt(drawn(DeleteAccountRow), how)

    expect(await toasts()).toEqual(messages.map(inPseudo))
  })
})

describe('the walk', () => {
  it.each([
    'i18n:session-list',
    'i18n:two-factor',
    'i18n:passkeys',
    'i18n:delete-account-row',
  ])('asked for every message of %s', (id) => {
    expect(neverAsked(id)).toEqual([])
  })
})

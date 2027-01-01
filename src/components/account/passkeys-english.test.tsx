// ============================================================
// What Settings says of the passkeys, in English, word for word
// ============================================================
//
// The card in every state it can be in: every line it shows, and every name
// and hint, in order, with the word after a passkey is made and after one is
// removed. How each state is reached is src/tests/helpers/passkey-states.ts's.
//
// Written before this English moved into messages, and left as it was by the
// move.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Defaults from '@/lib/defaults'
import { closeAccountPage, openAccountPage, toasts, } from '@/tests/helpers/account-server'
import { PASSKEY_DONE, PASSKEYS } from '@/tests/helpers/passkey-states'
import { saidIn } from '@/tests/helpers/said-in'
import { PasskeySettings } from './PasskeySettings'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  API_BASE_URL: 'http://api.test',
}))

beforeEach(openAccountPage)
afterEach(() => {
  cleanup()
  closeAccountPage()
})

const draw = (): void => {
  render(() => <PasskeySettings />)
}

const row = (name: string, used: string): string[] => [
  name,
  used,
  `name: Remove ${name}`,
]

const EVERY_ONE = [
  ...row('Passkey on iPhone', 'used today · synced'),
  ...row('Passkey on Mac', 'used yesterday · synced'),
  ...row('Passkey 3', 'used 3 days ago · this device only'),
  ...row('Passkey 4', 'used a month ago · this device only'),
  ...row('Passkey 5', 'used 2 months ago · this device only'),
  ...row('Passkey 6', 'used recently · this device only'),
  ...row('Passkey 7', 'never used · this device only'),
]

const card = ({
  error = [] as string[],
  list = [] as string[],
  proof = [] as string[],
  buttons = ['Add a passkey'],
} = {}): string[] => [
  'Passkeys',
  ...error,
  ...list,
  ...proof,
  ...buttons,
  'Sign in with your fingerprint, face or device PIN — no password and no code. A passkey never leaves your device, so it cannot be phished or read from a breach.',
]

const PASSWORD = ['name: Your password', 'hint: Your password']
const CODE = ['name: Code from your authenticator app', 'hint: 123456']
const NOBODY = [
  "Couldn't reach Mercury Pitch's servers. Check your connection and try again.",
]
const REMOVING = ['Confirm remove Passkey on iPhone', 'Cancel']

const SAYS: Record<keyof typeof PASSKEYS, string[]> = {
  'none yet': card(),
  'every one': card({ list: EVERY_ONE }),
  'a list that would not load': card({ error: ['Could not list passkeys'] }),
  'a list that reached nobody': card({ error: NOBODY }),
  'one being made': card({ buttons: ['Waiting for your device…'] }),
  'one to be made once a code is typed': card({
    error: ['Confirm it is you before adding a passkey'],
    proof: CODE,
  }),
  'one to be made once the password is typed': card({
    error: ['Confirm it is you before adding a passkey'],
    proof: PASSWORD,
  }),
  'one to be made once signed in again': card({
    error: ['Sign in again before adding a passkey'],
    proof: ['Sign out and back in, then add a passkey within ten minutes.'],
  }),
  "one the browser's window was closed on": card({
    error: ['That was cancelled.'],
  }),
  'one this device already has': card({
    error: ['This device already has a passkey for your account.'],
  }),
  'one the browser did not make': card({ error: ['No passkey was created'] }),
  'one our server would not start': card({
    error: ['Could not start passkey setup'],
  }),
  'one too many': card({
    error: ['You already have 10 passkeys. Remove one first.'],
  }),
  'one for an address not yet confirmed': card({
    error: ['Confirm your email address first'],
  }),
  'one our server would not keep': card({
    error: ['Could not add that passkey'],
  }),
  'one being removed': card({ list: EVERY_ONE }),
  'one that would not go': card({
    error: ['Could not remove it'],
    list: EVERY_ONE,
  }),
  'one that had gone already': card({
    error: ['No such passkey'],
    list: EVERY_ONE,
  }),
  'one that reached nobody to go': card({ error: NOBODY, list: EVERY_ONE }),
  'one to be removed once the password is typed': card({
    error: ['Confirm it is you before removing a passkey'],
    list: EVERY_ONE,
    proof: PASSWORD,
    buttons: REMOVING,
  }),
  'one to be removed once signed in again': card({
    error: ['Sign in again before removing a passkey'],
    list: EVERY_ONE,
    proof: [
      'Sign out and back in, then remove this passkey within ten minutes.',
    ],
    buttons: REMOVING,
  }),
  'one being removed, with the password typed': card({
    list: EVERY_ONE,
    proof: PASSWORD,
    buttons: ['Removing…', 'Cancel'],
  }),
}

describe('the passkeys in Settings, word for word', () => {
  it.each(Object.entries(PASSKEYS))('%s', async (state, reach) => {
    await reach(draw)

    expect(saidIn(screen.getByTestId('passkey-settings'))).toEqual(
      SAYS[state as keyof typeof PASSKEYS],
    )
  })

  it.each([
    ['made', 'Passkey added.'],
    ['removed', 'Removed Passkey on iPhone.'],
  ] as const)('the word after one is %s', async (what, line) => {
    await PASSKEY_DONE[what](draw)

    expect(await toasts()).toEqual([line])
  })
})

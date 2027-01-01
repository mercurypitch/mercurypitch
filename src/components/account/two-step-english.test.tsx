// ============================================================
// What Settings says of two-step verification, in English, word for word
// ============================================================
//
// The card in every state it can be in: every line it shows, and every name,
// tip and hint, in order, with the word after it is turned off and the file
// the recovery codes are saved as. How each state is reached is
// src/tests/helpers/two-step-states.ts's.
//
// Written before this English moved into messages, and left as it was by the
// move.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Defaults from '@/lib/defaults'
import { closeAccountPage, openAccountPage, toasts, } from '@/tests/helpers/account-server'
import { saidIn } from '@/tests/helpers/said-in'
import { RECOVERY_CODES, savedCodes, turnOff, TWO_STEPS, } from '@/tests/helpers/two-step-states'
import { TwoFactorSettings } from './TwoFactorSettings'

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
  render(() => <TwoFactorSettings />)
}

const off = ({
  error = [] as string[],
  proof = [] as string[],
  button = 'Set up',
} = {}): string[] => [
  'Two-step verification',
  ...error,
  'Ask for a six-digit code from an authenticator app whenever you sign in. A stolen password stops being enough on its own.',
  ...proof,
  button,
]

const key = ({
  error = [] as string[],
  copy = 'Copy',
  button = 'Turn on',
} = {}): string[] => [
  'Two-step verification',
  ...error,
  'Scan this with your authenticator app, then type the code it shows. Nothing changes until that code matches.',
  'name: Authenticator setup code',
  'JBSW Y3DP EHPK 3PXP',
  copy,
  'No camera? Type that key into the app by hand instead.',
  'hint: 123456',
  button,
  'Cancel',
]

const codes = (copy = 'Copy'): string[] => [
  'Two-step verification',
  'Save these now — this is the only time they are shown.',
  ...RECOVERY_CODES,
  copy,
  'Download',
  "I've saved them",
  'Each one works once, in place of the app. Your other devices have been signed out — they got in on a password alone.',
]

const on = ({
  error = [] as string[],
  left = '8 recovery codes left.',
  below = ['Turn off'],
} = {}): string[] => [
  'Two-step verification',
  'On',
  ...error,
  `Sign-in asks for a code from your authenticator app. ${left}`,
  ...below,
]

const lastCode = (button = 'Turn off'): string[] => [
  'Enter a code from the app, or one recovery code.',
  'hint: 123456',
  button,
  'Cancel',
]

const NOT_MATCHED = ['That code did not match']
const NOBODY = [
  "Couldn't reach Mercury Pitch's servers. Check your connection and try again.",
]

const SAYS: Record<keyof typeof TWO_STEPS, string[]> = {
  off: off(),
  'its setup on the way': off({ button: 'Starting…' }),
  'its setup, once the password is typed again': off({
    error: ['Confirm it is you before turning on two-factor authentication'],
    proof: ['name: Your password', 'hint: Your password'],
  }),
  'its setup, once signed in again': off({
    error: ['Sign in again before turning on two-factor authentication'],
    proof: [
      'Sign out and back in, then set up two-step verification within ten minutes.',
    ],
  }),
  'its setup refused': off({ error: ['Could not start 2FA setup'] }),
  'its setup refused, with a reason': off({
    error: ['Two-factor authentication is already on'],
  }),
  'its setup, with nobody reached': off({ error: NOBODY }),
  'the key for the app': key(),
  'the key copied': key({ copy: 'Copied' }),
  'the first code being checked': key({ button: 'Checking…' }),
  'a first code that does not match': key({ error: NOT_MATCHED }),
  'the recovery codes': codes(),
  'the recovery codes copied': codes('Copied'),
  on: on(),
  'on, with one recovery code left': on({ left: '1 recovery code left.' }),
  'on, with no recovery code left': on({ left: '0 recovery codes left.' }),
  'a code asked for to turn it off': on({ below: lastCode() }),
  'the last code being checked': on({ below: lastCode('Checking…') }),
  'a last code that does not match': on({
    error: NOT_MATCHED,
    below: lastCode(),
  }),
  'a last code that reached nobody': on({ error: NOBODY, below: lastCode() }),
}

describe('two-step verification in Settings, word for word', () => {
  it.each(Object.entries(TWO_STEPS))('%s', async (state, reach) => {
    await reach(draw)

    expect(saidIn(screen.getByTestId('twofa-settings'))).toEqual(
      SAYS[state as keyof typeof TWO_STEPS],
    )
  })

  it('the word after it is turned off', async () => {
    await turnOff(draw)

    expect(await toasts()).toEqual(['Two-step verification is off.'])
  })

  it('the file the recovery codes are saved as', async () => {
    expect(await savedCodes(draw)).toEqual({
      name: 'mercury-pitch-recovery-codes.txt',
      text: `Mercury Pitch recovery codes

Each code works once, in place of your authenticator app.
Keep them somewhere you can reach without your phone.

aaaa-bbbb
cccc-dddd
`,
    })
  })
})

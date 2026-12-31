// ============================================================
// Every state of the passkeys in Settings
// ============================================================
//
// Each by the way a person comes to it. passkeys-english.test.tsx holds each
// one to its words and account-parts-pseudo.test.tsx turns the language under
// it, and both go by this list, so neither can leave out a state the other
// has.

import { screen } from '@solidjs/testing-library'
import { vi } from 'vitest'
import type { Answer, Draw, State } from './account-server'
import { askAgain, atIt, json, noWords, pending, press, routes, seen, signedIn, type, unplugged, } from './account-server'
import { ago } from './long-ago'

/** What the browser's own window comes back with. */
type Window = () => Promise<Credential | null>

/** The passkey that is removed. */
export const KEY = 'Passkey on iPhone'

const KEYS = [
  { id: 'k-1', name: KEY, backedUp: true, lastUsedAt: ago(0) },
  { id: 'k-2', name: 'Passkey on Mac', backedUp: true, lastUsedAt: ago(1) },
  { id: 'k-3', name: 'Passkey 3', backedUp: false, lastUsedAt: ago(3) },
  { id: 'k-4', name: 'Passkey 4', backedUp: false, lastUsedAt: ago(30) },
  { id: 'k-5', name: 'Passkey 5', backedUp: false, lastUsedAt: ago(45) },
  { id: 'k-6', name: 'Passkey 6', backedUp: false, lastUsedAt: 'no time' },
  { id: 'k-7', name: 'Passkey 7', backedUp: false, lastUsedAt: null },
]
const NO_KEYS = json({ passkeys: [] })

const refusedBy =
  (name: string): Window =>
  () =>
    Promise.reject(new DOMException('refused', name))

/** A passkey made: the few bytes the service reads of one. */
const made: Window = async () => {
  const bytes = new Uint8Array([1]).buffer
  return {
    id: 'k-9',
    rawId: bytes,
    type: 'public-key',
    getClientExtensionResults: () => ({}),
    response: { clientDataJSON: bytes, attestationObject: bytes },
  } as unknown as Credential
}

/** A browser with a passkey reader, which jsdom has none of. */
function withReader(create: Window): void {
  vi.stubGlobal('PublicKeyCredential', () => undefined)
  Object.assign(window.PublicKeyCredential, {
    isUserVerifyingPlatformAuthenticatorAvailable: async () => true,
  })
  Object.defineProperty(navigator, 'credentials', {
    configurable: true,
    value: { create, get: vi.fn() },
  })
}

async function passkeys(
  draw: Draw,
  list: Answer = json({ passkeys: KEYS }),
  create: Window = refusedBy('NotAllowedError'),
): Promise<void> {
  signedIn()
  withReader(create)
  routes.set('GET /api/auth/passkey/status', json({ available: true }))
  routes.set('GET /api/auth/passkey/list', list)
  draw()
  await seen('passkey-settings')
}

/** Adding one: what the server says to it, and then the browser. */
async function add(draw: Draw, answer: Answer, create?: Window): Promise<void> {
  await passkeys(draw, NO_KEYS, create)
  routes.set('POST /api/auth/passkey/register/options', answer)
  await press('passkey-add')
}

const goAhead = json({
  ceremony: 'c-1',
  options: { challenge: 'AAAA', user: { id: 'AAAA', name: 'Alex' } },
})

const REMOVE = 'POST /api/auth/passkey/delete'

async function remove(draw: Draw, answer: Answer): Promise<void> {
  await passkeys(draw)
  routes.set(REMOVE, answer)
  await press('passkey-remove-k-1')
}

const addAgain = (...accepts: string[]): Answer =>
  askAgain('adding a passkey', accepts)
const removeAgain = (...accepts: string[]): Answer =>
  askAgain('removing a passkey', accepts)

export const PASSKEYS = {
  'none yet': (draw) => passkeys(draw, NO_KEYS),
  'every one': async (draw) => {
    await passkeys(draw)
    await screen.findByText(KEY)
  },
  'a list that would not load': async (draw) => {
    await passkeys(draw, noWords)
    await seen('passkey-error')
  },
  'a list that reached nobody': async (draw) => {
    await passkeys(draw, unplugged)
    await seen('passkey-error')
  },
  'one being made': async (draw) => {
    await add(draw, pending)
    await atIt('passkey-add')
  },
  'one to be made once a code is typed': async (draw) => {
    await add(draw, addAgain('code', 'password'))
    await seen('passkey-proof')
  },
  'one to be made once the password is typed': async (draw) => {
    await add(draw, addAgain('password'))
    await seen('passkey-proof')
  },
  'one to be made once signed in again': async (draw) => {
    await add(draw, addAgain())
    await seen('passkey-reauth-only')
  },
  "one the browser's window was closed on": async (draw) => {
    await add(draw, goAhead)
    await seen('passkey-error')
  },
  'one this device already has': async (draw) => {
    await add(draw, goAhead, refusedBy('InvalidStateError'))
    await seen('passkey-error')
  },
  'one the browser did not make': async (draw) => {
    await add(draw, goAhead, async () => null)
    await seen('passkey-error')
  },
  'one our server would not start': async (draw) => {
    await add(draw, noWords)
    await seen('passkey-error')
  },
  'one too many': async (draw) => {
    const error = 'You already have 10 passkeys. Remove one first.'
    await add(draw, json({ error }, 409))
    await seen('passkey-error')
  },
  'one for an address not yet confirmed': async (draw) => {
    const error = 'Confirm your email address first'
    await add(draw, json({ error }, 403))
    await seen('passkey-error')
  },
  'one our server would not keep': async (draw) => {
    routes.set('POST /api/auth/passkey/register/verify', noWords)
    await add(draw, goAhead, made)
    await seen('passkey-error')
  },
  'one being removed': async (draw) => {
    await remove(draw, pending)
    await atIt('passkey-remove-k-1')
  },
  'one that would not go': async (draw) => {
    await remove(draw, noWords)
    await seen('passkey-error')
  },
  'one that had gone already': async (draw) => {
    await remove(draw, json({ error: 'No such passkey' }, 404))
    await seen('passkey-error')
  },
  'one that reached nobody to go': async (draw) => {
    await remove(draw, unplugged)
    await seen('passkey-error')
  },
  'one to be removed once the password is typed': async (draw) => {
    await remove(draw, removeAgain('password'))
    await seen('passkey-confirm-remove')
  },
  'one to be removed once signed in again': async (draw) => {
    await remove(draw, removeAgain())
    await seen('passkey-confirm-remove')
  },
  'one being removed, with the password typed': async (draw) => {
    await remove(draw, removeAgain('password'))
    await seen('passkey-confirm-remove')
    routes.set(REMOVE, pending)
    await type('passkey-proof', 'longer-password-1')
    await press('passkey-confirm-remove')
    await atIt('passkey-cancel-remove')
  },
} satisfies Record<string, State>

/** What goes as it was asked, up to the word that says so. */
export const PASSKEY_DONE = {
  made: async (draw) => {
    routes.set(
      'POST /api/auth/passkey/register/verify',
      json({ passkeys: KEYS }),
    )
    await add(draw, goAhead, made)
  },
  removed: (draw) => remove(draw, NO_KEYS),
} satisfies Record<string, State>

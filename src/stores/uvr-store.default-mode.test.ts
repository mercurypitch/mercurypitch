// ============================================================
// Where a song is separated, on the web: the saved choice, else the credits
// ============================================================
//
// A choice the singer saved always wins. Without one, a signed-in account
// that holds credits (the sign-up gift included) starts on the cloud, and
// everyone else on this device.

import { beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthService from '@/db/services/auth-service'
import { InMemoryAdapter } from '@/tests/utils/in-memory-db'

const KEY = 'pitchperfect_uvr-processing-mode'

// The mocked modules outlive vi.resetModules, and so do the watchers of
// earlier stores: the balance is a state every reader sees, not a queue.
const account = vi.hoisted(() => ({
  id: null as string | null,
  credits: null as number | null,
  pending: null as Promise<{ creditBalance: number } | null> | null,
  setHeld: (_held: boolean) => {},
  bumpBalance: () => {},
}))

vi.mock('@/db', () => ({ getDb: async () => new InMemoryAdapter() }))
vi.mock('@/db/services/auth-service', async (importOriginal) => {
  const { createSignal } = await import('solid-js')
  const [held, setHeld] = createSignal(false)
  account.setHeld = (value) => setHeld(value)
  return {
    ...(await importOriginal<typeof AuthService>()),
    accountHeld: () => held(),
    currentAccountId: () => account.id,
  }
})
vi.mock('@/db/services/billing-service', () => ({
  fetchBillingMe: () =>
    account.pending ??
    Promise.resolve(
      account.credits === null ? null : { creditBalance: account.credits },
    ),
}))
vi.mock('@/stores/billing-store', async () => {
  const { createSignal } = await import('solid-js')
  const [version, setVersion] = createSignal(0)
  account.bumpBalance = () => setVersion((v) => v + 1)
  return { balanceVersion: version }
})

async function freshStore() {
  vi.resetModules()
  return import('./uvr-store')
}

/** Sign in as `id`; the next balance read answers `credits`. */
function signIn(id: string, credits: number | null) {
  account.id = id
  account.credits = credits
  account.setHeld(true)
}

beforeEach(() => {
  localStorage.clear()
  account.id = null
  account.credits = null
  account.pending = null
  account.setHeld(false)
})

describe('where a song is separated, without a saved choice', () => {
  it('is this device for a singer who is not signed in', async () => {
    const store = await freshStore()

    expect(store.uvrProcessingMode()).toBe('local')
    expect(store.uvrProcessingModeKnown()).toBe(true)
  })

  it('is the cloud once a signed-in account shows credits', async () => {
    const store = await freshStore()
    store.uvrProcessingMode()

    signIn('a', 5)

    expect(store.uvrProcessingModeKnown()).toBe(false)
    await vi.waitFor(() => expect(store.uvrProcessingModeKnown()).toBe(true))
    expect(store.uvrProcessingMode()).toBe('server')
    expect(store.getUvrProcessingMode()).toBe('server')
    expect(localStorage.getItem(KEY)).toBeNull()
  })

  it('stays on this device for an account with no credits', async () => {
    const store = await freshStore()
    store.uvrProcessingMode()

    signIn('a', 0)

    await vi.waitFor(() => expect(store.uvrProcessingModeKnown()).toBe(true))
    expect(store.uvrProcessingMode()).toBe('local')
  })

  it('stays on this device when the balance cannot be read', async () => {
    const store = await freshStore()
    store.uvrProcessingMode()

    signIn('a', null)

    await vi.waitFor(() => expect(store.uvrProcessingModeKnown()).toBe(true))
    expect(store.uvrProcessingMode()).toBe('local')
  })

  it('goes back to this device when the credits run out', async () => {
    const store = await freshStore()
    store.uvrProcessingMode()
    signIn('a', 1)
    await vi.waitFor(() => expect(store.uvrProcessingMode()).toBe('server'))

    account.credits = 0
    account.bumpBalance()

    await vi.waitFor(() => expect(store.uvrProcessingMode()).toBe('local'))
  })

  it('ignores a late balance for an account that has signed out', async () => {
    const store = await freshStore()
    store.uvrProcessingMode()
    let answer!: (me: { creditBalance: number }) => void
    account.pending = new Promise((resolve) => (answer = resolve))
    signIn('a', 5)

    account.id = null
    account.setHeld(false)
    answer({ creditBalance: 5 })
    await Promise.resolve()

    expect(store.uvrProcessingMode()).toBe('local')
    expect(store.uvrProcessingModeKnown()).toBe(true)
  })
})

describe('a saved choice', () => {
  it('wins over an account with credits', async () => {
    localStorage.setItem(KEY, 'local')
    const store = await freshStore()
    store.uvrProcessingMode()

    signIn('a', 5)
    await Promise.resolve()

    expect(store.uvrProcessingMode()).toBe('local')
    expect(store.uvrProcessingModeChoice()).toBe('local')
    expect(store.uvrProcessingModeKnown()).toBe(true)
  })

  it('once cleared, leaves the mode to the credits again', async () => {
    const store = await freshStore()
    store.setUvrProcessingMode('local')
    signIn('a', 5)
    expect(store.uvrProcessingMode()).toBe('local')

    store.clearUvrProcessingMode()

    expect(localStorage.getItem(KEY)).toBeNull()
    expect(store.uvrProcessingModeChoice()).toBeNull()
    await vi.waitFor(() => expect(store.uvrProcessingMode()).toBe('server'))
  })
})

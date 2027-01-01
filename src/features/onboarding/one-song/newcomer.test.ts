import { beforeEach, describe, expect, it, vi } from 'vitest'

const facts = vi.hoisted(() => ({
  account: false,
  first: new Set<string>(),
  read: true,
  songs: [] as Array<{ sessionId: string; provider?: string }>,
}))

vi.mock('@/db/services/account-known', () => ({
  oldAccountKnown: () => facts.account,
}))
vi.mock('@/lib/first-value', () => ({
  firstValueSeen: (kind: string) => facts.first.has(kind),
}))
vi.mock('@/stores/uvr-store', () => ({
  isSessionStoreRead: () => facts.read,
  getAllUvrSessionsReactive: () => facts.songs,
}))

import { EXAMPLE_PROVIDER } from '@/lib/example-session'
import { hasNoSongs, knowsThePlace } from './newcomer'

beforeEach(() => {
  Object.assign(facts, {
    account: false,
    first: new Set(),
    read: true,
    songs: [],
  })
})

describe('somebody new', () => {
  it('has no account, no first result and no song', () => {
    expect(knowsThePlace()).toBe(false)
    expect(hasNoSongs()).toBe(true)
  })

  it('is nobody with an account from before', () => {
    facts.account = true
    expect(knowsThePlace()).toBe(true)
  })

  it.each(['sing', 'karaoke', 'drill', 'ear', 'guitar', 'piano'])(
    'is nobody with a first result in %s',
    (kind) => {
      facts.first.add(kind)
      expect(knowsThePlace()).toBe(true)
    },
  )

  it('may have our example songs, and none of their own', () => {
    facts.songs = [{ sessionId: 'x', provider: EXAMPLE_PROVIDER }]
    expect(hasNoSongs()).toBe(true)
    facts.songs.push({ sessionId: 'mine' })
    expect(hasNoSongs()).toBe(false)
  })

  it('is not said of anybody whose songs are not read, or could not be', () => {
    facts.read = false
    expect(hasNoSongs()).toBe(false)
  })
})

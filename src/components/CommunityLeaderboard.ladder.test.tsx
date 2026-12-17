// ============================================================
// The Leaderboard's trophy rail: what the mystery rung is called
// ============================================================
//
// The phone reaches this board from Progress's league card in every build,
// the store's included, and a store build may name no feature as coming
// (App Review 2.1). The rung the worker flags `isMystery` is a veiled trophy
// nobody is promoted to: its hover title, its picture's name and the name
// written under it say that, with the same words the phone's Leagues screen
// uses (apps/mercurypitch/src/shell/leagues/league-lines.ts). The worker's
// own name for the rung is "???" (src/db/entities.ts), which no singer reads.

import { cleanup, render, waitFor } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type * as FollowService from '@/db/services/follow-service'
import type { LeagueRung } from '@/db/services/league-service'
import type * as Defaults from '@/lib/defaults'

const rung = (rank: number, over: Partial<LeagueRung> = {}): LeagueRung => ({
  id: `l${rank}`,
  rank,
  name: ['Mercling', 'Sparkwing', 'Skyvox'][rank - 1] ?? `Rung ${rank}`,
  trophyAsset: `/leagues/l${rank}.webp`,
  badgeAsset: null,
  isMystery: false,
  promoteCount: 10,
  relegateCount: 10,
  ...over,
})

const LADDER: LeagueRung[] = [
  rung(1, { relegateCount: 0 }),
  rung(2),
  rung(7, { name: '???', isMystery: true, promoteCount: 0, relegateCount: 0 }),
]

vi.mock('@/db/services/follow-service', async () => {
  const actual = await vi.importActual<typeof FollowService>(
    '@/db/services/follow-service',
  )
  return {
    FRIENDS_NEED_ACCOUNT: actual.FRIENDS_NEED_ACCOUNT,
    formatFriendCode: actual.formatFriendCode,
    friendInviteUrl: actual.friendInviteUrl,
    acceptFriend: vi.fn(async () => ({ ok: true })),
    getMyFriendCode: vi.fn(async () => null),
    listFriendRequests: async () => ({ incoming: [], outgoing: [] }),
    loadFollowState: async () => ({ accepted: [], pending: [] }),
    redeemFriendCode: vi.fn(async () => ({ ok: true })),
    removeFriend: vi.fn(async () => ({ ok: true })),
    requestFriend: vi.fn(async () => ({ ok: true })),
  }
})

vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  accountHeld: () => true,
  currentAccountId: () => 'me',
  hasValidToken: () => true,
}))

vi.mock('@/db/services/user-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  authVersion: () => 0,
  getUserId: () => 'me',
}))

vi.mock('@/db/services/leaderboard-service', () => ({
  loadLeaderboardPage: async () => ({ total: 0, users: [] }),
}))

vi.mock('@/db/services/league-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  fetchLeagueLadder: async () => LADDER,
  fetchLeagueMe: async () => null,
}))

vi.mock('@/lib/pending-friend-code', () => ({
  peekPendingFriendCode: () => null,
  takePendingFriendCode: () => null,
}))

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  API_BASE_URL: 'http://api.test',
}))

import { CommunityLeaderboard } from '@/components/CommunityLeaderboard'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('the Leaderboard’s trophy rail', () => {
  const rail = async (): Promise<HTMLElement[]> => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ blocks: [] })),
    )
    const { container } = render(() => <CommunityLeaderboard view="league" />)
    await waitFor(() =>
      expect(container.querySelectorAll('.league-strip-rung')).toHaveLength(3),
    )
    return [...container.querySelectorAll<HTMLElement>('.league-strip-rung')]
  }

  it('calls the mystery rung a mystery league, in its title and its picture alike', async () => {
    const rungs = await rail()
    const mystery = rungs[2]
    expect(mystery.classList.contains('mystery')).toBe(true)
    expect(mystery.title).toBe('Mystery league')
    expect(mystery.querySelector('img')?.alt).toBe(mystery.title)
  })

  it('writes Mystery league under the mystery trophy, and each other rung’s own name under its own', async () => {
    const rungs = await rail()
    const written = rungs.map(
      (one) => one.querySelector('.league-strip-name')?.textContent,
    )
    expect(written).toEqual(['Mercling', 'Sparkwing', 'Mystery league'])
    // The server's placeholder for the rung reaches no singer.
    expect(rungs[2].textContent).not.toContain('???')
  })

  it('says of no rung that it is coming', async () => {
    const rungs = await rail()
    for (const one of rungs) {
      const said = `${one.title} ${one.querySelector('img')?.alt ?? ''} ${one.textContent ?? ''}`
      expect(said).not.toMatch(/\bsoon\b|to come/iu)
    }
    // The rungs a singer can climb to keep their own words.
    expect(rungs[0].title).toBe('Mercling')
    expect(rungs[1].title).toBe('Reach Sparkwing to unveil its trophy')
  })
})

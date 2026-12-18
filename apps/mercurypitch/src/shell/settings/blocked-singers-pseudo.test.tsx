// ============================================================
// The Blocked singers screen in the pseudo-language: what is left in English
// ============================================================
//
// Every word the Blocked singers screen writes itself comes through the
// language layer (the shared list's blocked-list.messages.ts), so a page
// in the pseudo-language shows none of it in plain English: what a block
// does, the list loading, each singer with when they were blocked and
// their Unblock, unblocking, the empty list, every unblock that failed,
// and every note that takes the list's place, each with its one button.
// What it still shows is named where it is asserted: the singers' own
// names. The reads and unblocks are stand-ins that answer as each test
// says, or hold their answer back.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as AuthService from '@/db/services/auth-service'
import type { BlockedSinger, ModerationProblem, } from '@/db/services/moderation-service'
import { setAppLocale } from '@/lib/i18n/locale'
import type * as BlockedSingers from '@/stores/blocked-singers-store'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { BlockedSingersScreen } from './BlockedSingersScreen'

const answers = vi.hoisted(() => ({
  held: true,
  anonymous: false,
  /** Hold the answer back, to show the screen while it is out. */
  hold: false,
  read: { status: 'ok', blocks: [] } as { status: string; blocks?: unknown },
  unblock: { status: 'unblocked' } as { status: string },
}))

vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<typeof AuthService>()),
  accountHeld: () => answers.held,
  currentAccountId: () => (answers.held ? 'acc-1' : null),
  hasValidToken: () => answers.anonymous,
  storedTokenProvider: () => (answers.anonymous ? 'anonymous' : null),
  handleCloudSessionRejected: () => true,
}))

vi.mock('@/stores/blocked-singers-store', async (importOriginal) => ({
  ...(await importOriginal<typeof BlockedSingers>()),
  readBlockedSingers: vi.fn(async () =>
    answers.hold ? new Promise(() => {}) : answers.read,
  ),
  unblockSingerAndShow: vi.fn(async () =>
    answers.hold ? new Promise(() => {}) : answers.unblock,
  ),
}))

vi.mock('./sign-in-state', () => ({ openSignIn: vi.fn() }))

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** Noon on 20 September, in UTC: every "Blocked" below counts from it. */
const NOW = Date.parse('2026-09-20T12:00:00Z')

/** Every way of saying when a singer was blocked. */
const BLOCKS: BlockedSinger[] = [
  { userId: 'ada', displayName: 'Ada', createdAt: '2026-09-20T08:00:00Z' },
  { userId: 'ben', displayName: 'Ben', createdAt: '2026-09-19T08:00:00Z' },
  {
    userId: 'grace',
    displayName: 'Grace Hopper',
    createdAt: '2026-09-17T12:00:00Z',
  },
  { userId: 'cleo', displayName: 'Cleo', createdAt: '2026-08-21T12:00:00Z' },
  { userId: 'dev', displayName: 'Dev', createdAt: '2026-07-22T12:00:00Z' },
  { userId: 'eve', displayName: 'Eve', createdAt: 'not a date' },
]

/** The singers' own names, as they wrote them. */
const NAMES = BLOCKS.map((singer) => singer.displayName)

let view: RenderedShell | null = null

const settle = async (): Promise<void> => {
  for (let i = 0; i < 3; i++) {
    await new Promise((resolve) => setTimeout(resolve, 0))
  }
}

async function open(): Promise<HTMLElement> {
  view = renderShell(() => <BlockedSingersScreen />)
  await settle()
  return view.container
}

beforeEach(() => {
  setAppLocale('en-XA')
  answers.held = true
  answers.anonymous = false
  answers.hold = false
  answers.read = { status: 'ok', blocks: BLOCKS }
  answers.unblock = { status: 'unblocked' }
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(NOW)
})

afterEach(() => {
  view?.unmount()
  view = null
  vi.useRealTimers()
})

describe('the Blocked singers screen in the pseudo-language', () => {
  it('lists every singer, when each was blocked and their Unblock in the layer’s words, and leaves only names', async () => {
    const root = await open()

    expect(root.querySelectorAll('[data-blocked]')).toHaveLength(BLOCKS.length)
    for (const button of root.querySelectorAll('[data-unblock]')) {
      expect(button.getAttribute('aria-label')).toMatch(PSEUDO)
    }
    expect(plainEnglish(root, { names: NAMES })).toEqual([])
  })

  it('says the list is loading, then empty, in the layer’s words', async () => {
    answers.hold = true
    const loading = await open()
    expect(
      loading.querySelector('[data-testid="blocked-loading"]')?.textContent,
    ).toMatch(PSEUDO)
    expect(plainEnglish(loading)).toEqual([])
    view?.unmount()

    answers.hold = false
    answers.read = { status: 'ok', blocks: [] }
    const empty = await open()
    expect(
      empty.querySelector('[data-testid="blocked-empty"]')?.textContent,
    ).toMatch(PSEUDO)
    expect(plainEnglish(empty)).toEqual([])
  })

  it('unblocks in the layer’s words', async () => {
    const root = await open()
    answers.hold = true
    root.querySelector<HTMLButtonElement>('[data-unblock="grace"]')?.click()
    await settle()

    expect(root.querySelector('[data-unblock="grace"]')?.textContent).toMatch(
      PSEUDO,
    )
    expect(plainEnglish(root, { names: NAMES })).toEqual([])
  })

  it.each(['account', 'busy', 'server', 'unreachable'])(
    'says why an unblock failed in the layer’s words: %s',
    async (problem) => {
      answers.unblock = { status: problem }
      const root = await open()
      root.querySelector<HTMLButtonElement>('[data-unblock="grace"]')?.click()
      await settle()

      expect(
        root.querySelector('[data-testid="unblock-failed"]')?.textContent,
      ).toMatch(PSEUDO)
      expect(plainEnglish(root, { names: NAMES })).toEqual([])
    },
  )

  it.each<[string, () => void]>([
    [
      'signed out',
      () => {
        answers.held = false
      },
    ],
    [
      'a device with no account',
      () => {
        answers.held = false
        answers.anonymous = true
      },
    ],
    ...(
      [
        'refused',
        'suspended',
        'server',
        'unreachable',
        'missing',
      ] as ModerationProblem[]
    ).map((status): [string, () => void] => [
      status,
      () => {
        answers.read = { status }
      },
    ]),
  ])(
    'says why the list is not shown, and the way on, in the layer’s words: %s',
    async (_, arrange) => {
      arrange()
      const root = await open()

      expect(
        root.querySelector('[data-testid="blocked-failed"]'),
      ).not.toBeNull()
      expect(plainEnglish(root)).toEqual([])
    },
  )
})

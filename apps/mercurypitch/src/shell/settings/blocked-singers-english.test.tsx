// ============================================================
// The Blocked singers screen in English, word for word
// ============================================================
//
// What the screen draws with a singer's name or a count, held to its whole
// English: each row's Unblock as a screen reader names it, when each singer
// was blocked, why an unblock failed, and the note over a list that could
// not be read, whose words follow its bold title. The words themselves are
// held in blocked-list-english.test.ts. Written before the English moved
// into messages, and left as it was by the move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Defaults from '@/lib/defaults'

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  API_BASE_URL: 'http://api.test',
}))

vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  accountHeld: () => true,
  currentAccountId: () => 'acc-1',
  handleCloudSessionRejected: () => true,
}))

vi.mock('./sign-in-state', () => ({ openSignIn: vi.fn() }))

import { resetBlockedSingersForTests } from '@/stores/blocked-singers-store'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { BlockedSingersScreen } from './BlockedSingersScreen'

type Answer = { status: number; body?: unknown } | 'offline'

/** Noon on 20 September, in UTC: every "Blocked" below counts from it. */
const NOW = Date.parse('2026-09-20T12:00:00Z')

const BLOCKS = {
  blocks: [
    { userId: 'ada', displayName: 'Ada', createdAt: '2026-09-20T08:00:00Z' },
    {
      userId: 'grace',
      displayName: 'Grace Hopper',
      createdAt: '2026-09-17T12:00:00Z',
    },
    { userId: 'ben', displayName: 'Ben', createdAt: '2026-07-22T12:00:00Z' },
  ],
}

let answers: Answer[] = []
let view: RenderedShell | null = null

const settle = async (): Promise<void> => {
  for (let i = 0; i < 3; i++) {
    await new Promise((resolve) => setTimeout(resolve, 0))
  }
}

const q = (selector: string): HTMLElement | null =>
  document.querySelector<HTMLElement>(selector)

async function open(): Promise<void> {
  view = renderShell(() => <BlockedSingersScreen />)
  await settle()
}

beforeEach(() => {
  answers = []
  resetBlockedSingersForTests()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(NOW)
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => {
      const next = answers.shift() ?? { status: 500 }
      if (next === 'offline') throw new TypeError('Failed to fetch')
      return Response.json(next.body ?? {}, { status: next.status })
    }),
  )
})

afterEach(() => {
  view?.unmount()
  view = null
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('each blocked singer, word for word', () => {
  it('says when each was blocked, and names each Unblock for a screen reader', async () => {
    answers = [{ status: 200, body: BLOCKS }]
    await open()

    expect(
      [...document.querySelectorAll('[data-blocked]')].map((row) => [
        row.querySelector('.mp-set-row__sub')?.textContent,
        row.querySelector('[data-unblock]')?.getAttribute('aria-label'),
      ]),
    ).toEqual([
      ['Blocked today', 'Unblock Ada'],
      ['Blocked 3 days ago', 'Unblock Grace Hopper'],
      ['Blocked 2 months ago', 'Unblock Ben'],
    ])
  })
})

describe('an unblock that failed, word for word', () => {
  it('names the singer it could not unblock, when the server failed', async () => {
    answers = [{ status: 200, body: BLOCKS }, { status: 500 }]
    await open()

    q('[data-unblock="grace"]')?.click()
    await settle()

    expect(q('[data-testid="unblock-failed"]')?.textContent).toBe(
      'Could not unblock Grace Hopper. Mercury Pitch could not answer just now. Try again in a moment.',
    )
  })

  it('names the singer it could not unblock, with no connection', async () => {
    answers = [{ status: 200, body: BLOCKS }, 'offline']
    await open()

    q('[data-unblock="ben"]')?.click()
    await settle()

    expect(q('[data-testid="unblock-failed"]')?.textContent).toBe(
      'Could not unblock Ben. Check the connection and try again.',
    )
  })
})

describe('a list that could not be read, word for word', () => {
  it('says so in one line, its words after the bold title, when the server failed', async () => {
    answers = [{ status: 500 }]
    await open()
    const note = q('[data-testid="blocked-failed"] p')

    expect(note?.querySelector('strong')?.textContent).toBe(
      'Could not load the singers you blocked.',
    )
    expect(note?.textContent).toBe(
      'Could not load the singers you blocked. Mercury Pitch could not answer just now. Try again in a moment.',
    )
  })

  it('says so in one line, its words after the bold title, with no connection', async () => {
    answers = ['offline']
    await open()

    expect(q('[data-testid="blocked-failed"] p')?.textContent).toBe(
      'Could not load the singers you blocked. Check the connection and try again.',
    )
  })
})

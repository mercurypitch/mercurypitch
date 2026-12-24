// ============================================================
// The Legend room's dock and its consent, in English, word for word
// ============================================================
//
// What the room itself draws over the door's foot (Sing it, Practice and the
// notes over them, signed in and out, after a yes and while a take saves)
// and the sheet it asks in before a first ranked take. The sheet asks to put
// the singer's name on a public board, so it is held whole: every word it
// says, in order. Written before the English moved into messages, and left
// as it was by the move, so a word that read differently after it fails
// here.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { WeeklyChallenge } from '@/features/challenges/weekly-service'

const auth = vi.hoisted(() => ({ signedIn: true }))
const start = vi.hoisted(() => vi.fn())

vi.mock('../settings/account-state', () => ({
  accountSignedIn: () => auth.signedIn,
  refreshAccount: vi.fn(async () => undefined),
}))

vi.mock('../settings/sign-in-state', () => ({ openSignIn: vi.fn() }))

vi.mock('./legend-take', () => ({
  createLegendTake: () => ({
    state: () => ({ phase: 'idle', run: 0 }),
    kind: () => 'practice',
    challenge: () => null,
    linePlaying: () => false,
    lineNote: () => null,
    start,
    stop: vi.fn(),
    done: vi.fn(),
    playLine: vi.fn(),
  }),
}))

vi.mock('@/features/challenges/weekly-service', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  readActiveWeekly: vi.fn(async () => ({
    status: 'ok',
    challenge: {
      id: 'legend-1',
      title: 'Vincero',
      description: '',
      targetItems: [],
      targetScore: 70,
      hearItUrl: null,
      endsAt: '2099-01-01T00:00:00Z',
      founderScore: null,
    } as unknown as WeeklyChallenge,
  })),
  getWeeklyBoard: vi.fn(async () => null),
  getWeeklyArchive: vi.fn(async () => []),
}))

vi.mock('@/features/challenges/board-consent', () => ({
  hasBoardConsent: vi.fn(async () => false),
  grantBoardConsent: vi.fn(async () => true),
}))

import { grantBoardConsent } from '@/features/challenges/board-consent'
import { whileFinalizing } from '@/features/challenges/challenge-result-store'
import type { RenderedShell } from '../render-for-test'
import { renderShell } from '../render-for-test'
import { wordsIn } from '../words-for-test'
import { LegendRoom } from './LegendRoom'

let view: RenderedShell | null = null

const settle = async (): Promise<void> => {
  for (let i = 0; i < 3; i += 1) {
    await new Promise((resolve) => setTimeout(resolve, 0))
  }
}

async function open(): Promise<void> {
  view = renderShell(() => <LegendRoom />)
  await settle()
}

function at(selector: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(selector)
  if (element === null) throw new Error(`Nothing at ${selector}`)
  return element
}

const dock = (): string[] => wordsIn(at('[data-testid="legend-dock"]'))

/** The consent's sheet: its name to a screen reader, and all it says. */
const consent = (): string[] => {
  const sheet = at('[data-testid="legend-consent"]')
  const dialog = sheet.closest('[role="dialog"]')
  return [`[${dialog?.getAttribute('aria-label')}]`, ...wordsIn(sheet)]
}

const CONSENT = [
  '[Sing it for the board?]',
  'Sing it for the board?',
  "A ranked take puts your display name and score on this Legend's public board, and keeps them on its podium after it closes. You can turn public boards off again on the Account screen at any time, and past podiums hide your name when you do.",
  'Prefer not to? Sing it as practice: nothing is recorded to the board.',
  'Show my name on public boards',
  'Practice without ranking',
  'Not now',
]

const NOTE = 'Sing it puts one take on the board; practice is never recorded.'

beforeEach(() => {
  auth.signedIn = true
  vi.mocked(grantBoardConsent).mockReset().mockResolvedValue(true)
})

afterEach(() => {
  view?.unmount()
  view = null
})

describe('the dock, word for word', () => {
  it('offers Sing it and Practice, and says what each does', async () => {
    await open()

    expect(dock()).toEqual(['Sing it', 'Practice', NOTE])
  })

  it('asks a phone with no account to sign in to sing it', async () => {
    auth.signedIn = false
    await open()

    expect(dock()).toEqual(['Sign in to sing it', 'Practice', NOTE])
  })

  it('says a take is still saving', async () => {
    await open()
    let finish: () => void = () => undefined
    const saving = whileFinalizing(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve
        }),
      'native-room',
    )

    expect(dock()).toEqual([
      'Saving your last take',
      'Sing it',
      'Practice',
      NOTE,
    ])
    finish()
    await saving
  })
})

describe('the consent to the public board, word for word', () => {
  it('says exactly what a yes puts on the board, and how to take it back', async () => {
    await open()
    at('[data-testid="legend-sing"]').click()

    expect(consent()).toEqual(CONSENT)
  })

  it('says a yes that could not be saved, over the same words', async () => {
    vi.mocked(grantBoardConsent).mockResolvedValue(false)
    await open()
    at('[data-testid="legend-sing"]').click()
    at('[data-testid="legend-consent-yes"]').click()
    await settle()

    expect(consent()).toEqual([
      ...CONSENT.slice(0, 4),
      'Could not save that. Try again.',
      ...CONSENT.slice(4),
    ])
  })

  it('says the singer is on the board after a yes, and what to tap', async () => {
    await open()
    at('[data-testid="legend-sing"]').click()
    at('[data-testid="legend-consent-yes"]').click()
    await settle()

    expect(dock()).toEqual([
      'You have joined the board. Tap Sing it to start.',
      'Sing it',
      'Practice',
      NOTE,
    ])
    expect(start).not.toHaveBeenCalled()
  })
})

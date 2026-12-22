// ============================================================
// The Legend room's dock and consent in the pseudo-language
// ============================================================
//
// What the room itself draws over the door's foot (Sing it, Practice and the
// notes over them, signed in and out, after a yes and while a take saves)
// and the sheet it asks in before a first ranked take, with its name and the
// line a yes that did not save leaves. Each is opened in English and then
// turned to the pseudo-language: all of it comes through the language layer
// (legend-room.messages.ts), and nothing is left in plain English.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { WeeklyChallenge } from '@/features/challenges/weekly-service'

const auth = vi.hoisted(() => ({ signedIn: true }))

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
    start: vi.fn(),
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
import { setAppLocale } from '@/lib/i18n/locale'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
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

function at(selector: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(selector)
  if (element === null) throw new Error(`Nothing at ${selector}`)
  return element
}

const press = (testId: string): void => at(`[data-testid="${testId}"]`).click()

const dock = (): HTMLElement => at('[data-testid="legend-dock"]')

/** The consent's sheet, from the dialog that carries its name. */
function consent(): HTMLElement {
  const dialog = at('[data-testid="legend-consent"]').closest<HTMLElement>(
    '[role="dialog"]',
  )
  if (dialog === null) throw new Error('the consent is in no dialog')
  return dialog
}

/** What is left in English, and how many lines are said, in the other language. */
function leftInEnglish(root: () => HTMLElement): {
  left: string[]
  lines: number
} {
  setAppLocale('en-XA')
  const found = {
    left: plainEnglish(root()),
    lines: wordsIn(root()).length,
  }
  setAppLocale('en')
  return found
}

beforeEach(() => {
  auth.signedIn = true
  vi.mocked(grantBoardConsent).mockReset().mockResolvedValue(true)
})

async function open(): Promise<void> {
  view = renderShell(() => <LegendRoom />)
  await settle()
}

afterEach(() => {
  view?.unmount()
  view = null
})

describe('the dock in the pseudo-language', () => {
  it('leaves nothing in English, signed in or not', async () => {
    await open()
    expect(leftInEnglish(dock)).toEqual({ left: [], lines: 3 })
    view?.unmount()

    auth.signedIn = false
    await open()
    expect(leftInEnglish(dock)).toEqual({ left: [], lines: 3 })
  })

  it('leaves nothing in English while a take saves', async () => {
    await open()
    let finish: () => void = () => undefined
    const saving = whileFinalizing(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve
        }),
      'native-room',
    )

    expect(leftInEnglish(dock)).toEqual({ left: [], lines: 4 })
    finish()
    await saving
  })
})

describe('the consent in the pseudo-language', () => {
  it('leaves nothing in English, its name and a yes that did not save among it', async () => {
    vi.mocked(grantBoardConsent).mockResolvedValue(false)
    await open()
    press('legend-sing')
    // The sheet's own name, its title, two paragraphs and three buttons.
    expect(leftInEnglish(consent)).toEqual({ left: [], lines: 7 })

    press('legend-consent-yes')
    await settle()
    expect(leftInEnglish(consent)).toEqual({ left: [], lines: 8 })
  })

  it('leaves nothing in English once the singer is on the board', async () => {
    await open()
    press('legend-sing')
    press('legend-consent-yes')
    await settle()

    expect(leftInEnglish(dock)).toEqual({ left: [], lines: 4 })
  })
})

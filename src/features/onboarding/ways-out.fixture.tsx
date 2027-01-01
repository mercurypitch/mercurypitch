// ============================================================
// First Light's frame and its ways out, state by state
// ============================================================
//
// What the flow draws around its beats: its own name, the "Not now" at the
// top right of a beat, and the "are you sure?" that a way out asks before it
// skips something (skip-confirm.tsx). Two beats also say what only the flow
// knows: the day of the newest voiceprint, and that a card was shared. The
// English pins and the pseudo-language walk read the same states.
//
// The flow is the real one over the fakes of FirstLight.fixture.tsx, so a
// test file that reads this registers them as FirstLight.test.tsx does.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { vi } from 'vitest'
import type { FeaturedPromo } from '@/db/services/billing-service'
import { openBeat, recordVoiceprint, resetOnboarding, savedVoiceprints, } from '@/stores/onboarding-store'
import { setActiveTab } from '@/stores/ui-store'
import { browserIn } from '@/tests/helpers/browser-in'
import { answerThePlan, forgetThePlan } from '@/tests/helpers/plan-answers'
import { FirstLight } from './FirstLight'
import { mocks, SAVED_PRINT, VOICEPRINT } from './FirstLight.fixture'
import type { Beat } from './flow'

/** A launch gift of so many free separations, and no offer that ends. */
const giftOf = (credits: number): FeaturedPromo =>
  ({ code: 'LAUNCH', credits, expiresAt: null, offer: null }) as FeaturedPromo

/** The flow as someone new to it finds it. Call it before each. */
export function begin(): void {
  // The day of a voiceprint is in the order of the browser's country.
  browserIn('en-US')
  localStorage.clear()
  forgetThePlan()
  setActiveTab('home')
  resetOnboarding()
  mocks.setOffer(null)
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  // Jsdom has no canvas, and says so each time one is asked for.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  // The plates and the star field ask for it, and the test's page has none.
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

/** Puts back what a state left behind it. Call it after each. */
export function clearAway(): void {
  cleanup()
  mocks.setOffer(null)
  mocks.isNew = false
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  forgetThePlan()
  localStorage.clear()
  resetOnboarding()
}

/** The flow, open on a beat. */
export async function at(name: Beat): Promise<HTMLElement> {
  if (name === 'twin') recordVoiceprint(VOICEPRINT)
  const { container } = render(() => <FirstLight />)
  openBeat(name)
  await waitFor(() => {
    if (container.querySelector(`[data-beat="${name}"]`) === null)
      throw new Error(`First Light draws no ${name}`)
  })
  return container
}

/** Everything the flow says, its beat aside: the frame's name and the rail. */
export async function frameOf(name: Beat): Promise<HTMLElement> {
  const frame = (await at(name)).querySelector('[data-onboarding-flow]')
  frame?.querySelector(`[data-beat="${name}"]`)?.remove()
  return frame as HTMLElement
}

/** The question on the screen. */
const asked = (): HTMLElement => screen.getByRole('alertdialog')

/** The welcome's close, tapped. */
const leaveTheWelcome = async (): Promise<HTMLElement> => {
  await at('sky')
  fireEvent.click(screen.getByRole('button', { name: 'Skip the intro' }))
  return asked()
}

/** A beat's "Not now", tapped. */
const notNow = async (name: Beat): Promise<HTMLElement> => {
  await at(name)
  fireEvent.click(screen.getByRole('button', { name: 'Not now' }))
  return asked()
}

/** A voiceprint is on this device already. */
const withASavedPrint = async (): Promise<void> => {
  localStorage.setItem(
    'mercurypitch.voiceprints.v1',
    JSON.stringify([SAVED_PRINT]),
  )
  render(() => <FirstLight />)
  await waitFor(() => {
    if (savedVoiceprints().length === 0) throw new Error('not read yet')
  })
  cleanup()
}

/** Each question a way out asks, with what staying gets. */
export const QUESTIONS = {
  'the intro, with everything ahead': () => {
    mocks.setOffer(giftOf(5))
    return leaveTheWelcome()
  },
  'the intro, with a gift of one song': () => {
    mocks.setOffer(giftOf(1))
    return leaveTheWelcome()
  },
  'the intro, with a voiceprint saved': async () => {
    await withASavedPrint()
    return leaveTheWelcome()
  },
  'the intro, for somebody new': () => {
    mocks.isNew = true
    return leaveTheWelcome()
  },
  'the intro, with the plan answered': () => {
    answerThePlan()
    return leaveTheWelcome()
  },
  'the voiceprint': () => notNow('fork'),
  'the plan': () => notNow('questions'),
} satisfies Record<string, () => Promise<HTMLElement>>

export type Question = keyof typeof QUESTIONS

/** One part of a beat, once it says something. */
const spoken = (root: HTMLElement, selector: string): Promise<HTMLElement> =>
  waitFor(() => {
    const part = root.querySelector<HTMLElement>(selector)
    if (part === null || part.textContent === '')
      throw new Error(`nothing said in ${selector} yet`)
    return part
  })

/** What the flow hands a beat to say. */
export const HANDED = {
  'the day of the newest voiceprint': async () => {
    await withASavedPrint()
    return spoken(await at('fork'), 'h1 + p')
  },
  'a card saved, its link on the clipboard': async () => {
    const root = await at('twin')
    fireEvent.click(screen.getByRole('button', { name: 'Share now' }))
    return spoken(root, '[role="status"]')
  },
} satisfies Record<string, () => Promise<HTMLElement>>

export type Handed = keyof typeof HANDED

/** Every beat of the flow, in its order. */
export const BEATS: readonly Beat[] = [
  'sky',
  'first-light',
  'fork',
  'prints',
  'voiceprint',
  'twin',
  'keep',
  'questions',
  'map',
]

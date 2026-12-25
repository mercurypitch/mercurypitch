// The Ear Quiz's row on the bench, and the one under a finished run's plate:
// for an ear nothing has measured, closed for good by its own Close, and
// after an exercise once.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { seal } from '@/features/ear-lab/ear-record.fixture'
import type { RoomPlate } from '@/features/ear-lab/stage-room'
import { EAR_QUIZ_PAGE, QUIZ_OFFER_KEY, resetQuizOffer, } from '@/lib/ear/quiz-offer'
import { QUIZ_OFFER } from '@/lib/ear/quiz-offer.messages'
import { GUIDE_FUNNEL_STORAGE_KEY } from '@/lib/guide-funnel'
import type * as GpuGateModule from '@/lib/merc/gpu-gate'
import { resetEarLabStore } from '@/stores/ear-lab-store'
import { MercBench } from './MercBench'
import { practicePlate, ratingPlate, readingPlate } from './plates.fixture'
import { QuizOfferAfterRun } from './QuizOffer'
import type { PlateAction } from './room-policy'

/** The build: the web's, until a case makes it a native one. */
const build = vi.hoisted(() => ({ native: false }))
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
}))
// jsdom has no WebGL: Merc is his still.
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) => ({
  ...(await importOriginal<typeof GpuGateModule>()),
  canRunLiveMerc: (): boolean => false,
}))

const offer = (): HTMLElement | null => screen.queryByTestId('ear-quiz-offer')
const bench = () => render(() => <MercBench onNavigate={() => undefined} />)
/** Presses the row without leaving the page, and says what was counted. */
const counted = (): string[] => {
  localStorage.removeItem(GUIDE_FUNNEL_STORAGE_KEY)
  const link = screen.getByRole('link', {
    name: new RegExp(QUIZ_OFFER.ask, 'u'),
  })
  link.addEventListener('click', (event) => event.preventDefault())
  fireEvent.click(link)
  return (
    JSON.parse(localStorage.getItem(GUIDE_FUNNEL_STORAGE_KEY) ?? '[]') as {
      event: string
    }[]
  ).map((entry) => entry.event)
}

beforeEach(() => {
  resetEarLabStore()
  resetQuizOffer()
  build.native = false
})
afterEach(cleanup)

describe("the Ear Quiz on the Ear Lab's bench", () => {
  it('is a link to its page', () => {
    bench()

    expect(
      screen.getByRole('link', { name: new RegExp(QUIZ_OFFER.ask, 'u') }),
    ).toHaveAttribute('href', EAR_QUIZ_PAGE)
    expect(counted()).toEqual(['quiz_offer_lab'])
  })

  it('is not in the phone app, which has no quiz', () => {
    build.native = true
    bench()

    expect(screen.getByTestId('merc-bench')).toBeInTheDocument()
    expect(offer()).toBeNull()
  })

  it('stays closed once closed', () => {
    bench()
    fireEvent.click(screen.getByRole('button', { name: QUIZ_OFFER.close }))
    expect(offer()).toBeNull()

    cleanup()
    bench()
    expect(offer()).toBeNull()
  })

  it('goes with a calibration', () => {
    seal(12)
    bench()

    expect(offer()).toBeNull()
  })

  it('is gone on the way back from a quiz that was played', () => {
    bench()
    // The quiz's own page wrote it, and Back brings this one as it was left.
    localStorage.setItem(QUIZ_OFFER_KEY, 'played')
    fireEvent(window, new Event('pageshow'))

    expect(offer()).toBeNull()
  })
})

describe('the Ear Quiz after an ear exercise', () => {
  const again: PlateAction = { kind: 'again', label: '' }
  const after = (
    plate: RoomPlate | null = ratingPlate(),
    next: PlateAction = again,
  ): void => {
    cleanup()
    render(() => <QuizOfferAfterRun plate={plate} next={next} />)
  }

  it('comes once', () => {
    after()
    expect(offer()).not.toBeNull()
    expect(counted()).toEqual(['quiz_offer_run'])

    after()
    expect(offer()).toBeNull()
  })

  it('is neither drawn nor used up in the phone app', () => {
    build.native = true
    after()

    expect(offer()).toBeNull()
    expect(localStorage.getItem(QUIZ_OFFER_KEY)).toBe('open')
  })

  it("comes at the end of today's three, and never between two of them", () => {
    after(ratingPlate(), { kind: 'today', drillId: 'home', label: '' })
    expect(offer()).toBeNull()

    after(ratingPlate(), { kind: 'today-done', label: '' })
    expect(offer()).not.toBeNull()
  })

  it.each([
    ['no plate', () => null],
    ['a staircase with no reading', () => readingPlate({ value: null })],
    ['a rated run with no rounds', () => ratingPlate({ rounds: 0 })],
    ['a pair practice', () => practicePlate()],
  ])('waits for a run that leaves a number: %s', (_, plate) => {
    after(plate())
    expect(offer()).toBeNull()

    after(readingPlate())
    expect(offer()).not.toBeNull()
  })

  it('does not come to an ear with a calibration', () => {
    seal(12)
    after()

    expect(offer()).toBeNull()
  })
})

// ============================================================
// UserSurveyModal — what the funnel hears of each opening
// ============================================================
//
// The GH #97 survey's answers are rows, and no row says how many people were
// asked. These events do: `feedback_survey_shown` as the survey opens, then
// at most one of `feedback_survey_sent` (the answer was saved) and
// `feedback_survey_skipped` (it closed without one). They are read off the
// wire here, the bodies the beacon posts, and off the GA4 mirror, because
// those are the two places a typed line, or a role picked, must never reach.

import { fireEvent, render, screen, waitFor } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Consent from '@/lib/consent'
import type * as Defaults from '@/lib/defaults'

vi.mock('@/db/services/survey-service', () => ({
  submitSurvey: vi.fn(async () => ({ id: 'r1' })),
}))

// The beacon posts only when the build has an API; give it one.
vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<typeof Defaults>()),
  API_BASE_URL: 'https://api.example.test',
}))

// The Google tag is inert under test, so this records what it would be handed.
const { trackGa4Event } = vi.hoisted(() => ({ trackGa4Event: vi.fn() }))
vi.mock('@/lib/consent', async (importOriginal) => ({
  ...(await importOriginal<typeof Consent>()),
  trackGa4Event,
}))

import UserSurveyModal from '@/components/UserSurveyModal'
import { submitSurvey } from '@/db/services/survey-service'

const save = vi.mocked(submitSurvey)
const fetchMock = vi.fn<typeof fetch>(async () => new Response(null))

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  save.mockReset()
  fetchMock.mockClear()
  trackGa4Event.mockClear()
  vi.stubGlobal('fetch', fetchMock)
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
})
afterEach(() => {
  vi.runOnlyPendingTimers()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const QUESTION =
  'What were you trying to do the last time the app got in your way?'
const ANSWER = 'The tuner lost my low notes'

const skipButton = () => screen.getByTestId('survey-skip')
const submitButton = () => screen.getByTestId('survey-submit')
const typeAnswer = (text: string) =>
  fireEvent.input(screen.getByLabelText(QUESTION), { target: { value: text } })
/** The close X in the survey's corner. */
const closeXButton = () => screen.getByRole('button', { name: 'Close survey' })
/** The prompt's arming delay, after which Skip, the X and Escape close it. */
const armed = () => vi.advanceTimersByTimeAsync(3200)

interface Heard {
  event: string
  metrics?: unknown
}

/** Every event the beacon posted, in order: its name and its metrics. */
function heard(): Heard[] {
  return fetchMock.mock.calls.map(([url, init]) => {
    expect(String(url)).toBe('https://api.example.test/api/mirror/event')
    const { event, metrics } = JSON.parse(String(init?.body)) as Heard
    return { event, metrics }
  })
}

const shown = (self: 0 | 1): Heard => ({
  event: 'feedback_survey_shown',
  metrics: { self },
})
const sent = (self: 0 | 1): Heard => ({
  event: 'feedback_survey_sent',
  metrics: { self },
})
const skipped = (self: 0 | 1, typed: 0 | 1, picked: 0 | 1): Heard => ({
  event: 'feedback_survey_skipped',
  metrics: { self, typed, picked },
})

/** Picks a role ("I am a…") by its name. */
const pickRole = (name: string) =>
  fireEvent.click(screen.getByRole('button', { name }))

/** A save held open until the test answers it: a row, or null for a failure. */
function holdSave(): (saved: { id: string } | null) => void {
  let answer!: (saved: { id: string } | null) => void
  save.mockReturnValueOnce(
    new Promise<{ id: string } | null>((resolve) => {
      answer = resolve
    }) as ReturnType<typeof submitSurvey>,
  )
  return answer
}

describe('UserSurveyModal — the timed prompt in the funnel', () => {
  it('sends shown and then sent for an answer saved, as self 0', async () => {
    const onClose = vi.fn()
    render(() => <UserSurveyModal mode="onboarding" onClose={onClose} />)
    typeAnswer(ANSWER)

    fireEvent.click(submitButton())

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(heard()).toEqual([shown(0), sent(0)])
  })

  it('counts Skip on an empty box as skipped with nothing typed', async () => {
    const onClose = vi.fn()
    render(() => <UserSurveyModal mode="onboarding" onClose={onClose} />)
    await armed()

    fireEvent.click(skipButton())

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(heard()).toEqual([shown(0), skipped(0, 0, 0)])
  })

  it('counts Escape on an empty box as skipped with nothing typed', async () => {
    const onClose = vi.fn()
    render(() => <UserSurveyModal mode="onboarding" onClose={onClose} />)
    await armed()

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(heard()).toEqual([shown(0), skipped(0, 0, 0)])
  })

  // A click outside never closes the survey, so it ends nothing.
  it('sends nothing for a click outside, which leaves the prompt open', async () => {
    const onClose = vi.fn()
    render(() => <UserSurveyModal mode="onboarding" onClose={onClose} />)
    await armed()
    typeAnswer(ANSWER)

    fireEvent.click(screen.getByTestId('user-survey-modal'))

    expect(onClose).not.toHaveBeenCalled()
    expect(heard()).toEqual([shown(0)])
  })

  // Escape waits while words are typed, so Skip is the prompt's close with words in the box.
  it('counts Skip with words in the box as skipped and typed', async () => {
    const onClose = vi.fn()
    render(() => <UserSurveyModal mode="onboarding" onClose={onClose} />)
    await armed()
    typeAnswer(ANSWER)

    fireEvent.click(skipButton())

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(heard()).toEqual([shown(0), skipped(0, 1, 0)])
  })

  it('counts Skip after a pick alone as skipped, picked and not typed', async () => {
    const onClose = vi.fn()
    render(() => <UserSurveyModal mode="onboarding" onClose={onClose} />)
    await armed()
    pickRole('Singer / Vocalist')

    fireEvent.click(skipButton())

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(heard()).toEqual([shown(0), skipped(0, 0, 1)])
  })

  // Escape waits while a role is picked, as it does while words are typed.
  it('sends nothing for an Escape with a role picked, which leaves the prompt open', async () => {
    const onClose = vi.fn()
    render(() => <UserSurveyModal mode="onboarding" onClose={onClose} />)
    await armed()
    pickRole('Guitarist')

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })

    expect(onClose).not.toHaveBeenCalled()
    expect(heard()).toEqual([shown(0)])
  })

  // The X waits out the arming delay as Skip does, so a tap that lands on it
  // as the prompt appears ends nothing.
  it('sends nothing for the X before arming, which leaves the prompt open', () => {
    const onClose = vi.fn()
    render(() => <UserSurveyModal mode="onboarding" onClose={onClose} />)
    pickRole('Guitarist')

    fireEvent.click(closeXButton())

    expect(onClose).not.toHaveBeenCalled()
    expect(heard()).toEqual([shown(0)])
  })

  // The same endings, flag for flag, as Skip's cases above.
  it.each<[string, () => void, Heard]>([
    ['an empty box', () => undefined, skipped(0, 0, 0)],
    ['a role picked', () => pickRole('Guitarist'), skipped(0, 0, 1)],
    [
      'a role picked and words typed',
      () => {
        pickRole('Guitarist')
        typeAnswer(ANSWER)
      },
      skipped(0, 1, 1),
    ],
  ])(
    'counts the X after arming, with %s, as skipped as Skip does',
    async (_, fill, ending) => {
      const onClose = vi.fn()
      render(() => <UserSurveyModal mode="onboarding" onClose={onClose} />)
      await armed()
      fill()

      fireEvent.click(closeXButton())

      expect(onClose).toHaveBeenCalledTimes(1)
      expect(save).not.toHaveBeenCalled()
      expect(heard()).toEqual([shown(0), ending])
    },
  )

  it('sends shown alone for a prompt left open, as when the page goes', () => {
    const { unmount } = render(() => (
      <UserSurveyModal mode="onboarding" onClose={vi.fn()} />
    ))
    typeAnswer(ANSWER)

    unmount()

    expect(heard()).toEqual([shown(0)])
  })
})

describe('UserSurveyModal — the survey opened from Account in the funnel', () => {
  it('sends shown and then sent for an answer saved, as self 1', async () => {
    const onClose = vi.fn()
    render(() => <UserSurveyModal mode="feedback" onClose={onClose} />)
    typeAnswer(ANSWER)

    fireEvent.click(submitButton())

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(heard()).toEqual([shown(1), sent(1)])
  })

  it('counts Close with words in the box as skipped and typed', () => {
    render(() => <UserSurveyModal mode="feedback" onClose={vi.fn()} />)
    typeAnswer(ANSWER)

    fireEvent.click(skipButton())

    expect(heard()).toEqual([shown(1), skipped(1, 1, 0)])
  })

  it('does not count spaces and line breaks as typed', () => {
    render(() => <UserSurveyModal mode="feedback" onClose={vi.fn()} />)
    typeAnswer('   \n  ')

    fireEvent.click(skipButton())

    expect(heard()).toEqual([shown(1), skipped(1, 0, 0)])
  })

  it('counts the X at once, with nothing armed to wait for', () => {
    render(() => <UserSurveyModal mode="feedback" onClose={vi.fn()} />)
    typeAnswer(ANSWER)

    fireEvent.click(closeXButton())

    expect(save).not.toHaveBeenCalled()
    expect(heard()).toEqual([shown(1), skipped(1, 1, 0)])
  })

  it('counts Close with a role picked and words typed as both', () => {
    render(() => <UserSurveyModal mode="feedback" onClose={vi.fn()} />)
    pickRole('Producer / Songwriter')
    typeAnswer(ANSWER)

    fireEvent.click(skipButton())

    expect(heard()).toEqual([shown(1), skipped(1, 1, 1)])
  })

  // `typed` is about the box alone: a pick does not count as typed.
  it('counts a role picked and then unpicked as not picked', () => {
    render(() => <UserSurveyModal mode="feedback" onClose={vi.fn()} />)
    pickRole('Just exploring')
    pickRole('Just exploring')

    fireEvent.click(skipButton())

    expect(heard()).toEqual([shown(1), skipped(1, 0, 0)])
  })

  it('reports one ending only: a second Close and the unmount after it send nothing', () => {
    const { unmount } = render(() => (
      <UserSurveyModal mode="feedback" onClose={vi.fn()} />
    ))
    fireEvent.click(skipButton())

    fireEvent.click(skipButton())
    unmount()

    expect(heard()).toEqual([shown(1), skipped(1, 0, 0)])
  })
})

// A failed save keeps the survey open with the answer in it, so the opening
// has not ended: what the singer does next decides it.
describe('UserSurveyModal — a failed save in the funnel', () => {
  it('sends sent once a retry saves the answer', async () => {
    save.mockResolvedValueOnce(null)
    const onClose = vi.fn()
    render(() => <UserSurveyModal mode="onboarding" onClose={onClose} />)
    typeAnswer(ANSWER)
    fireEvent.click(submitButton())
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1))
    await waitFor(() => expect(submitButton()).not.toBeDisabled())

    fireEvent.click(submitButton())

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    expect(heard()).toEqual([shown(0), sent(0)])
  })

  it('counts a close after it as skipped and typed', async () => {
    save.mockResolvedValueOnce(null)
    render(() => <UserSurveyModal mode="feedback" onClose={vi.fn()} />)
    typeAnswer(ANSWER)
    fireEvent.click(submitButton())
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1))
    await waitFor(() => expect(submitButton()).not.toBeDisabled())

    fireEvent.click(skipButton())

    expect(heard()).toEqual([shown(1), skipped(1, 1, 0)])
  })
})

// Close stays live while an answer is sending. Only the send knows whether
// an answer was saved, so a close in that moment waits for it.
describe('UserSurveyModal — a close while the answer is sending', () => {
  it('sends sent when the answer is saved after all', async () => {
    const answer = holdSave()
    render(() => <UserSurveyModal mode="feedback" onClose={vi.fn()} />)
    typeAnswer(ANSWER)
    fireEvent.click(submitButton())
    fireEvent.click(skipButton())
    expect(heard()).toEqual([shown(1)])

    answer({ id: 'r1' })

    await waitFor(() => expect(heard()).toEqual([shown(1), sent(1)]))
  })

  it('sends skipped and typed when the save fails', async () => {
    const answer = holdSave()
    render(() => <UserSurveyModal mode="feedback" onClose={vi.fn()} />)
    typeAnswer(ANSWER)
    fireEvent.click(submitButton())
    fireEvent.click(skipButton())

    answer(null)

    await waitFor(() => expect(heard()).toEqual([shown(1), skipped(1, 1, 0)]))
  })

  it('sends skipped and picked when a pick alone fails to save', async () => {
    const answer = holdSave()
    render(() => <UserSurveyModal mode="feedback" onClose={vi.fn()} />)
    pickRole('Musician (multi-instrument)')
    fireEvent.click(submitButton())
    fireEvent.click(skipButton())

    answer(null)

    await waitFor(() => expect(heard()).toEqual([shown(1), skipped(1, 0, 1)]))
  })
})

describe('UserSurveyModal — what the funnel never hears', () => {
  // One answer sent and one closed with words in the box and roles picked:
  // the two endings that happen with a line typed. Three roles in the second,
  // so a count of them could not pass for a flag.
  it('keeps the typed words and the roles out of every posted event and the GA4 mirror', async () => {
    const onClose = vi.fn()
    const first = render(() => (
      <UserSurveyModal mode="feedback" onClose={onClose} />
    ))
    pickRole('Singer / Vocalist')
    pickRole('Producer / Songwriter')
    typeAnswer(ANSWER)
    fireEvent.click(submitButton())
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
    first.unmount()
    render(() => <UserSurveyModal mode="feedback" onClose={vi.fn()} />)
    pickRole('Guitarist')
    pickRole('Musician (multi-instrument)')
    pickRole('Just exploring')
    typeAnswer(ANSWER)

    fireEvent.click(skipButton())

    const bodies = fetchMock.mock.calls.map(([, init]) => String(init?.body))
    expect(bodies).toHaveLength(4)
    for (const body of bodies) {
      expect(body).not.toContain(ANSWER)
      expect(body).not.toContain('tuner')
      for (const role of [
        'singer',
        'guitarist',
        'musician',
        'producer',
        'exploring',
      ]) {
        expect(body.toLowerCase()).not.toContain(role)
      }
    }
    // Numbers only, each a 0 or a 1: no length of the line, and no count of
    // the roles, rides along.
    expect(heard()).toEqual([shown(1), sent(1), shown(1), skipped(1, 1, 1)])
    for (const { metrics } of heard()) {
      for (const [key, value] of Object.entries(metrics as object)) {
        expect(['self', 'typed', 'picked']).toContain(key)
        expect([0, 1]).toContain(value)
      }
    }
    // GA4 is handed each event's name and nothing else.
    expect(trackGa4Event.mock.calls).toEqual([
      ['feedback_survey_shown'],
      ['feedback_survey_sent'],
      ['feedback_survey_shown'],
      ['feedback_survey_skipped'],
    ])
  })
})

// ============================================================
// The feedback survey, state by state
// ============================================================
//
// Two questions in a dialog of its own. It comes by itself once, when its way
// out waits three seconds, and it opens from Settings. The English pins and
// the pseudo-language walk read the same states, and the notices it leaves.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { vi } from 'vitest'
import UserSurveyModal from '@/components/UserSurveyModal'
import type { UserSurveyResponse } from '@/db/entities'
import * as SurveyService from '@/db/services/survey-service'
import { notifications, resetNotifications } from '@/stores/notifications-store'

/** An answer that was saved. */
const SAVED = { id: 'r1' } as UserSurveyResponse

const noop = (): void => undefined

/** A clock that moves when told to, and a server that saves. Call it before
 *  each. */
export function begin(): void {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  vi.spyOn(SurveyService, 'submitSurvey').mockResolvedValue(SAVED)
  resetNotifications()
}

/** Puts back what a state left behind it. Call it after each. */
export function clearAway(): void {
  cleanup()
  vi.runOnlyPendingTimers()
  vi.useRealTimers()
  vi.restoreAllMocks()
  resetNotifications()
}

/** The survey, opened by the app or from Settings. */
const survey = (mode: 'onboarding' | 'feedback'): HTMLElement =>
  render(() => <UserSurveyModal mode={mode} onClose={noop} />).container

const answer = (text: string): void => {
  fireEvent.input(screen.getByRole('textbox'), { target: { value: text } })
}

const send = (): void => {
  fireEvent.click(screen.getByTestId('survey-submit'))
}

/** Each state of the survey. */
export const SURVEYS = {
  'by itself, its way out not open yet': () => survey('onboarding'),
  'by itself, its way out open': async () => {
    const root = survey('onboarding')
    await vi.advanceTimersByTimeAsync(3_200)
    return root
  },
  'from Settings': () => survey('feedback'),
  'answered, and not sent yet': () => {
    const root = survey('feedback')
    answer('load my own song')
    return root
  },
  'on its way': () => {
    vi.mocked(SurveyService.submitSurvey).mockReturnValue(new Promise(noop))
    const root = survey('feedback')
    answer('load my own song')
    send()
    return root
  },
} satisfies Record<string, () => HTMLElement | Promise<HTMLElement>>

export type Survey = keyof typeof SURVEYS

/** The one notice on the screen. */
const notice = async (): Promise<string> => {
  await waitFor(() => {
    if (notifications().length === 0) throw new Error('no notice yet')
  })
  return notifications()
    .map((one) => one.message)
    .join(' | ')
}

/** Each notice that sending leaves, by how the sending went. */
export const SENDINGS = {
  sent: () => {
    survey('feedback')
    answer('load my own song')
    send()
    return notice()
  },
  failed: () => {
    vi.mocked(SurveyService.submitSurvey).mockResolvedValue(null)
    survey('feedback')
    answer('load my own song')
    send()
    return notice()
  },
  'failed, after the survey was closed': () => {
    let fail: () => void = noop
    vi.mocked(SurveyService.submitSurvey).mockReturnValue(
      new Promise((resolve) => {
        fail = () => resolve(null)
      }),
    )
    survey('feedback')
    answer('load my own song')
    send()
    fireEvent.click(screen.getByTestId('survey-skip'))
    fail()
    return notice()
  },
} satisfies Record<string, () => Promise<string>>

export type Sending = keyof typeof SENDINGS

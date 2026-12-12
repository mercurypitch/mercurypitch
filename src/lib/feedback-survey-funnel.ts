// ============================================================
// Feedback survey funnel — how often the GH #97 survey is shown, sent and skipped
// ============================================================
//
// The survey's answers are rows in userSurveyResponses, and no row says how
// many people were asked: a low answer rate could not be told from a prompt
// that rarely fires. These events count the asking. An opening reports
// `feedback_survey_shown` as it starts, then the first ending it is told of,
// `feedback_survey_sent` (the answer was saved) or `feedback_survey_skipped`
// (it closed with none), and nothing after that. An opening the page leaves
// behind reports no ending, so a report reads those as shown less sent less
// skipped.
//
// The numbers ride along as metrics, a 0 or a 1 each: `self` is 1 when the
// singer opened the survey from Account and 0 for the prompt the app times,
// and a skip's `typed` is 1 when the box held more than spaces as it closed,
// and its `picked` 1 when at least one role ("I am a…") was picked. Nothing
// typed is in an event, and neither is its length, nor which roles were
// picked or how many: these functions take yes-or-no answers only, and the
// worker keeps a 0 or a 1 under these names and nothing else
// (workers/db-worker/src/mirror-metrics.ts). GA4 is handed the event's name
// alone (trackFunnelTags in funnel.ts).
//
// `metricEvents` is FEEDBACK_SURVEY_FUNNEL_EVENTS itself, the list the
// db-worker builds its allowlist from, as the tours' tracker does.
// ============================================================

import type { FunnelMetrics } from '@/lib/funnel'
import { createFunnel } from '@/lib/funnel'
import type { FeedbackSurveyFunnelEvent } from '@/lib/funnel-event-catalog'
import { FEEDBACK_SURVEY_FUNNEL_EVENTS } from '@/lib/funnel-event-catalog'

const trackFeedbackSurvey = createFunnel<FeedbackSurveyFunnelEvent>({
  storageKey: 'feedback-survey.funnel.v1',
  label: 'feedback-survey-funnel',
  metricEvents: FEEDBACK_SURVEY_FUNNEL_EVENTS,
})

/** A yes or a no, as the funnel keeps it. */
const flag = (yes: boolean): 0 | 1 => (yes ? 1 : 0)

/** One opening of the survey, waiting to report how it ended. */
export interface SurveyOpening {
  /** The answer was saved. */
  sent: () => void
  /**
   * It closed with no answer saved. `typed`: the box held more than spaces.
   * `picked`: at least one role was picked.
   */
  skipped: (closing: { typed: boolean; picked: boolean }) => void
}

/**
 * Report that the survey opened (`self` when the singer opened it from
 * Account) and return its ending, which reports once: the first of `sent`
 * and `skipped` it is told of, and nothing after it.
 */
export function trackSurveyOpening(opened: { self: boolean }): SurveyOpening {
  const self = flag(opened.self)
  trackFeedbackSurvey('feedback_survey_shown', { self })
  let ended = false
  const end = (
    event: FeedbackSurveyFunnelEvent,
    metrics: FunnelMetrics,
  ): void => {
    if (ended) return
    ended = true
    trackFeedbackSurvey(event, metrics)
  }
  return {
    sent: () => end('feedback_survey_sent', { self }),
    skipped: (closing) =>
      end('feedback_survey_skipped', {
        self,
        typed: flag(closing.typed),
        picked: flag(closing.picked),
      }),
  }
}

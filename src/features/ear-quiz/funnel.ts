// ============================================================
// Ear Quiz — funnel instrumentation
// ============================================================
//
// How far people get (view, start, each round, result), whether they pass it
// on, and whether they go through to the Ear Lab. The result carries the
// quiz's three derived numbers and nothing else: no answers, no account. The
// transport is the shared one (src/lib/funnel.ts); this is the vocabulary.

import { createFunnel } from '@/lib/funnel'
import type { EarQuizFunnelEvent } from '@/lib/funnel-event-catalog'

export const trackEarQuiz = createFunnel<EarQuizFunnelEvent>({
  storageKey: 'earQuiz.funnel.v1',
  label: 'ear-quiz-funnel',
  metricEvents: ['ear_quiz_result'],
})

// ============================================================
// mirror-metrics — which numbers a funnel event may keep
// ============================================================
//
// The ingest stores an event's name and, for a few events, a small JSON of
// numbers. An event with no entry in METRIC_KEYS_BY_EVENT stores nothing, so a
// client cannot park arbitrary data in mirrorEvents by naming a key.
//
// One rule for every event that has an entry: an object payload (not an
// array) yields its filtered JSON (even `{}` when no key survives), anything
// else (a string, a number, null, an array) yields null. Values are numbers
// or null; a string never gets through, so free text cannot ride along. The
// feedback survey's events keep their numbers as yes or no alone, 0 or 1, so
// not even a length can ride along on those.
//
// A lesson event is held to more: the route refuses an answer whole unless
// all seven of its numbers are integers in range (lessonAnswerInBounds), and
// a view unless its three are (lessonViewInBounds), so no row they keep can
// carry a number the pages never send.
//
// The lookup is a Map, not an object: `cleanMirrorMetrics` takes the event
// name as a plain string, and `constructor` or `__proto__` must never find an
// allowlist through the prototype.

import type { FeedbackSurveyFunnelEvent, FunnelEventName, } from '../../../src/lib/funnel-event-catalog'
import { FEEDBACK_SURVEY_FUNNEL_EVENTS, TOUR_FUNNEL_EVENTS, } from '../../../src/lib/funnel-event-catalog'

// Derived numbers only (range/accuracy/steadiness) — never audio.
export const MIRROR_METRIC_KEYS: ReadonlySet<string> = new Set([
  'lowMidi',
  'highMidi',
  'semitones',
  'accuracy',
  'steadiness',
])

/**
 * The Ear Quiz's result (src/features/ear-quiz/funnel.ts): the smallest gap
 * in cents and slip in milliseconds the ear caught, and the longest tune in
 * notes. Derived numbers, as the Voice Mirror's are. They are what an honest
 * "sharper than most" would be worked out from one day.
 *
 * Two of them end in a value that is no measurement, so count these apart:
 * 200 cents and 200 ms are an ear that missed even the widest one asked, "200
 * or more", and 2 notes are an ear that caught no tune, since the shortest has
 * three.
 */
export const EAR_QUIZ_METRIC_KEYS: ReadonlySet<string> = new Set([
  'cents',
  'ms',
  'notes',
])

/**
 * Which tour, which step of it, and how many steps that run showed. Tour ids
 * never change and are integers.
 */
export const TOUR_METRIC_KEYS: ReadonlySet<string> = new Set([
  'tour',
  'step',
  'of',
])

/**
 * The GH #97 feedback survey's numbers, by event
 * (src/lib/feedback-survey-funnel.ts): `self` on all three, 1 when the singer
 * opened the survey from Account and 0 for the prompt the app times, and on
 * a skip `typed`, 1 when the box held more than spaces as it closed, and
 * `picked`, 1 when at least one role was picked. Keyed by the catalog's
 * names, so a survey event added there fails the typecheck here until it is
 * given its keys.
 */
export const FEEDBACK_SURVEY_METRIC_KEYS: Readonly<
  Record<FeedbackSurveyFunnelEvent, ReadonlySet<string>>
> = {
  feedback_survey_shown: new Set(['self']),
  feedback_survey_sent: new Set(['self']),
  feedback_survey_skipped: new Set(['self', 'typed', 'picked']),
}

/**
 * Events whose numbers are each a yes or a no, kept only as 0 or 1. Anything
 * else under one of their names is dropped: a count of the characters typed,
 * or of the roles picked, could otherwise ride along as a flag.
 */
const FLAG_EVENTS: ReadonlySet<string> = new Set<string>(
  FEEDBACK_SURVEY_FUNNEL_EVENTS,
)

/** Whether `value` may be stored: 0 or 1 on a flag event, else a number or null. */
function storable(flagsOnly: boolean, value: unknown): value is number | null {
  if (flagsOnly) return value === 0 || value === 1
  return typeof value === 'number' || value === null
}

/**
 * A lesson page's answer (src/features/lessons/kit/telemetry.ts): the page it
 * came from, the question's lesson and number (`l04-q1` is 4 and 1), whether
 * the visit's first answer to it was right (1 or 0), its number of options
 * for the guess correction (MASTER-PLAN § 9), the visit, and the consent it
 * was sent under (1 granted, 2 never asked). Each with its range, both ends
 * included.
 *
 * The pages are Lessons 1 to 28, Seasons 1 and 2, numbered on from one
 * season to the next. Every quiz asks questions `q1` to `q4` (the
 * 25 createQuiz sites in src/features/lessons, November 2026), so a fifth
 * question widens `q` here first. A question has 2 to 6 options, and `visit`
 * is the first, the second or a later one (telemetry.ts caps it at 3).
 */
export const LESSON_ANSWER_BOUNDS: ReadonlyMap<
  string,
  readonly [min: number, max: number]
> = new Map<string, readonly [number, number]>([
  ['page', [1, 28]],
  ['qLesson', [1, 28]],
  ['q', [1, 4]],
  ['firstTry', [0, 1]],
  ['k', [2, 6]],
  ['visit', [1, 3]],
  ['consent', [1, 2]],
])

/** The seven numbers a lesson answer keeps, read off its ranges. */
export const LESSON_ANSWER_METRIC_KEYS: ReadonlySet<string> = new Set(
  LESSON_ANSWER_BOUNDS.keys(),
)

/**
 * A lesson page's view (telemetry.ts sendLessonView): the page, the visit
 * and the consent, with an answer's ranges.
 */
export const LESSON_VIEW_BOUNDS: ReadonlyMap<
  string,
  readonly [min: number, max: number]
> = new Map<string, readonly [number, number]>([
  ['page', [1, 28]],
  ['visit', [1, 3]],
  ['consent', [1, 2]],
])

/** The three numbers a lesson view keeps. */
export const LESSON_VIEW_METRIC_KEYS: ReadonlySet<string> = new Set(
  LESSON_VIEW_BOUNDS.keys(),
)

function allInBounds(
  bounds: ReadonlyMap<string, readonly [number, number]>,
  metrics: unknown,
): boolean {
  if (typeof metrics !== 'object' || metrics === null) return false
  if (Array.isArray(metrics)) return false
  const record = metrics as Record<string, unknown>
  for (const [key, [min, max]] of bounds) {
    const value = Object.hasOwn(record, key) ? record[key] : undefined
    if (!Number.isInteger(value)) return false
    if ((value as number) < min || (value as number) > max) return false
  }
  return true
}

/**
 * Whether a lesson answer's metrics hold all seven numbers, each an integer
 * in its range. The route refuses the whole event when not: a lesson answer
 * with a number missing, fractional or out of range is not one the pages
 * send. A key outside the seven is dropped, as on every event.
 */
export function lessonAnswerInBounds(metrics: unknown): boolean {
  return allInBounds(LESSON_ANSWER_BOUNDS, metrics)
}

/** lessonAnswerInBounds for a lesson view's three numbers. */
export function lessonViewInBounds(metrics: unknown): boolean {
  return allInBounds(LESSON_VIEW_BOUNDS, metrics)
}

/** Whether `event` is a lesson event (an answer or a view) with its numbers. */
export function lessonEventInBounds(event: unknown, metrics: unknown): boolean {
  if (event === 'lesson_answer') return lessonAnswerInBounds(metrics)
  if (event === 'lesson_view') return lessonViewInBounds(metrics)
  return false
}

// Typed against the catalog: renaming `results_view` breaks the typecheck here
// instead of silently dropping its metrics. The tour and feedback survey
// entries are built from their catalog lists, so they follow a rename by
// construction.
const METRIC_KEYS_BY_EVENT = new Map<FunnelEventName, ReadonlySet<string>>([
  ['results_view', MIRROR_METRIC_KEYS],
  ['ear_quiz_result', EAR_QUIZ_METRIC_KEYS],
  ['lesson_answer', LESSON_ANSWER_METRIC_KEYS],
  ['lesson_view', LESSON_VIEW_METRIC_KEYS],
  ...TOUR_FUNNEL_EVENTS.map((event): [FunnelEventName, ReadonlySet<string>] => [
    event,
    TOUR_METRIC_KEYS,
  ]),
  ...FEEDBACK_SURVEY_FUNNEL_EVENTS.map(
    (event): [FunnelEventName, ReadonlySet<string>] => [
      event,
      FEEDBACK_SURVEY_METRIC_KEYS[event],
    ],
  ),
])

const metricKeysFor = (event: string): ReadonlySet<string> | undefined =>
  (METRIC_KEYS_BY_EVENT as ReadonlyMap<string, ReadonlySet<string>>).get(event)

/** The metrics JSON to store for `event`, or null when it stores none. */
export function cleanMirrorMetrics(
  event: string,
  metrics: unknown,
): string | null {
  const allowed = metricKeysFor(event)
  if (
    !allowed ||
    typeof metrics !== 'object' ||
    metrics === null ||
    Array.isArray(metrics)
  ) {
    return null
  }
  const flagsOnly = FLAG_EVENTS.has(event)
  const clean: Record<string, number | null> = {}
  for (const [key, value] of Object.entries(metrics)) {
    if (allowed.has(key) && storable(flagsOnly, value)) {
      clean[key] = value
    }
  }
  return JSON.stringify(clean)
}

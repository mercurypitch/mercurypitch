// ============================================================
// Ear Lab store — readings, ratings and calibration history.
//
// Local-first, like exercise history: persisted signals in
// localStorage. In a build with the Ear Lab with Merc the readings, the
// Index runs and the ratings follow the signed-in account through the
// settings sync (practice-lists.ts); item difficulties, confusions and
// the rest stay on this device.
// The store enforces the plan's central rule — only a calibration
// run writes a mark the Mercury Column treats as proven; practice
// produces estimates, stored and displayed as estimates.
// ============================================================

import { createSignal } from 'solid-js'
import { addScoredMs } from '@/db/services/practice-minutes'
import { holdProgressPush } from '@/db/services/settings-service'
import { localDayKey } from '@/features/practice-intelligence/practice-activity'
import { trackEvent } from '@/lib/analytics'
import type { FacultyId } from '@/lib/ear/drills'
import { findIdentificationDrill, findThresholdDrill, IDENTIFICATION_DRILLS, THRESHOLD_DRILLS, } from '@/lib/ear/drills'
import type { Rating } from '@/lib/ear/elo'
import { isProvisional, newRating, updateItemDifficulty, updateRating, } from '@/lib/ear/elo'
import type { FacultyReading, MercuryIndex } from '@/lib/ear/mercury-index'
import { mercuryIndex, scoreReading } from '@/lib/ear/mercury-index'
import type { SprintCandidate, SprintSegment } from '@/lib/ear/sprint'
import { planDailySprint, SPRINT_DRILL_IDS } from '@/lib/ear/sprint'
import { REVEAL_HOLD } from '@/lib/ear/timing'
import { EAR_CALIBRATIONS_KEPT, EAR_CALIBRATIONS_KEY, EAR_RATINGS_KEY, EAR_READINGS_KEPT, EAR_READINGS_KEY, } from '@/lib/practice-lists'
import { createPersistedSignal } from '@/lib/storage'
import { recordActivity } from './usage-store'

const KEY_PREFIX = 'mercurypitch_ear_'

export type ReadingSource = 'practice' | 'calibration'

export interface ThresholdReadingEntry {
  drillId: string
  /** The difference limen, in the drill's unit. */
  value: number
  /** ± half-width shown next to the reading. */
  spread: number
  /** Staircase tracks pooled into this reading (1 for practice). */
  tracks: number
  source: ReadingSource
  /** Fewer turns were averaged than the drill asks for — a sprint's
   *  shortened run. The tile shows it as still settling. Absent on
   *  entries stored before sprints could shorten a run. */
  provisional?: boolean
  at: number
}

export interface CalibrationRunEntry {
  at: number
  /** Mercury Index at this calibration. */
  index: number
  /** Per-faculty sub-scores that fed the index. */
  parts: Partial<Record<FacultyId, number>>
  /** The threshold readings taken during the run. */
  readings: Array<{ drillId: string; value: number; spread: number }>
}

const MAX_READINGS = EAR_READINGS_KEPT
const MAX_CALIBRATIONS = EAR_CALIBRATIONS_KEPT

const [ratings, setRatings] = createPersistedSignal<Record<string, Rating>>(
  EAR_RATINGS_KEY,
  {},
)
const [itemStates, setItemStates] = createPersistedSignal<
  Record<string, Rating>
>(`${KEY_PREFIX}items`, {})
const [readings, setReadings] = createPersistedSignal<ThresholdReadingEntry[]>(
  EAR_READINGS_KEY,
  [],
)
const [calibrations, setCalibrations] = createPersistedSignal<
  CalibrationRunEntry[]
>(EAR_CALIBRATIONS_KEY, [])
const [confusions, setConfusions] = createPersistedSignal<
  Record<string, number>
>(`${KEY_PREFIX}confusions`, {})

// The Ear Lab measured its own round trip until Polish Phase 3; the
// app's shared measurement (mic-latency-store) serves every surface
// now, so the old key is retired rather than read.
try {
  localStorage.removeItem(`${KEY_PREFIX}latency`)
} catch {
  // Storage may be unavailable (private mode); nothing to retire then.
}

/** How Home takes its answers. Persisted here rather than in the
 *  component so the preference survives navigation and stays with
 *  the rest of the Ear Lab's state. */
const [homeMode, setHomeMode] = createPersistedSignal<'tap' | 'mic'>(
  `${KEY_PREFIX}home_mode`,
  'tap',
)

export const homeAnswerMode = homeMode
export const setHomeAnswerMode = setHomeMode

/** How Echo, Span and the Wild Echo take their answers, a choice each,
 *  kept as Home's is. On the native app the choice is made on the
 *  station's sheet, and the run a row starts takes the one its drill
 *  remembers, so it has to outlast the room. */
const [answerModes, setAnswerModes] = createPersistedSignal<
  Record<string, 'tap' | 'mic'>
>(
  `${KEY_PREFIX}answer_modes`,
  {},
  {
    validator: (value): value is Record<string, 'tap' | 'mic'> =>
      typeof value === 'object' && value !== null && !Array.isArray(value),
  },
)

export const earAnswerMode = (drillId: string): 'tap' | 'mic' =>
  answerModes()[drillId] === 'mic' ? 'mic' : 'tap'

export function setEarAnswerMode(drillId: string, mode: 'tap' | 'mic'): void {
  setAnswerModes((prev) => ({ ...prev, [drillId]: mode }))
}

// ── Pacing ──────────────────────────────────────────────────────

/** One rule for every drill: after the verdict the run either holds
 *  for `revealHoldMs` and sounds the next trial by itself, or — with
 *  auto-advance off — parks until Next. The switch in every stage
 *  bar and the one in the rack are this same signal. */
const [autoAdvance, setAutoAdvance] = createPersistedSignal<boolean>(
  `${KEY_PREFIX}auto_advance`,
  true,
  { validator: (value): value is boolean => typeof value === 'boolean' },
)
const [revealHold, setRevealHold] = createPersistedSignal<number>(
  `${KEY_PREFIX}reveal_hold_ms`,
  REVEAL_HOLD.defaultMs,
  {
    validator: (value): value is number =>
      typeof value === 'number' && Number.isFinite(value),
  },
)

export const earAutoAdvance = autoAdvance
export const setEarAutoAdvance = setAutoAdvance

/** Snapped to the slider's step and clamped to its range, so a stale
 *  stored value can never stall a run or rush it. */
export function clampRevealHold(ms: number): number {
  if (!Number.isFinite(ms)) return REVEAL_HOLD.defaultMs
  const stepped = Math.round(ms / REVEAL_HOLD.step) * REVEAL_HOLD.step
  return Math.min(REVEAL_HOLD.max, Math.max(REVEAL_HOLD.min, stepped))
}

export const earRevealHoldMs = (): number => clampRevealHold(revealHold())

// ── One-time re-seed ────────────────────────────────────────────

/** The ladder drills' tap items were rated while the ladder was
 *  silent, so their difficulties describe a guessing game. Dropped
 *  once, the day the ladder began to sound; the Elo ratings stay. */
const RESEED_KEY = `${KEY_PREFIX}items_reseed`
const RESEED_STAMP = 'ladder-sounds'
const SILENT_LADDER_ITEMS = ['e-', 'bassline:']

export function reseedSilentLadderItems(): boolean {
  if (localStorage.getItem(RESEED_KEY) === RESEED_STAMP) return false
  setItemStates((states) =>
    Object.fromEntries(
      Object.entries(states).filter(
        ([id]) => !SILENT_LADDER_ITEMS.some((prefix) => id.startsWith(prefix)),
      ),
    ),
  )
  localStorage.setItem(RESEED_KEY, RESEED_STAMP)
  return true
}

reseedSilentLadderItems()

// ── The instrument card ─────────────────────────────────────────

/** Which drills keep their instrument card unfolded. Folded is the
 *  default: one row on a phone, three lines and More on a desk. */
const [infoOpen, setInfoOpen] = createPersistedSignal<Record<string, boolean>>(
  `${KEY_PREFIX}info_open`,
  {},
  {
    validator: (value): value is Record<string, boolean> =>
      typeof value === 'object' && value !== null && !Array.isArray(value),
  },
)

export const earInfoOpen = (drillId: string): boolean =>
  infoOpen()[drillId] === true

export function setEarInfoOpen(drillId: string, open: boolean): void {
  setInfoOpen((prev) => ({ ...prev, [drillId]: open }))
}

/** Returns what was kept. */
export function setEarRevealHoldMs(ms: number): number {
  const kept = clampRevealHold(ms)
  setRevealHold(kept)
  return kept
}

// ── Ratings (Ruler B) ───────────────────────────────────────────

export function earPlayerRating(drillId: string): Rating {
  return ratings()[drillId] ?? newRating()
}

export function earItemStates(): Record<string, Rating> {
  return itemStates()
}

/**
 * Record one identification answer: moves the player rating, lets the
 * item difficulty self-calibrate (until frozen), and books the
 * confusion pair so the Ear Report has data from day one.
 */
export function recordIdentificationAnswer(args: {
  drillId: string
  itemId: string
  itemDifficulty: Rating
  correct: boolean
  guessRate: number
  /** Confusion bookkeeping: what the item was, what the user said. */
  expected: string
  answered: string
  /** Whether this answer refines the item's difficulty. Mic answers
   *  pass false: items are calibrated as *tap* yardsticks, and mixing
   *  in production error would blur the scale for everyone. */
  updateItem?: boolean
}): Rating {
  const player = earPlayerRating(args.drillId)
  const nextPlayer = updateRating(
    player,
    args.itemDifficulty.rating,
    args.correct,
    args.guessRate,
  )
  setRatings((prev) => ({ ...prev, [args.drillId]: nextPlayer }))

  if (args.updateItem !== false) {
    const nextItem = updateItemDifficulty(
      args.itemDifficulty,
      player.rating,
      args.correct,
      args.guessRate,
    )
    setItemStates((prev) => ({ ...prev, [args.itemId]: nextItem }))
  }

  if (!args.correct) {
    const key = `${args.drillId}|${args.expected}>${args.answered}`
    setConfusions((prev) => ({ ...prev, [key]: (prev[key] ?? 0) + 1 }))
  }

  return nextPlayer
}

/**
 * A rated run's ledger as it found it: the player's rating on its track,
 * every item's difficulty and the confusions. Rated runs write each answer
 * as it lands, so a run the native room's Close ends ("Nothing from it is
 * kept") puts this back rather than keeping half a run.
 *
 * Until the run settles (settleRatedRun, or the rollback) the ratings wait
 * on this device: an answer already on the account would win the next
 * merge back from the rating put back, the one with fewer answers.
 */
export interface RatedRunMark {
  readonly drillId: string
  readonly rating: Rating | undefined
  readonly items: Readonly<Record<string, Rating>>
  readonly confusions: Readonly<Record<string, number>>
}

/** Each open run's hold on the ratings' push. */
const ratedRunHolds = new Map<RatedRunMark, () => void>()

export function markRatedRun(drillId: string): RatedRunMark {
  // One rated run at a time: one that never settled lets go here.
  for (const open of [...ratedRunHolds.keys()]) settleRatedRun(open)
  const mark: RatedRunMark = {
    drillId,
    rating: ratings()[drillId],
    items: itemStates(),
    confusions: confusions(),
  }
  ratedRunHolds.set(mark, holdProgressPush(EAR_RATINGS_KEY))
  return mark
}

/** The run ended, kept: what it wrote stands, and its ratings may go up.
 *  Calling it again, or after the rollback, does nothing. */
export function settleRatedRun(mark: RatedRunMark): void {
  ratedRunHolds.get(mark)?.()
  ratedRunHolds.delete(mark)
}

/** Every key whose value moved since `before`, put back as it was. */
function restoreMoved<T>(
  now: Record<string, T>,
  before: Readonly<Record<string, T>>,
  owned: (key: string) => boolean,
): Record<string, T> {
  const next = { ...now }
  for (const key of new Set([...Object.keys(now), ...Object.keys(before)])) {
    if (!owned(key) || now[key] === before[key]) continue
    if (key in before) next[key] = before[key]
    else delete next[key]
  }
  return next
}

/** Put back what a rated run wrote since its mark: its rating, the item
 *  difficulties it moved and the confusions it booked on its own track. */
export function rollBackRatedRun(mark: RatedRunMark): void {
  setRatings((now) =>
    restoreMoved(
      now,
      mark.rating ? { [mark.drillId]: mark.rating } : {},
      (key) => key === mark.drillId,
    ),
  )
  setItemStates((now) => restoreMoved(now, mark.items, () => true))
  const prefix = `${mark.drillId}|`
  setConfusions((now) =>
    restoreMoved(now, mark.confusions, (key) => key.startsWith(prefix)),
  )
  // Settled with the rating put back, so only that reaches the account.
  settleRatedRun(mark)
}

/** Confusion counts for a drill, keyed `expected>answered`. */
export function earConfusions(drillId: string): Record<string, number> {
  const out: Record<string, number> = {}
  const prefix = `${drillId}|`
  for (const [key, count] of Object.entries(confusions())) {
    if (key.startsWith(prefix)) out[key.slice(prefix.length)] = count
  }
  return out
}

// ── Threshold readings (Ruler A) ────────────────────────────────

export function recordThresholdReading(
  entry: Omit<ThresholdReadingEntry, 'at'>,
): void {
  setReadings((prev) =>
    [{ ...entry, at: Date.now() }, ...prev].slice(0, MAX_READINGS),
  )
}

export function latestThresholdReading(
  drillId: string,
  source?: ReadingSource,
): ThresholdReadingEntry | null {
  return (
    readings().find(
      (r) =>
        r.drillId === drillId && (source === undefined || r.source === source),
    ) ?? null
  )
}

/** Newest-first history for one drill (sparklines, deltas). */
export function thresholdHistory(drillId: string): ThresholdReadingEntry[] {
  return readings().filter((r) => r.drillId === drillId)
}

// ── The Mercury Index ───────────────────────────────────────────

function facultyReadingsFrom(options: {
  thresholdFor: (drillId: string) => { value: number } | null
}): FacultyReading[] {
  const out: FacultyReading[] = []

  // Threshold faculties: one reading per drill that has one; drills
  // sharing a faculty are averaged inside mercuryIndex.
  for (const drill of THRESHOLD_DRILLS) {
    const reading = options.thresholdFor(drill.id)
    if (reading) {
      out.push({
        faculty: drill.faculty,
        value: reading.value,
        scale: drill.scale,
      })
    }
  }

  // Identification faculties: settled ratings only — a provisional
  // rating is a guess, and guesses do not move the column.
  for (const drill of IDENTIFICATION_DRILLS) {
    const rating = ratings()[drill.id]
    if (rating !== undefined && !isProvisional(rating)) {
      out.push({
        faculty: drill.faculty,
        value: rating.rating,
        scale: drill.scale,
      })
    }
  }

  return out
}

/** The live estimate: newest reading of any source per drill, plus
 *  settled ratings. Renders as the lighter meniscus, never a mark. */
export function practiceIndexEstimate(): MercuryIndex {
  return mercuryIndex(
    facultyReadingsFrom({
      thresholdFor: (drillId) => latestThresholdReading(drillId),
    }),
  )
}

/**
 * Close a calibration: store its pooled readings, then snapshot the
 * index from calibrated readings + settled ratings. This is the only
 * writer of Mercury Column marks.
 */
export function completeCalibrationRun(
  runReadings: Array<{ drillId: string; value: number; spread: number }>,
): CalibrationRunEntry {
  for (const reading of runReadings) {
    recordThresholdReading({
      drillId: reading.drillId,
      value: reading.value,
      spread: reading.spread,
      tracks: 3,
      source: 'calibration',
    })
  }

  const index = mercuryIndex(
    facultyReadingsFrom({
      thresholdFor: (drillId) =>
        runReadings.find((r) => r.drillId === drillId) ??
        latestThresholdReading(drillId, 'calibration'),
    }),
  )

  const run: CalibrationRunEntry = {
    at: Date.now(),
    index: index.value,
    parts: index.parts,
    readings: runReadings,
  }
  setCalibrations((prev) => [run, ...prev].slice(0, MAX_CALIBRATIONS))
  return run
}

export function latestCalibration(): CalibrationRunEntry | null {
  return calibrations()[0] ?? null
}

/** Newest first. */
export function calibrationHistory(): CalibrationRunEntry[] {
  return calibrations()
}

// ── Session credit ──────────────────────────────────────────────

/** Ear Lab sessions count toward the daily practice goal and the
 *  streak, exactly like exercise runs — but they never enter the
 *  vocal exercise history; the two progressions stay separate. */
export function creditEarSession(durationMs: number): void {
  // Crediting minutes must never take a drill down with it: the
  // streak read is async and can fail (storage blocked, a stage
  // unmounted mid-flight), and a rejection nobody holds is fatal
  // under test and noise in the field.
  if (durationMs > 0) void addScoredMs(durationMs).catch(() => undefined)
  trackEvent('session_complete')
  recordActivity()
}

// ── The Daily Sprint ────────────────────────────────────────────

export interface SprintDayState {
  /** Local day the sprint belongs to, `YYYY-MM-DD`. */
  day: string
  /** Drills finished today, in the order they were played. */
  done: string[]
  completedAt: number | null
  /** The day's segments, planned once when the day is first opened.
   *  Absent only on a state written before plans were kept; it is
   *  planned and stored on the next read. */
  plan?: SprintSegment[]
}

const MAX_SPRINT_HISTORY = 400

const [sprintDay, setSprintDay] = createPersistedSignal<SprintDayState | null>(
  `${KEY_PREFIX}sprint`,
  null,
)
/** Local day keys of finished sprints, newest first. */
const [sprintDays, setSprintDays] = createPersistedSignal<string[]>(
  `${KEY_PREFIX}sprint_days`,
  [],
)

/** Today in the user's own timezone. A sprint is a daily habit, so
 *  bucketing it in UTC would roll the day over mid-evening for
 *  anyone east of it. */
export function earToday(): string {
  return localDayKey(new Date().toISOString())
}

/**
 * The 0–1000 standing for every drill the sprint can schedule, which
 * is what decides who is neediest.
 *
 * A provisional rating counts as *unmeasured* rather than as a low
 * score: it is a guess the Elo has not settled yet, and the honest
 * response to a guess is more reps, which is exactly what ranking it
 * first achieves.
 */
export function sprintCandidates(): SprintCandidate[] {
  const out: SprintCandidate[] = []
  for (const drillId of SPRINT_DRILL_IDS) {
    const threshold = findThresholdDrill(drillId)
    if (threshold) {
      const reading = latestThresholdReading(drillId)
      out.push({
        drillId,
        kind: 'threshold',
        score: reading ? scoreReading(reading.value, threshold.scale) : null,
      })
      continue
    }
    const identification = findIdentificationDrill(drillId)
    if (identification) {
      const rating = ratings()[drillId]
      const settled = rating !== undefined && !isProvisional(rating)
      out.push({
        drillId,
        kind: 'identification',
        score: settled
          ? scoreReading(rating.rating, identification.scale)
          : null,
      })
    }
  }
  return out
}

/** Today's sprint, planned once per local day and kept with the day's
 *  progress. Standings shape tomorrow's plan, never today's: a finished
 *  segment scores its drill, which would drop it out of the need slots
 *  and hand its place to another drill mid-run, so a new singer could
 *  never complete a sprint. */
export function todaysSprint(): SprintSegment[] {
  const current = sprintProgress()
  if (current.plan !== undefined) return current.plan
  const plan = planDailySprint(sprintCandidates(), current.day)
  setSprintDay({ ...current, plan })
  return plan
}

/** Today's progress, or a fresh day once the date rolls over. */
export function sprintProgress(): SprintDayState {
  const today = earToday()
  const stored = sprintDay()
  if (stored && stored.day === today) return stored
  return { day: today, done: [], completedAt: null }
}

// ── Sprint run length ───────────────────────────────────────────

/** What the sprint card promised for the run it is about to start:
 *  the segment's own rounds or turns, instead of the drill's full
 *  length. Armed by the card, taken by the next run to start. */
export interface SprintRunLength {
  drillId: string
  rounds?: number
  reversals?: number
}

const [sprintRunLength, setSprintRunLength] =
  createSignal<SprintRunLength | null>(null)

export function armSprintSegment(segment: SprintSegment): void {
  setSprintRunLength(
    segment.kind === 'identification'
      ? { drillId: segment.drillId, rounds: segment.rounds }
      : { drillId: segment.drillId, reversals: segment.reversals },
  )
}

/** Forget an arming nothing took: the singer backed out of the drill, or
 *  left the lab, before its run started. */
export function disarmSprintSegment(): void {
  setSprintRunLength(null)
}

/** The armed length for this drill, or null. Whichever run starts
 *  next consumes the arming, so a drill opened from the bench after a
 *  sprint tap still runs at its full length. */
export function takeSprintRunLength(drillId: string): SprintRunLength | null {
  const armed = sprintRunLength()
  if (armed === null) return null
  setSprintRunLength(null)
  return armed.drillId === drillId ? armed : null
}

export function isSprintComplete(): boolean {
  return sprintProgress().completedAt !== null
}

/** Book one finished segment. Idempotent per drill so replaying a
 *  segment cannot double-count it. */
export function markSprintSegmentDone(drillId: string): SprintDayState {
  const current = sprintProgress()
  const next: SprintDayState = current.done.includes(drillId)
    ? current
    : { ...current, done: [...current.done, drillId] }
  setSprintDay(next)
  return next
}

/**
 * Close the sprint for today and remember the day.
 *
 * Deliberately does **not** credit practice minutes or the streak:
 * each segment is a real drill run, and all three engines already
 * call `creditEarSession` when they finish. Crediting again here
 * would count a sprint twice — once per drill and once more for
 * having done them in a row. The Ear Lab feeds the one app-wide
 * streak, and it feeds it exactly once per run.
 */
export function completeSprint(): SprintDayState {
  const current = sprintProgress()
  if (current.completedAt !== null) return current

  const closed: SprintDayState = { ...current, completedAt: Date.now() }
  setSprintDay(closed)
  setSprintDays((prev) =>
    prev.includes(closed.day)
      ? prev
      : [closed.day, ...prev].slice(0, MAX_SPRINT_HISTORY),
  )
  return closed
}

/** Finished-sprint day keys, newest first. */
export function sprintHistory(): string[] {
  return sprintDays()
}

/**
 * Consecutive days ending today (or yesterday, if today's sprint is
 * still to come — a streak should not read as broken at breakfast).
 */
export function sprintStreak(today: string = earToday()): number {
  const done = new Set(sprintDays())
  if (done.size === 0) return 0

  const dayMs = 86_400_000
  const startOf = Date.parse(`${today}T00:00:00Z`)
  if (Number.isNaN(startOf)) return 0

  const keyAt = (offset: number): string =>
    new Date(startOf + offset * dayMs).toISOString().slice(0, 10)

  // Anchor on today when it is already done, otherwise on yesterday;
  // a run only breaks once a whole day has passed without one.
  let cursor = done.has(today) ? 0 : -1
  if (!done.has(keyAt(cursor))) return 0

  let streak = 0
  while (done.has(keyAt(cursor))) {
    streak++
    cursor--
  }
  return streak
}

// ── Test / reset support ────────────────────────────────────────

/** Wipe all Ear Lab progress (tests; a future settings action). */
export function resetEarLabStore(): void {
  // A fresh store has no rated run open, so none holds the ratings back.
  for (const open of [...ratedRunHolds.keys()]) settleRatedRun(open)
  setRatings({})
  setItemStates({})
  setReadings([])
  setCalibrations([])
  setConfusions({})
  setSprintDay(null)
  setSprintDays([])
  setSprintRunLength(null)
  setAutoAdvance(true)
  setRevealHold(REVEAL_HOLD.defaultMs)
  setInfoOpen({})
  setAnswerModes({})
}

// ============================================================
// Exercise History Store — completed-run log and per-exercise stats
// ============================================================
//
// `recordExerciseResult` is the single funnel every exercise calls on finish,
// and it fans out well beyond local history: challenge and weekly attempts,
// routine auto-advance, survey completions, and the sessionRecords write
// (which itself credits practice minutes) all hang off it. Adding a new
// exercise means calling this once, not wiring each consumer -- and calling
// it twice double-counts practice credit.
//
// A run stopped before its end (`stoppedEarly` in its metrics) is practice,
// not a result. It is kept here, marked, and credits its practice time and
// the streak, but it is no challenge or weekly attempt, writes no session
// record, and none of the bars reading `comparableExerciseHistory` see it.

import { untrack } from 'solid-js'
import { checkAndGrantBadges } from '@/db/services/badge-grant-engine'
import { creditPracticeTime, saveSessionRecord, } from '@/db/services/session-service'
import { getUserId } from '@/db/services/user-service'
import { recordChallengeAttempt } from '@/features/challenges/challenge-attempt'
import { recordWeeklyAttempt } from '@/features/challenges/weekly-attempt'
import { exerciseComparabilityKey, exerciseRunRecord, exerciseScoringVersion, isComparableRun, } from '@/features/exercises/exercise-comparability'
import { noteTallyFromMetrics } from '@/features/exercises/exercise-note-tally'
import { lastRunTrace } from '@/features/exercises/last-run-trace'
import type { ExerciseType } from '@/features/exercises/types'
import { autoAdvanceRoutineSegment } from '@/features/routines/use-daily-routine'
import { trackEvent } from '@/lib/analytics'
import { runStoppedEarly } from '@/lib/domain/exercise-contracts'
import type { ExerciseVoiceCaptureOutcome } from '@/lib/domain/exercise-voice-capture'
import { exerciseRecordName } from '@/lib/exercise-record-name'
import { EXERCISE_HISTORY_KEPT, EXERCISE_HISTORY_KEY, } from '@/lib/practice-lists'
import { createPersistedSignal } from '@/lib/storage'
import { bestWasKept } from './best-kept'
import { noteTasteRun } from './free-taste-store'
import { recordCompletion } from './usage-store'

// The run log follows the signed-in account (practice-lists.ts): a pull
// merges this phone's runs with the account's, newest first, the newest
// EXERCISE_HISTORY_KEPT kept, as this store keeps them.
const STORAGE_KEY = EXERCISE_HISTORY_KEY

export interface ExerciseHistoryEntry {
  type: ExerciseType
  score: number
  /** The drill's own metrics; `stoppedEarly: 1` marks a run stopped before
   *  its end (`stoppedEarlyMark`). */
  metrics: Record<string, number>
  completedAt: number
  /** The drill's scoring version when the run was recorded; runs recorded
   *  before October 2026 have none. */
  scoringVersion?: number
}

export interface ExerciseStats {
  bestScore: number
  totalPlays: number
  lastScore: number
  lastPlayedAt: number
  avgScore: number
}

export interface ExerciseResultRecordOptions {
  /** Present only when a Legend Attempt run hands off its temporary replay. */
  weeklyVoiceCapture?: ExerciseVoiceCaptureOutcome
}

const [history, setHistory] = createPersistedSignal<ExerciseHistoryEntry[]>(
  STORAGE_KEY,
  [],
)

export function exerciseHistory(): ExerciseHistoryEntry[] {
  return history()
}

/**
 * The runs that compare, newest first: run to their end, and scored the
 * way their drill scores now. Everything that averages, compares or counts
 * a drill's scores reads these: the stats below, the difficulty EMA and its
 * play count, the weak-drill and weak-interval lists and the per-drill
 * trends. A rescored drill then starts again from its next run instead of
 * blending two rulers -- after Arpeggio Jumper's rescore, its old runs
 * (capped at 75) would otherwise have held the EMA under the step-up line
 * for about ten runs. And a stopped run, graded on the rounds it reached,
 * moves none of them: one good round and Stop read as a flawless run, and
 * five of those lifted the level.
 */
export function comparableExerciseHistory(): ExerciseHistoryEntry[] {
  return history().filter(isComparableRun)
}

/**
 * The exact record a plain drill run persists. Exported so a test can hold
 * it against the worker's own `validateWrite`: a payload the server rejects
 * is not a failed feature but a silent one — the 400 is swallowed, no
 * session row is written, and practice minutes, streak and badges all skip
 * a run the singer finished.
 */
export function exerciseSessionPayload(
  entry: ExerciseHistoryEntry,
  durationMs: number | undefined,
): Parameters<typeof saveSessionRecord>[0] {
  // A drill sung in more than one form names the run's, and keys it apart:
  // a triad run and a seventh-chord run are two records, not one.
  const record = exerciseRunRecord(entry.type, entry.metrics)
  const name = `Exercise: ${exerciseRecordName(entry.type)}`
  return {
    melodyName: record.words === '' ? name : `${name} · ${record.words}`,
    score: entry.score,
    accuracy: entry.score,
    // Drills that run a discrete sequence publish their own tally (see
    // exercise-note-tally). The sustained-pitch and glide drills have no
    // notes to count and report 0/0, which every reader already treats as
    // "no note data" -- the `notesTotal > 0` guards in progress-view-model
    // and progress-share-model. Writing a tally they cannot measure would
    // be worse than the empty cell.
    ...noteTallyFromMetrics(entry.metrics),
    durationMs,
    source: 'exercise',
    sourceRef: entry.type,
    // Without this, no repeat of a drill ever forms a Skill Thread on
    // the Progress page and every plain row reads "cannot be compared
    // like for like" (CLAUDE-JOURNEY-007) — only an explicit persisted
    // key marks two records as scored on the same ruler.
    comparabilityKey: exerciseComparabilityKey(entry.type, record.key),
    // The server's evidence rule refuses a comparabilityKey without the
    // scoring version as its own column; omitting it turned every plain
    // drill save into a silent 400 and uncredited the run entirely.
    sourceVersion: exerciseScoringVersion(entry.type),
  }
}

/**
 * Background writes recordExerciseResult has started but not yet finished.
 *
 * The persistence tail below is deliberately fire-and-forget: nobody wants a
 * results screen held open on IndexedDB. That leaves callers nothing to await,
 * which is right in the app and wrong in a test -- a test that records a run
 * and ends leaves the write running into the next file, where the torn-down
 * jsdom has already taken localStorage with it. `flushExerciseHistoryWrites`
 * is the handle tests need to end where they started. Sight-Singing waits on
 * it too, to learn whether a Legend run's save left its attempt armed.
 */
const inFlightWrites = new Set<Promise<unknown>>()

/** Settle every background write recordExerciseResult started. For tests,
 *  and for a Sight-Singing Legend run, which is spent until its save settles.
 *
 *  Drains rather than snapshots: the grant pass at the end of a write can
 *  start another one, and a single Promise.all over today's set would hand
 *  back control with that one still in flight. */
export async function flushExerciseHistoryWrites(): Promise<void> {
  while (inFlightWrites.size > 0) {
    await Promise.all([...inFlightWrites])
  }
}

export function recordExerciseResult(
  entry: ExerciseHistoryEntry,
  options?: ExerciseResultRecordOptions,
): void {
  const ownerId = getUserId()
  const stored: ExerciseHistoryEntry = {
    ...entry,
    scoringVersion: exerciseScoringVersion(entry.type),
  }
  const record = exerciseRunRecord(stored.type, stored.metrics).key
  const before = untrack(() => getExerciseStats(stored.type, record))
  setHistory((prev) => {
    const next = [stored, ...prev]
    return next.slice(0, EXERCISE_HISTORY_KEPT)
  })
  // The run's card calls it a new best by this log, unless the log is lost.
  if (isComparableRun(stored) && stored.score > before.bestScore)
    bestWasKept(STORAGE_KEY)

  // Auto-advance daily routine if this exercise matches the current segment
  autoAdvanceRoutineSegment(entry.type, entry.metrics)
  // session_complete fires in saveSessionRecord, which every branch below
  // but one reaches exactly once, so firing here too would double the
  // funnel metric. The one is a stopped run: it writes no record, so it
  // fires session_stopped instead, and the funnel's completions count only
  // runs that ran to their end.
  // recordCompletion counts a FINISHED run for the survey gate (and counts
  // as activity too, so recordActivity is folded in).
  recordCompletion()
  // A premium room's finished run is one of its free taste (free-taste-
  // store.ts, which leaves a Warm-up stop's run to the Warm-up).
  if (!runStoppedEarly(entry.metrics)) noteTasteRun(entry.type)

  const trace = lastRunTrace()
  const tracedRunMs =
    trace !== null &&
    trace.type === entry.type &&
    trace.completedAt === entry.completedAt
      ? trace.durationMs
      : undefined
  const measuredRunMs =
    entry.metrics.durationMs ?? entry.metrics.elapsedMs ?? tracedRunMs
  const durationMs =
    measuredRunMs !== undefined && measuredRunMs > 0 ? measuredRunMs : undefined

  // Persisting the run is async and order-dependent: a run launched from a
  // challenge or weekly is recorded by that path (with source 'challenge' /
  // 'weekly'), and must NOT also be written as a plain exercise — that would
  // double it on the leaderboard and double-credit practice minutes. So ask
  // those paths first, and only write a 'source: exercise' record when
  // neither claimed the run. Each path credits practice minutes exactly once:
  // through saveSessionRecord for a run that writes a record, and through
  // creditPracticeTime for a stopped run, which writes none.
  const write = (async () => {
    // Call both unconditionally (not short-circuited): a mismatched-type run
    // is how each path learns the user moved on and disarms itself.
    const consumedChallenge = await recordChallengeAttempt({
      type: entry.type,
      score: entry.score,
      durationMs,
      metrics: entry.metrics,
    })
    const consumedWeekly = await recordWeeklyAttempt({
      type: entry.type,
      score: entry.score,
      durationMs,
      metrics: entry.metrics,
      voiceCapture: options?.weeklyVoiceCapture,
    })
    if (consumedChallenge || consumedWeekly) return

    // A stopped run declined both attempts above, and writes no record: the
    // record has no column to say it was stopped, and every goal, board,
    // league award and Progress thread reads its score. Its time still
    // counts, toward the day's minutes and the streak.
    if (runStoppedEarly(entry.metrics)) {
      trackEvent('session_stopped')
      await creditPracticeTime(durationMs, ownerId)
      return
    }

    const savedSession = await saveSessionRecord(
      exerciseSessionPayload(entry, durationMs),
      ownerId,
    )
    if (savedSession === null || getUserId() !== ownerId) return
    // The other three surfaces — session, challenge, weekly — each run the
    // grant pass after saving. This one never did, so drills earned nothing
    // until some OTHER surface happened to trigger a pass, at which point
    // everything they had earned unlocked in one heap. Half the goals count
    // drills (Drill Sergeant, Drill Habit, Well Rounded, every note and day
    // total), so this was not a small gap.
    await checkAndGrantBadges(ownerId)
  })().catch((error: unknown) => {
    // Nothing here is retried. The run is already in memory and on screen, so
    // losing the record is survivable -- losing it silently is not, and an
    // unowned rejection is exactly how a storage-denied browser used to drop
    // a whole session with nothing to show for it.
    console.warn('[ExerciseHistory] recording the run failed:', error)
  })
  inFlightWrites.add(write)
  void write.finally(() => inFlightWrites.delete(write))
}

/**
 * A drill's stats from local history. The stats cover the runs that
 * compare, so a rescored drill starts again from its next run, and a
 * stopped run sets no best. Given a form (`exerciseRunRecord`'s key), they
 * cover that form's runs alone, as a result card's best does; without
 * one, every form's, as the drill's card in the menu does.
 */
export function getExerciseStats(
  type: ExerciseType,
  record?: string,
): ExerciseStats {
  const entries = comparableExerciseHistory().filter(
    (e) =>
      e.type === type &&
      (record === undefined ||
        exerciseRunRecord(e.type, e.metrics).key === record),
  )
  if (entries.length === 0) {
    return {
      bestScore: 0,
      totalPlays: 0,
      lastScore: 0,
      lastPlayedAt: 0,
      avgScore: 0,
    }
  }
  const scores = entries.map((e) => e.score)
  return {
    bestScore: Math.max(...scores),
    totalPlays: entries.length,
    lastScore: entries[0].score,
    lastPlayedAt: entries[0].completedAt,
    avgScore: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
  }
}

export function clearExerciseHistory(): void {
  setHistory([])
}

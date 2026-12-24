// ============================================================
// Progress view model — maps the canonical record into the Resonance Atlas.
// Copy and marks expose evidence boundaries instead of inventing continuity.
// ============================================================

import type { SessionSource, UserActivity, UserActivityKind, } from '@/db/entities'
import { legendTierSrc } from '@/features/mirror/LegendCaricature'
import { badgeArtSrc } from '@/lib/badge-art'
import { formatDate as writeDate, formatHundredths, formatPlain, } from '@/lib/i18n/format'
import { leagueZoneOf } from '@/lib/league-board'
import { markLine, markName } from '@/lib/mark-words'
import { midiToNoteNameOctave } from '@/lib/note-utils'
import { shownMelodyName } from '@/lib/saved-names'
import { buildCabinet } from './cabinet-view'
import type { ProgressActivityWeek, ProgressCoverageLabel, ProgressHistoryItem, ProgressModel, ProgressOneMoment, ProgressScorePoint, } from './model'
import { PROGRESS_MOMENT } from './progress-moment.messages'
import { PROGRESS_RECORD } from './progress-record.messages'
import type { ProgressActionView, ProgressCoverageView, ProgressEvidenceView, ProgressHistoryItemView, ProgressHistoryView, ProgressLeagueView, ProgressMilestoneView, ProgressMomentOptionView, ProgressMomentView, ProgressPageSnapshot, ProgressPathSegmentView, ProgressPathsView, ProgressRhythmView, ProgressSkillThreadView, ProgressSourceKind, ProgressTraceView, ProgressVoiceAtlasView, ProgressWeekView, } from './ProgressPage'
import { runKindOf } from './run-kinds'
import { RUN_KIND_WORDS } from './run-kinds.messages'

export type ProgressHistoryFilterId = 'all' | ProgressSourceKind

export interface BuildProgressPageSnapshotOptions {
  accountHeld: boolean
  selectedMomentId?: string
  selectedWeekId?: string
  historyFilterId?: string
}

const PERIOD_ID = '13-weeks'
const MAX_THREAD_POINTS = 8
const MAX_MILESTONES = 8

const SOURCE_ORDER: readonly ProgressSourceKind[] = [
  'practice',
  'exercise',
  'challenge',
  'weekly',
]

interface AccountPathDefinition {
  /** How many times it was done, in words: "2 recorded performances". `n` is
   *  the count as the message draws it. */
  counted: (count: number, n: { n: string }) => string
  /** Where the path goes on. */
  action: () => ProgressActionView
}

/** Where each place an action opens is, by its case in the messages. */
const PLACES = {
  singing: '#/singing',
  exercises: '#/exercises',
  challenges: '#/challenges',
  karaoke: '#/karaoke',
  compose: '#/compose',
  ascent: '#/path',
  analysis: '#/analysis',
  leaderboard: '#/leaderboard',
} as const

function openPlace(id: string, place: keyof typeof PLACES): ProgressActionView {
  return { id, label: PROGRESS_RECORD.open(place), href: PLACES[place] }
}

const ACCOUNT_PATHS: Readonly<Record<UserActivityKind, AccountPathDefinition>> =
  {
    song_completed: {
      counted: (count, n) => PROGRESS_RECORD.countPerformances(count, n),
      action: () => openPlace('path:karaoke', 'karaoke'),
    },
    playlist_created: {
      counted: (count, n) => PROGRESS_RECORD.countPlaylists(count, n),
      action: () => openPlace('path:playlists', 'karaoke'),
    },
    playlist_completed: {
      counted: (count, n) => PROGRESS_RECORD.countPlaylistsCompleted(count, n),
      action: () => openPlace('path:playlist-completions', 'karaoke'),
    },
    stems_separated: {
      counted: (count, n) => PROGRESS_RECORD.countStems(count, n),
      action: () => openPlace('path:stems', 'karaoke'),
    },
    melody_created: {
      counted: (count, n) => PROGRESS_RECORD.countMelodies(count, n),
      action: () => openPlace('path:compose', 'compose'),
    },
    ascent_week_completed: {
      counted: (count, n) => PROGRESS_RECORD.countAscentWeeks(count, n),
      action: () => openPlace('path:ascent', 'ascent'),
    },
    karaoke_scored: {
      counted: (count, n) => PROGRESS_RECORD.countKaraokeRuns(count, n),
      action: () => openPlace('path:karaoke-scored', 'karaoke'),
    },
  }

function sourceKind(source: SessionSource): ProgressSourceKind {
  return source
}

/** The runs of a kind, by the kind's name: "Exercises". */
function sourceName(source: SessionSource): string {
  return RUN_KIND_WORDS.group(runKindOf(source))
}

function percentage(value: number): string {
  return formatHundredths(Math.round(value))
}

/**
 * A difference between two scores, to a tenth of a point, as a message that
 * counts it takes it: the count that picks its form, and the figure it draws.
 */
function tenths(value: number): [count: number, drawn: { n: string }] {
  const rounded = Math.round(value * 10) / 10
  return [rounded, { n: formatPlain(rounded) }]
}

function formatDateKey(
  value: string,
  options: Intl.DateTimeFormatOptions,
): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (match === null) return value
  const date = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    12,
  )
  return writeDate(date, options)
}

function localDateKey(value: string | null | undefined): string | null {
  if (value === null || value === undefined || value === '') return null
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function dateWithinPeriod(
  value: string | null | undefined,
  model: ProgressModel,
): boolean {
  const key = localDateKey(value)
  return (
    key !== null &&
    key >= model.activity.fromDate &&
    key <= model.activity.throughDate
  )
}

function formatDate(value: string | null | undefined): string | null {
  const key = localDateKey(value)
  if (key === null) return null
  return formatDateKey(key, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function formatShortDate(value: string): string {
  return formatDateKey(value, { month: 'short', day: 'numeric' })
}

function formatWeekRange(
  week: ProgressActivityWeek,
  throughDate: string,
): string {
  const end = week.endDate > throughDate ? throughDate : week.endDate
  return PROGRESS_RECORD.weekRange({
    start: formatShortDate(week.startDate),
    end: formatShortDate(end),
  })
}

function formatDuration(durationMs: number): string {
  const totalSeconds = Math.max(1, Math.round(durationMs / 1_000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  if (minutes === 0) return PROGRESS_RECORD.runSeconds(seconds)
  if (seconds === 0) return PROGRESS_RECORD.runMinutes(minutes)
  return PROGRESS_RECORD.runMinutesSeconds(minutes, { seconds })
}

/**
 * No model builds a league moment (buildMomentCandidates in model.ts), so no
 * screen draws its words, here or in the title, the evidence and the reason
 * below, until one does. progress-moment.messages.ts has them.
 */
function momentKindLabel(moment: ProgressOneMoment): string {
  return moment.kind === 'league'
    ? PROGRESS_MOMENT.league
    : PROGRESS_RECORD.momentKind(moment.kind)
}

/**
 * Stable within the persisted evidence behind a moment. It deliberately uses
 * record, milestone, voiceprint, and league identities before display copy.
 */
export function progressMomentId(moment: ProgressOneMoment): string {
  if (moment.milestone !== undefined) return `milestone:${moment.milestone.id}`
  if (moment.recordId !== undefined) return `${moment.kind}:${moment.recordId}`
  if (
    moment.voiceprintGrowth?.latest !== null &&
    moment.voiceprintGrowth?.latest !== undefined
  ) {
    return `voiceprint:${moment.voiceprintGrowth.latest.id}`
  }
  if (moment.league?.weekStart !== undefined) {
    return `league:${moment.league.weekStart}:${moment.league.league?.id ?? 'standing'}`
  }
  if (moment.kind === 'empty') return 'empty'
  return `${moment.kind}:${localDateKey(moment.occurredAt) ?? 'current'}`
}

export function findProgressMoment(
  model: ProgressModel,
  id: string,
): ProgressOneMoment | undefined {
  const eligible = model.eligibleMoments.find(
    (moment) => progressMomentId(moment) === id,
  )
  if (eligible !== undefined) return eligible
  return progressMomentId(model.oneMoment) === id ? model.oneMoment : undefined
}

function actionForSource(
  source: SessionSource,
  actionId: string,
): ProgressActionView {
  if (source === 'exercise') return openPlace(actionId, 'exercises')
  if (source === 'challenge' || source === 'weekly') {
    return openPlace(actionId, 'challenges')
  }
  return openPlace(actionId, 'singing')
}

function momentScorePoint(
  model: ProgressModel,
  moment: ProgressOneMoment,
): ProgressScorePoint | undefined {
  if (moment.recordId === undefined) return undefined
  return (
    model.scoreTrend.points.find(
      (point) => point.recordId === moment.recordId,
    ) ??
    model.scoreTrend.comparablePersonalBests.find(
      (point) => point.recordId === moment.recordId,
    )
  )
}

function historyForMoment(
  model: ProgressModel,
  moment: ProgressOneMoment,
): ProgressHistoryItem | undefined {
  if (moment.recordId === undefined) return undefined
  return model.recentHistory.find((item) => item.id === moment.recordId)
}

function momentTitle(model: ProgressModel, moment: ProgressOneMoment): string {
  const history = historyForMoment(model, moment)
  const scorePoint = momentScorePoint(model, moment)
  if (moment.kind === 'milestone' && moment.milestone !== undefined) {
    const name = markName(moment.milestone.name)
    return PROGRESS_RECORD.momentMilestone({ name })
  }
  if (moment.kind === 'league') {
    const league = moment.league ?? model.league
    return league?.league === undefined
      ? PROGRESS_MOMENT.leagueUnnamed
      : PROGRESS_MOMENT.leagueTitle({ league: league.league.name })
  }
  if (moment.kind === 'personal-best') {
    const saved = scorePoint?.melodyName ?? history?.melodyName
    return saved === undefined
      ? PROGRESS_RECORD.momentBestUnnamed
      : PROGRESS_RECORD.momentBest({ name: shownMelodyName(saved) })
  }
  if (moment.kind === 'voiceprint-growth') {
    return PROGRESS_RECORD.momentVoiceMoved
  }
  if (moment.kind === 'voiceprint-reading') {
    const twin = moment.voiceprintGrowth?.latest?.twin
    return twin === null || twin === undefined
      ? PROGRESS_RECORD.momentVoiceSaved
      : PROGRESS_RECORD.momentVoiceTwin({ singer: twin })
  }
  if (moment.kind === 'consistency') {
    const streak = model.streak.current
    return streak === null
      ? PROGRESS_RECORD.momentStreakUncounted
      : PROGRESS_RECORD.momentStreak(streak)
  }
  if (moment.kind === 'return') return PROGRESS_RECORD.momentReturn
  if (moment.kind === 'challenge' || moment.kind === 'latest-attempt') {
    const saved = history?.melodyName ?? scorePoint?.melodyName
    if (saved !== undefined) {
      return PROGRESS_RECORD.momentCompleted({ name: shownMelodyName(saved) })
    }
    return moment.kind === 'challenge'
      ? PROGRESS_RECORD.momentCompletedChallenge
      : PROGRESS_RECORD.momentCompletedLatest
  }
  return PROGRESS_RECORD.momentEmpty
}

function momentEvidence(
  model: ProgressModel,
  moment: ProgressOneMoment,
): ProgressEvidenceView[] {
  const evidence: ProgressEvidenceView[] = []
  const at = formatDate(moment.occurredAt)
  const scorePoint = momentScorePoint(model, moment)
  const add = (fact: ProgressEvidenceView | undefined): void => {
    if (fact !== undefined && evidence.length < 3) evidence.push(fact)
  }

  if (moment.kind === 'milestone' && moment.milestone !== undefined) {
    add({
      id: 'kind',
      label: PROGRESS_RECORD.earnedMark,
      value: PROGRESS_RECORD.markKind(moment.milestone.kind),
      detail:
        moment.milestone.tier === undefined
          ? undefined
          : PROGRESS_RECORD.tier(moment.milestone.tier),
    })
    const label = PROGRESS_RECORD.earned(moment.milestone.kind)
    add(at === null ? undefined : { id: 'earned', label, value: at })
  } else if (moment.kind === 'league') {
    const league = moment.league ?? model.league
    add(
      league?.rank === null || league?.rank === undefined
        ? undefined
        : {
            id: 'rank',
            label: PROGRESS_MOMENT.leagueRank,
            value: String(league.rank),
          },
    )
    add(
      league?.points === undefined
        ? undefined
        : {
            id: 'points',
            label: PROGRESS_MOMENT.leaguePoints,
            value: formatPlain(league.points),
          },
    )
    add(
      league?.league === undefined
        ? undefined
        : {
            id: 'rung',
            label: PROGRESS_MOMENT.league,
            value: league.league.name,
          },
    )
  } else if (moment.kind === 'personal-best') {
    add(
      moment.score === undefined
        ? undefined
        : {
            id: 'score',
            label: PROGRESS_RECORD.currentScore,
            value: percentage(moment.score),
          },
    )
    add(
      scorePoint?.previousBestScore === null ||
        scorePoint?.previousBestScore === undefined
        ? undefined
        : {
            id: 'previous',
            label: PROGRESS_RECORD.previousBest,
            value: percentage(scorePoint.previousBestScore),
          },
    )
    add(
      scorePoint?.improvement === null || scorePoint?.improvement === undefined
        ? undefined
        : {
            id: 'difference',
            label: PROGRESS_RECORD.difference,
            value: PROGRESS_RECORD.scorePoints(
              ...tenths(scorePoint.improvement),
            ),
          },
    )
  } else if (
    moment.kind === 'voiceprint-growth' ||
    moment.kind === 'voiceprint-reading'
  ) {
    const latest = moment.voiceprintGrowth?.latest
    const summary = latest?.summary
    add(
      summary?.lowMidi === null ||
        summary?.lowMidi === undefined ||
        summary.highMidi === null
        ? undefined
        : {
            id: 'range',
            label: PROGRESS_RECORD.latestRange,
            value: `${midiToNoteNameOctave(summary.lowMidi)}-${midiToNoteNameOctave(summary.highMidi)}`,
          },
    )
    add(
      summary?.accuracy === null || summary?.accuracy === undefined
        ? undefined
        : {
            id: 'accuracy',
            label: PROGRESS_RECORD.latestAccuracy,
            value: percentage(summary.accuracy),
          },
    )
    add(
      summary?.steadiness === null || summary?.steadiness === undefined
        ? undefined
        : {
            id: 'steadiness',
            label: PROGRESS_RECORD.latestSteadiness,
            value: percentage(summary.steadiness),
          },
    )
  } else if (moment.kind === 'consistency') {
    add(
      model.streak.current === null
        ? undefined
        : {
            id: 'current-streak',
            label: PROGRESS_RECORD.currentStreak,
            value: PROGRESS_RECORD.days(model.streak.current),
          },
    )
    add({
      id: 'active-weeks',
      label: PROGRESS_RECORD.activeWeeks,
      value: String(
        model.activity.weeks.filter((week) => week.sessionCount > 0).length,
      ),
    })
    add({
      id: 'attempts',
      label: PROGRESS_RECORD.recordedAttempts,
      value: String(model.sessions.last13Weeks),
    })
  } else {
    add(
      moment.score === undefined
        ? undefined
        : {
            id: 'score',
            label: PROGRESS_RECORD.recordedScore,
            value: percentage(moment.score),
          },
    )
    add(
      moment.source === undefined
        ? undefined
        : {
            id: 'source',
            label: PROGRESS_RECORD.practiceKind,
            value: sourceName(moment.source),
          },
    )
    add(
      moment.returnGapDays === undefined
        ? undefined
        : {
            id: 'return-gap',
            label: PROGRESS_RECORD.timeAway,
            value: PROGRESS_RECORD.days(moment.returnGapDays),
          },
    )
    const label = PROGRESS_RECORD.recordedOn
    add(at === null ? undefined : { id: 'date', label, value: at })
  }
  return evidence
}

function momentReason(moment: ProgressOneMoment): string {
  if (moment.kind === 'league') {
    return PROGRESS_MOMENT.leagueReason
  }
  return PROGRESS_RECORD.momentReason(
    moment.kind === 'challenge' && moment.trace !== undefined
      ? 'challenge-traced'
      : moment.kind,
  )
}

function momentAction(
  model: ProgressModel,
  moment: ProgressOneMoment,
): ProgressActionView | undefined {
  const id = `continue:${progressMomentId(moment)}`
  if (moment.kind === 'empty') return undefined
  if (moment.kind === 'voiceprint-growth') {
    return {
      id,
      label: PROGRESS_RECORD.exploreConstellation,
      href: '#/voice-constellation',
    }
  }
  if (moment.kind === 'voiceprint-reading') {
    // Exercises, not Singing: an exercise always banks a progress record.
    return { id, label: PROGRESS_RECORD.startExercise, href: '#/exercises' }
  }
  if (moment.kind === 'league') return openPlace(id, 'leaderboard')
  const source = moment.source ?? model.recentHistory[0]?.source
  return source === undefined
    ? openPlace(id, 'singing')
    : actionForSource(source, id)
}

export function progressMomentToView(
  model: ProgressModel,
  moment: ProgressOneMoment,
): ProgressMomentView {
  const at = formatDate(moment.occurredAt)
  const contextParts = [
    moment.source === undefined ? null : sourceName(moment.source),
    at,
  ].filter((part): part is string => part !== null)

  return {
    id: progressMomentId(moment),
    kindId: moment.kind,
    kindLabel: momentKindLabel(moment),
    title: momentTitle(model, moment),
    context:
      contextParts.length > 0
        ? contextParts.join(' · ')
        : PROGRESS_RECORD.momentLoaded,
    evidence: momentEvidence(model, moment),
    reason: momentReason(moment),
    confidenceLabel: PROGRESS_RECORD.momentBasis(
      moment.kind === 'consistency' || moment.kind === 'return'
        ? 'dates'
        : moment.kind === 'empty'
          ? 'none'
          : moment.kind === 'voiceprint-reading'
            ? 'voiceprint'
            : 'practice',
    ),
    primaryAction: momentAction(model, moment),
    shareable: moment.kind !== 'empty',
  }
}

function momentOptions(
  model: ProgressModel,
  selected: ProgressOneMoment,
): ProgressMomentOptionView[] {
  const selectedId = progressMomentId(selected)
  return model.eligibleMoments
    .filter((moment) => progressMomentId(moment) !== selectedId)
    .slice(0, 3)
    .map((moment) => {
      const { id, title, kindId, kindLabel } = progressMomentToView(
        model,
        moment,
      )
      return { id, title, kindId, kindLabel }
    })
}

function weekMilestone(
  model: ProgressModel,
  week: ProgressActivityWeek,
): string | undefined {
  const mark = model.recognition.milestones.find((milestone) => {
    const key = localDateKey(milestone.occurredAt)
    return key !== null && key >= week.startDate && key <= week.endDate
  })
  return mark === undefined ? undefined : markName(mark.name)
}

/** How much practice, over how many days. */
function attemptsAcross(attempts: number, days: number): string {
  return PROGRESS_RECORD.attemptsAcross({
    attempts: PROGRESS_RECORD.attemptsCounted(attempts),
    days: PROGRESS_RECORD.daysCounted(days),
  })
}

function buildWeeks(model: ProgressModel): ProgressWeekView[] {
  const maximum = Math.max(
    0,
    ...model.activity.weeks.map((week) => week.sessionCount),
  )
  const sessionCoverage = model.coverage.find(
    (entry) => entry.id === 'sessions',
  )
  const historyIsWindowed = sessionCoverage?.status === 'windowed'

  return model.activity.weeks.map((week) => {
    const sources = SOURCE_ORDER.filter((source) =>
      week.days.some((day) => day.sources.includes(source)),
    )
    return {
      id: week.startDate,
      shortLabel: formatShortDate(week.startDate),
      rangeLabel: formatWeekRange(week, model.activity.throughDate),
      activityLevel: maximum === 0 ? 0 : week.sessionCount / maximum,
      activeDays: week.practiceDays,
      attempts: week.sessionCount,
      activeDaysLabel: PROGRESS_RECORD.weekDays(week.practiceDays),
      attemptsLabel: PROGRESS_RECORD.weekAttempts(week.sessionCount),
      summary:
        week.sessionCount === 0
          ? historyIsWindowed
            ? PROGRESS_RECORD.weekNotLoaded
            : PROGRESS_RECORD.weekQuiet
          : attemptsAcross(week.sessionCount, week.practiceDays),
      sources,
      coverage: historyIsWindowed
        ? 'partial'
        : week.sessionCount === 0
          ? 'empty'
          : 'complete',
      milestoneLabel: weekMilestone(model, week),
    }
  })
}

function buildRhythm(model: ProgressModel): ProgressRhythmView {
  const attempts = model.activity.days.reduce((sum, day) => sum + day.count, 0)
  const activeDays = model.activity.days.filter((day) => day.count > 0).length
  const activeWeeks = model.activity.weeks.filter(
    (week) => week.sessionCount > 0,
  ).length
  const sources = new Set(
    model.activity.days.flatMap((day) => day.sources.map(sourceKind)),
  )
  const facts: ProgressEvidenceView[] = [
    {
      id: 'active-days',
      label: PROGRESS_RECORD.activeDays,
      value: String(activeDays),
    },
    {
      id: 'attempts',
      label: PROGRESS_RECORD.scoredAttempts,
      value: String(attempts),
    },
    {
      id: 'practice-kinds',
      label: PROGRESS_RECORD.practiceKinds,
      value: String(sources.size),
    },
  ]
  if (model.streak.current !== null) {
    facts.unshift({
      id: 'current-streak',
      label: PROGRESS_RECORD.currentStreak,
      value: PROGRESS_RECORD.days(model.streak.current),
    })
  }

  return {
    title:
      activeWeeks === 0
        ? PROGRESS_RECORD.rhythmQuiet
        : PROGRESS_RECORD.rhythmWeeks(activeWeeks),
    summary:
      attempts === 0
        ? PROGRESS_RECORD.rhythmBegin
        : attemptsAcross(attempts, activeDays),
    facts: facts.slice(0, 3),
  }
}

/**
 * A plain drill's thread key carries its scoring version,
 * `voice:exercise:<type>:v<n>` (exerciseComparabilityKey in
 * exercises/exercise-comparability.ts). A rescored drill's runs start a new
 * thread under the same name, so a period spanning the rescore would show
 * two threads called the same. The thread on the older ruler says so. A
 * drill sung in more than one form keys each form apart after the version
 * (`voice:exercise:chord-stacker:v1:triads`), and its run's name says the
 * form, so those threads read apart already.
 */
const EXERCISE_THREAD_KEY = /^voice:exercise:([^:]+):v(\d+)(?::[^:]+)?$/

function exerciseThreadVersion(
  comparisonKey: string,
): { type: string; version: number } | null {
  const match = EXERCISE_THREAD_KEY.exec(comparisonKey)
  if (match === null) return null
  return { type: match[1], version: Number(match[2]) }
}

/** Each plain drill's newest scoring version seen in the history. */
function newestExerciseVersions(
  comparisonKeys: readonly string[],
): Map<string, number> {
  const newest = new Map<string, number>()
  for (const key of comparisonKeys) {
    const thread = exerciseThreadVersion(key)
    if (thread === null) continue
    newest.set(
      thread.type,
      Math.max(thread.version, newest.get(thread.type) ?? 0),
    )
  }
  return newest
}

function skillThreadLabel(
  melodyName: string,
  comparisonKey: string,
  newest: ReadonlyMap<string, number>,
): string {
  const thread = exerciseThreadVersion(comparisonKey)
  const superseded =
    thread !== null && thread.version < (newest.get(thread.type) ?? 0)
  const name = shownMelodyName(melodyName)
  return superseded ? PROGRESS_RECORD.threadEarlier({ name }) : name
}

function buildSkillThreads(model: ProgressModel): ProgressSkillThreadView[] {
  const newest = newestExerciseVersions(
    model.scoreTrend.comparableSeries.map((series) => series.comparisonKey),
  )
  return model.scoreTrend.comparableSeries
    .map((series): ProgressSkillThreadView | null => {
      const periodPoints = series.points.filter(
        (point) =>
          point.date >= model.activity.fromDate &&
          point.date <= model.activity.throughDate,
      )
      if (periodPoints.length < 2) return null
      const displayPoints = periodPoints.slice(-MAX_THREAD_POINTS)
      const latest = displayPoints[displayPoints.length - 1]
      const summary =
        latest.isComparablePersonalBest && latest.improvement !== null
          ? PROGRESS_RECORD.threadAbove(...tenths(latest.improvement))
          : PROGRESS_RECORD.threadAttempts(periodPoints.length)
      return {
        id: `thread:${series.comparisonKey}`,
        label: skillThreadLabel(
          series.melodyName,
          series.comparisonKey,
          newest,
        ),
        context: PROGRESS_RECORD.threadSetup({
          kind: sourceName(series.source),
        }),
        metricLabel: PROGRESS_RECORD.threadScore,
        summary,
        points: displayPoints.map((point) => ({
          id: point.recordId,
          label: formatShortDate(point.date),
          value: percentage(point.score),
          level: Math.min(1, Math.max(0, point.score / 100)),
        })),
        action: actionForSource(
          series.source,
          `thread:${series.comparisonKey}`,
        ),
      }
    })
    .filter((thread): thread is ProgressSkillThreadView => thread !== null)
}

function buildVoiceAtlas(model: ProgressModel): ProgressVoiceAtlasView {
  const latest = model.voiceprintGrowth.latest
  const actions: ProgressActionView[] = [
    { id: 'voice-map', label: PROGRESS_RECORD.mapVoiceAgain, href: '/mirror' },
    openPlace('voice-analysis', 'analysis'),
  ]
  if (latest?.twin !== null && latest?.twin !== undefined) {
    actions.push({
      id: 'voice-constellation',
      label: PROGRESS_RECORD.exploreConstellation,
      href: '#/voice-constellation',
    })
  }
  if (latest === null) {
    return {
      title: PROGRESS_RECORD.voiceNoneTitle,
      measuredAtLabel: PROGRESS_RECORD.voiceNone,
      description: PROGRESS_RECORD.voiceNoneText,
      metrics: [],
      actions,
    }
  }

  const summary = latest.summary
  const metrics: ProgressEvidenceView[] = []
  if (summary.lowMidi !== null && summary.highMidi !== null) {
    metrics.push({
      id: 'range',
      label: PROGRESS_RECORD.measuredRange,
      value: `${midiToNoteNameOctave(summary.lowMidi)}-${midiToNoteNameOctave(summary.highMidi)}`,
    })
  }
  if (summary.semitones !== null) {
    metrics.push({
      id: 'span',
      label: PROGRESS_RECORD.measuredSpan,
      value: PROGRESS_RECORD.semitones(Math.round(summary.semitones)),
    })
  }
  if (summary.accuracy !== null) {
    metrics.push({
      id: 'accuracy',
      label: PROGRESS_RECORD.accuracy,
      value: percentage(summary.accuracy),
    })
  }
  if (summary.steadiness !== null) {
    metrics.push({
      id: 'steadiness',
      label: PROGRESS_RECORD.steadiness,
      value: percentage(summary.steadiness),
    })
  }

  const mapped = formatDate(latest.takenAt)
  return {
    title:
      latest.twin === null
        ? PROGRESS_RECORD.voiceTitle
        : PROGRESS_RECORD.voiceTwinTitle({ singer: latest.twin }),
    twinName: latest.twin ?? undefined,
    portraitUrl:
      latest.twin === null ? undefined : legendTierSrc(latest.twin, 'mid'),
    measuredAtLabel:
      mapped === null
        ? PROGRESS_RECORD.voiceMappedUndated
        : PROGRESS_RECORD.voiceMapped({ date: mapped }),
    description: PROGRESS_RECORD.voiceText,
    metrics,
    actions,
  }
}

function latestAccountActivity(
  activities: readonly UserActivity[],
): UserActivity | undefined {
  return activities.reduce<UserActivity | undefined>((latest, activity) => {
    if (localDateKey(activity.at) === null) return latest
    if (latest === undefined) return activity
    return activity.at > latest.at ? activity : latest
  }, undefined)
}

function buildPaths(model: ProgressModel): ProgressPathsView {
  const sourceDays = SOURCE_ORDER.map((source) => {
    const days = model.activity.days.filter((day) =>
      day.sources.includes(source),
    )
    return {
      source,
      days: days.length,
      firstDate: days[0]?.date ?? null,
    }
  }).filter((entry) => entry.days > 0 && entry.firstDate !== null)
  sourceDays.sort((a, b) =>
    (a.firstDate ?? '').localeCompare(b.firstDate ?? ''),
  )
  const latestActiveDay = [...model.activity.days]
    .reverse()
    .find((day) => day.count > 0)
  const latestActivity = latestAccountActivity(model.recentActivity)
  const accountActivityIsNewest =
    latestActivity !== undefined &&
    (latestActiveDay === undefined ||
      (localDateKey(latestActivity.at) ?? '') > latestActiveDay.date)
  const latestSource = accountActivityIsNewest
    ? undefined
    : latestActiveDay?.sources[0]
  const scoredSegments: ProgressPathSegmentView[] = sourceDays.map((entry) => ({
    id: `path:${entry.source}`,
    label: sourceName(entry.source),
    detail: PROGRESS_RECORD.pathDays(entry.days),
    source: entry.source,
    namedByKind: true,
    status: latestSource === entry.source ? 'current' : 'visited',
  }))
  const accountSegments = Object.entries(ACCOUNT_PATHS).flatMap(
    ([kindValue, definition]): ProgressPathSegmentView[] => {
      const kind = kindValue as UserActivityKind
      const count = model.activityCounts[kind] ?? 0
      if (count <= 0) return []
      const counted = {
        count: definition.counted(count, { n: formatPlain(count) }),
      }
      return [
        {
          id: `path:account:${kind}`,
          label: PROGRESS_RECORD.pathAct(kind),
          detail: model.activityHistory.complete
            ? PROGRESS_RECORD.pathOverall(counted)
            : PROGRESS_RECORD.pathAtLeast(counted),
          status:
            accountActivityIsNewest && latestActivity?.kind === kind
              ? 'current'
              : 'visited',
        },
      ]
    },
  )
  const segments = [...scoredSegments, ...accountSegments]
  const currentAccountPath =
    accountActivityIsNewest && latestActivity !== undefined
      ? ACCOUNT_PATHS[latestActivity.kind]
      : undefined
  const recommendation =
    currentAccountPath?.action() ??
    (latestSource === undefined
      ? undefined
      : actionForSource(latestSource, `path:return:${latestSource}`))

  return {
    summary: PROGRESS_RECORD.pathsCover(
      segments.length === 0
        ? 'none'
        : scoredSegments.length > 0 && accountSegments.length > 0
          ? model.activityHistory.complete
            ? 'both'
            : 'both-loaded'
          : scoredSegments.length > 0
            ? 'runs'
            : model.activityHistory.complete
              ? 'acts'
              : 'acts-loaded',
    ),
    segments,
    recommendation,
    recommendationReason:
      currentAccountPath !== undefined && latestActivity !== undefined
        ? PROGRESS_RECORD.pathLastAct(latestActivity.kind)
        : latestSource === undefined
          ? undefined
          : PROGRESS_RECORD.pathLastDay(latestSource),
  }
}

function buildMilestones(model: ProgressModel): ProgressMilestoneView[] {
  return model.recognition.milestones
    .slice(0, MAX_MILESTONES)
    .map((milestone) => {
      const date = formatDate(milestone.occurredAt)
      return {
        id: milestone.id,
        title: markName(milestone.name),
        kindLabel: PROGRESS_RECORD.mark(
          milestone.kind === 'badge'
            ? (milestone.tier ?? 'badge')
            : 'achievement',
        ),
        earnedAtLabel:
          date === null
            ? PROGRESS_RECORD.earnedUndated
            : PROGRESS_RECORD.earnedOn(milestone.kind, { date }),
        detail: markLine(milestone.name, milestone.description),
        artUrl: badgeArtSrc(milestone.icon),
        // Carried even when `artUrl` resolves: the view picks one or the
        // other, and a badge whose .webp 404s still has a glyph to fall to.
        icon: milestone.icon,
      }
    })
}

/**
 * The card's zone, from the cut the Leaderboard and the phone's Leagues
 * screen draw (league-board.ts): only a member with points moves up, so a
 * place in the top ten with none is the holding zone, not promotion.
 */
function leagueZone(model: ProgressModel): string | undefined {
  const league = model.league
  if (league === null || league === undefined) return undefined
  const zone = leagueZoneOf(league)
  return zone === null ? undefined : PROGRESS_RECORD.leagueZone(zone)
}

function buildLeague(model: ProgressModel): ProgressLeagueView | undefined {
  const league = model.league
  if (league?.eligible !== true || league.league === undefined) return undefined
  const { rank, cohortSize, points, weekStart } = league
  const rankLabel =
    rank !== null && rank !== undefined
      ? cohortSize === undefined
        ? PROGRESS_RECORD.leagueRank(rank)
        : PROGRESS_RECORD.leagueRankOf(rank, { size: cohortSize })
      : points === undefined
        ? PROGRESS_RECORD.leagueStanding
        : PROGRESS_RECORD.leaguePoints(points, { n: formatPlain(points) })
  return {
    title: league.league.name,
    rankLabel,
    periodLabel:
      weekStart === undefined
        ? PROGRESS_RECORD.leagueWeekUndated
        : PROGRESS_RECORD.leagueWeek({
            date: formatDate(weekStart) ?? weekStart,
          }),
    zoneLabel: leagueZone(model),
    artUrl: league.league.trophyAsset ?? undefined,
    action: openPlace('league:open', 'leaderboard'),
  }
}

function normalizeHistoryFilter(
  value: string | undefined,
): ProgressHistoryFilterId {
  return value !== undefined &&
    (value === 'all' || SOURCE_ORDER.includes(value as ProgressSourceKind))
    ? (value as ProgressHistoryFilterId)
    : 'all'
}

function historyFacts(item: ProgressHistoryItem): string[] {
  const facts: string[] = []
  if (Number.isFinite(item.score) && item.score >= 0 && item.score <= 100) {
    facts.push(PROGRESS_RECORD.runScore({ percent: percentage(item.score) }))
  }
  if (
    Number.isFinite(item.accuracy) &&
    item.accuracy >= 0 &&
    item.accuracy <= 100
  ) {
    facts.push(
      PROGRESS_RECORD.runAccuracy({ percent: percentage(item.accuracy) }),
    )
  }
  if (item.notesTotal > 0 && item.notesHit >= 0) {
    facts.push(
      PROGRESS_RECORD.runNotes(item.notesTotal, { hit: item.notesHit }),
    )
  }
  if (item.durationMs !== null) facts.push(formatDuration(item.durationMs))
  if (item.isComparablePersonalBest) facts.push(PROGRESS_RECORD.runBest)
  return facts
}

function historyItemView(
  item: ProgressHistoryItem,
  accountHeld: boolean,
): ProgressHistoryItemView {
  return {
    id: item.id,
    occurredAtLabel: formatDate(item.occurredAt) ?? PROGRESS_RECORD.runUndated,
    title: shownMelodyName(item.melodyName),
    context:
      item.comparisonKey === null
        ? PROGRESS_RECORD.runScored
        : PROGRESS_RECORD.runComparable,
    facts: historyFacts(item),
    onThisDevice: !accountHeld,
    storageLabel: accountHeld
      ? PROGRESS_RECORD.accountHistory
      : PROGRESS_RECORD.onThisDevice,
    source: sourceKind(item.source),
    coverageLabel:
      item.comparisonKey === null
        ? PROGRESS_RECORD.runNotComparable
        : PROGRESS_RECORD.runReady,
    action: actionForSource(item.source, `history:${item.id}`),
  }
}

function buildHistory(
  model: ProgressModel,
  accountHeld: boolean,
  filterValue: string | undefined,
): ProgressHistoryView {
  const activeFilterId = normalizeHistoryFilter(filterValue)
  const periodItems = model.recentHistory.filter((item) =>
    dateWithinPeriod(item.occurredAt, model),
  )
  const filtered =
    activeFilterId === 'all'
      ? periodItems
      : periodItems.filter((item) => item.source === activeFilterId)
  return {
    summary: PROGRESS_RECORD.historyCount(periodItems.length),
    activeFilterId,
    filters: [
      { id: 'all', label: PROGRESS_RECORD.historyAll },
      ...SOURCE_ORDER.map((id) => ({ id, label: sourceName(id) })),
    ],
    items: filtered.map((item) => historyItemView(item, accountHeld)),
  }
}

function coverageEntry(
  model: ProgressModel,
  id: ProgressCoverageLabel['id'],
): ProgressCoverageLabel | undefined {
  return model.coverage.find((entry) => entry.id === id)
}

function buildCoverageView(
  model: ProgressModel,
  accountHeld: boolean,
): ProgressCoverageView {
  const sessions = coverageEntry(model, 'sessions')
  const rhythm = coverageEntry(model, 'rhythm')
  const status: ProgressCoverageView['status'] =
    sessions?.status === 'unavailable'
      ? 'offline'
      : !accountHeld
        ? 'device-only'
        : sessions?.status === 'windowed'
          ? 'partial'
          : 'complete'
  const detail = [sessions?.label, rhythm?.label]
    .filter((label): label is string => label !== undefined)
    .join(' · ')
  return {
    scopeLabel: accountHeld
      ? PROGRESS_RECORD.accountProgress
      : PROGRESS_RECORD.onThisDevice,
    detail:
      detail === ''
        ? PROGRESS_RECORD.coverageUnknown
        : `${detail}. ${sessions?.detail ?? ''}`.trim(),
    status,
    boundaryLabel:
      sessions?.status === 'windowed'
        ? PROGRESS_RECORD.coverageEarlier
        : undefined,
    continuityAction: accountHeld
      ? undefined
      : {
          id: 'progress:continuity',
          label: PROGRESS_RECORD.keepWithAccount,
          href: '#/settings/account',
        },
  }
}

function buildAtlasActivityTrace(
  weeks: readonly ProgressWeekView[],
): ProgressTraceView | undefined {
  if (weeks.length === 0) return undefined
  return {
    label: PROGRESS_RECORD.rhythmTrace,
    values: weeks.map((week) => week.activityLevel),
  }
}

export function buildProgressPageSnapshot(
  model: ProgressModel,
  options: BuildProgressPageSnapshotOptions,
): ProgressPageSnapshot {
  const selected =
    (options.selectedMomentId === undefined
      ? undefined
      : findProgressMoment(model, options.selectedMomentId)) ?? model.oneMoment
  const weeks = buildWeeks(model)
  const selectedWeekId = weeks.some(
    (week) => week.id === options.selectedWeekId,
  )
    ? options.selectedWeekId
    : weeks.at(-1)?.id

  return {
    periodLabel: PROGRESS_RECORD.periodLabel,
    periodContext: PROGRESS_RECORD.periodContext,
    activePeriodId: PERIOD_ID,
    periodOptions: [{ id: PERIOD_ID, label: PROGRESS_RECORD.periodOption }],
    selectedWeekId,
    moment: progressMomentToView(model, selected),
    alternateMoments: momentOptions(model, selected),
    weeks,
    atlasTrace: buildAtlasActivityTrace(weeks),
    rhythm: buildRhythm(model),
    skillThreads: buildSkillThreads(model),
    voice: buildVoiceAtlas(model),
    paths: buildPaths(model),
    milestones: buildMilestones(model),
    milestonesAvailable: model.recognition.available,
    cabinet: buildCabinet(model, formatDate),
    league: buildLeague(model),
    history: buildHistory(model, options.accountHeld, options.historyFilterId),
    coverage: buildCoverageView(model, options.accountHeld),
  }
}

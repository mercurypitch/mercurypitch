// ============================================================
// Progress share model — the pure truth boundary between the longitudinal
// Progress model and the canvas renderer's compact semantic payload.
// ============================================================

import { formatDate, formatSigned, localizeFigures, percentSign, } from '@/lib/i18n/format'
import { appLocale, intlTag } from '@/lib/i18n/locale'
import { midiToNoteNameOctave } from '@/lib/note-utils'
import type { ProgressHistoryItem, ProgressModel, ProgressOneMoment, ProgressScorePoint, ProgressVoiceprintGrowth, } from './model'
import { PROGRESS_RECORD } from './progress-record.messages'
import { PROGRESS_SHARE } from './progress-share.messages'
import { RUN_KIND_WORDS } from './run-kinds.messages'
import type { ProgressPitchTrace, ProgressShareFact, ProgressShareMoment, } from './share-card'

function finite(value: number | null | undefined): value is number {
  return value !== null && value !== undefined && Number.isFinite(value)
}

function clean(value: string | null | undefined): string {
  return value?.trim() ?? ''
}

/** With a tenth at most, "3.5" or "4", in the app language's marks. */
function number(value: number): string {
  return localizeFigures(
    Number.isInteger(value)
      ? String(value)
      : value.toFixed(1).replace(/\.0$/, ''),
  )
}

/** The same for a change: "+3.5", "−4". */
function signed(value: number): string {
  return formatSigned(Number(value.toFixed(1)))
}

function percentage(value: number | null | undefined): string | null {
  return finite(value) && value >= 0 && value <= 100
    ? `${number(value)}${percentSign()}`
    : null
}

const DAY = {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
} as const

/**
 * A day as the card writes it, or nothing for no date. In English it is
 * "Aug 9, 2026" on every phone: `formatDate` alone would write "9 Aug 2026"
 * on one set to British English.
 */
function dayOf(value: string | number | null | undefined): string | null {
  if (value === null || value === undefined || value === '') return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return intlTag(appLocale()) === 'en'
    ? new Intl.DateTimeFormat('en-US', DAY).format(date)
    : formatDate(date, DAY)
}

function dateRange(
  from: string | null | undefined,
  through: string | null | undefined,
): string | null {
  const first = dayOf(from)
  const latest = dayOf(through)
  if (first === null) return latest
  if (latest === null || latest === first) return first
  return PROGRESS_SHARE.dates({ first, latest })
}

function fact(
  value: string | null | undefined,
  label: string,
): ProgressShareFact | null {
  const cleanValue = clean(value)
  return cleanValue === '' ? null : { value: cleanValue, label }
}

function keepFacts(
  facts: ReadonlyArray<ProgressShareFact | null>,
): ProgressShareFact[] {
  return facts
    .filter((item): item is ProgressShareFact => item !== null)
    .slice(0, 3)
}

function historyFor(
  moment: ProgressOneMoment,
  model: ProgressModel,
): ProgressHistoryItem | undefined {
  if (moment.recordId === undefined) return undefined
  return model.recentHistory.find((item) => item.id === moment.recordId)
}

function personalBestPoint(
  moment: ProgressOneMoment,
  model: ProgressModel,
): ProgressScorePoint | undefined {
  if (moment.recordId === undefined) return undefined
  return model.scoreTrend.comparablePersonalBests.find(
    (point) => point.recordId === moment.recordId,
  )
}

function attemptFacts(
  moment: ProgressOneMoment,
  model: ProgressModel,
  scoreLabel: string = PROGRESS_SHARE.score,
): ProgressShareFact[] {
  const history = historyFor(moment, model)
  const score = percentage(moment.score)
  const accuracy = percentage(history?.accuracy)
  const notes =
    history !== undefined &&
    finite(history.notesHit) &&
    finite(history.notesTotal) &&
    history.notesHit >= 0 &&
    history.notesTotal > 0 &&
    history.notesHit <= history.notesTotal
      ? `${number(history.notesHit)} / ${number(history.notesTotal)}`
      : null
  const source = moment.source ?? history?.source

  return keepFacts([
    fact(score, scoreLabel),
    fact(accuracy, PROGRESS_SHARE.pitchAccuracy),
    fact(notes, PROGRESS_SHARE.notesHit),
    score === null && source !== undefined
      ? fact(RUN_KIND_WORDS.run(source), PROGRESS_SHARE.practiceSource)
      : null,
  ])
}

function milestoneFacts(moment: ProgressOneMoment): ProgressShareFact[] {
  const milestone = moment.milestone
  if (milestone === undefined) return []
  const tier = milestone.tier
  return keepFacts([
    fact(PROGRESS_RECORD.markKind(milestone.kind), PROGRESS_SHARE.milestone),
    tier === undefined
      ? null
      : fact(PROGRESS_SHARE.tier(tier), PROGRESS_SHARE.badgeTier),
  ])
}

function leagueFacts(
  moment: ProgressOneMoment,
  model: ProgressModel,
): ProgressShareFact[] {
  const league = moment.league ?? model.league
  if (league === null || league === undefined || !league.eligible) return []
  return keepFacts([
    fact(league.league?.name, PROGRESS_SHARE.league),
    finite(league.rank) && league.rank > 0
      ? fact(`#${number(league.rank)}`, PROGRESS_SHARE.leagueRank)
      : null,
    finite(league.points) && league.points >= 0
      ? fact(number(league.points), PROGRESS_SHARE.leaguePoints(league.points))
      : null,
  ])
}

function personalBestFacts(
  moment: ProgressOneMoment,
  model: ProgressModel,
): ProgressShareFact[] {
  const point = personalBestPoint(moment, model)
  return keepFacts([
    fact(percentage(moment.score), PROGRESS_SHARE.best),
    fact(percentage(point?.previousBestScore), PROGRESS_SHARE.previousBest),
    finite(point?.improvement) && point.improvement > 0
      ? fact(
          `+${number(point.improvement)}`,
          PROGRESS_SHARE.pointsOver(point.improvement),
        )
      : null,
  ])
}

function voiceprintFacts(
  moment: ProgressOneMoment,
  model: ProgressModel,
): ProgressShareFact[] {
  const growth: ProgressVoiceprintGrowth =
    moment.voiceprintGrowth ?? model.voiceprintGrowth
  const facts: Array<ProgressShareFact | null> = []
  const addChange = (
    value: number | null,
    label: string,
    unit: 'semitones' | 'points',
  ): void => {
    if (finite(value) && value !== 0) {
      facts.push(fact(PROGRESS_SHARE[unit](value, { n: signed(value) }), label))
    }
  }

  addChange(growth.deltas.semitones, PROGRESS_SHARE.rangeChange, 'semitones')
  addChange(growth.deltas.accuracy, PROGRESS_SHARE.accuracyChange, 'points')
  addChange(growth.deltas.steadiness, PROGRESS_SHARE.steadinessChange, 'points')
  // Nothing reaches these two, so they stay in English: a voiceprint makes a
  // moment by a change in one of the three above (model.ts,
  // buildVoiceprintGrowth).
  if (facts.length === 0) {
    addChange(growth.deltas.lowMidi, 'low edge change', 'semitones')
    addChange(growth.deltas.highMidi, 'high edge change', 'semitones')
  }
  if (facts.length < 3 && growth.count >= 2) {
    facts.push(
      fact(number(growth.count), PROGRESS_SHARE.voiceprints(growth.count)),
    )
  }
  return keepFacts(facts)
}

function readingFacts(
  moment: ProgressOneMoment,
  model: ProgressModel,
): ProgressShareFact[] {
  const summary = (moment.voiceprintGrowth ?? model.voiceprintGrowth).latest
    ?.summary
  const low = summary?.lowMidi
  const high = summary?.highMidi
  return keepFacts([
    finite(low) && finite(high)
      ? fact(
          `${midiToNoteNameOctave(low)}-${midiToNoteNameOctave(high)}`,
          PROGRESS_SHARE.range,
        )
      : null,
    fact(percentage(summary?.accuracy), PROGRESS_SHARE.accuracy),
    fact(percentage(summary?.steadiness), PROGRESS_SHARE.steadiness),
  ])
}

function consistencyFacts(model: ProgressModel): ProgressShareFact[] {
  const current = model.streak.current
  const longest = model.streak.longest
  const { last7Days } = model.sessions
  return keepFacts([
    finite(current) && current > 0
      ? fact(number(current), PROGRESS_SHARE.streakDays(current))
      : null,
    last7Days > 0
      ? fact(number(last7Days), PROGRESS_SHARE.weekAttempts(last7Days))
      : null,
    finite(longest) && longest > 0 && longest !== current
      ? fact(
          number(longest),
          model.streak.longestIsWindowed
            ? PROGRESS_SHARE.longestLoaded
            : PROGRESS_SHARE.longestStreak,
        )
      : null,
  ])
}

function returnFacts(
  moment: ProgressOneMoment,
  model: ProgressModel,
): ProgressShareFact[] {
  const gap = moment.returnGapDays
  return keepFacts([
    finite(gap) && gap >= 1
      ? fact(number(gap), PROGRESS_SHARE.daysAway(gap))
      : null,
    ...attemptFacts(moment, model, PROGRESS_SHARE.returnScore),
  ])
}

function factsFor(
  moment: ProgressOneMoment,
  model: ProgressModel,
): ProgressShareFact[] {
  switch (moment.kind) {
    case 'milestone':
      return milestoneFacts(moment)
    case 'league':
      return leagueFacts(moment, model)
    case 'personal-best':
      return personalBestFacts(moment, model)
    case 'voiceprint-growth':
      return voiceprintFacts(moment, model)
    case 'voiceprint-reading':
      return readingFacts(moment, model)
    case 'consistency':
      return consistencyFacts(model)
    case 'challenge':
      return attemptFacts(moment, model, PROGRESS_SHARE.challengeScore)
    case 'return':
      return returnFacts(moment, model)
    case 'latest-attempt':
      return attemptFacts(moment, model)
    case 'empty':
      return []
  }
}

function traceFor(moment: ProgressOneMoment): ProgressPitchTrace | undefined {
  if (moment.kind !== 'challenge' || moment.trace === undefined)
    return undefined
  const points = moment.trace.samples.flatMap(([time, hz]) => {
    if (!finite(time) || time < 0 || !finite(hz) || hz <= 0) return []
    const pitch = 69 + 12 * Math.log2(hz / 440)
    return finite(pitch) ? [{ time, pitch }] : []
  })
  if (points.length < 2) return undefined
  let firstTime = Number.POSITIVE_INFINITY
  let lastTime = Number.NEGATIVE_INFINITY
  for (const point of points) {
    firstTime = Math.min(firstTime, point.time)
    lastTime = Math.max(lastTime, point.time)
  }
  if (firstTime === lastTime) return undefined

  return {
    points,
    description: PROGRESS_SHARE.contour(
      moment.source === 'weekly' ? 'weekly' : 'challenge',
    ),
  }
}

function periodFor(
  moment: ProgressOneMoment,
  model: ProgressModel,
): string | null {
  if (moment.kind === 'voiceprint-growth') {
    const growth = moment.voiceprintGrowth ?? model.voiceprintGrowth
    return dateRange(growth.first?.takenAt, growth.latest?.takenAt)
  }
  if (moment.kind === 'league') {
    const weekStart = (moment.league ?? model.league)?.weekStart
    const date = dayOf(weekStart)
    return date === null
      ? dayOf(moment.occurredAt)
      : PROGRESS_RECORD.leagueWeek({ date })
  }
  return dayOf(moment.occurredAt)
}

/**
 * Converts one already-selected Progress story into the complete share-card
 * payload. It adds only measured context held by the same model snapshot;
 * identity remains absent until the Share Studio's explicit opt-in.
 */
export function buildProgressShareMoment(
  moment: ProgressOneMoment,
  model: ProgressModel,
): ProgressShareMoment {
  return {
    claim: moment.headline,
    facts: factsFor(moment, model),
    context: clean(moment.detail) === '' ? null : moment.detail,
    period: periodFor(moment, model),
    handle: null,
    trace: traceFor(moment),
  }
}

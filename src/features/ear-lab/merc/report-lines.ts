// ============================================================
// The native Ear Report's lines and its maps' axes (MercReport.tsx,
// docs/plans/ear-lab-native-look.md, "The Ear Report"): Merc's line from
// the numbers, how often a slip happened, the Index's caption, and which
// of a wide bank's items a map draws. The words are in report.messages.ts.
//
// A mix-up is said as a count, never as a share of tries: the tries are
// counted from tapped answers only, so a mix-up sung into the mic would
// read as a larger share than it is.
// ============================================================

import type { ConfusionMatrix, TopConfusion } from '@/lib/ear/confusion-report'
import type { CalibrationRunEntry } from '@/stores/ear-lab-store'
import { dateLabel } from '../instruments'
import type { ConfusionSection, ReportRange } from '../report-data'
import { countedLine } from './merc-lines'
import { MERC_LINES } from './merc-lines.messages'
import { EAR_REPORT, EAR_REPORT_ENGLISH } from './report.messages'

/** "once", "twice", "7 times": a map counts in digits from three on, where
 *  Merc's own lines have words to twelve. */
export function timesWord(count: number): string {
  if (count === 1) return MERC_LINES.times('1')
  if (count === 2) return MERC_LINES.times('2')
  return MERC_LINES.timesMany(count)
}

/** How many seals a range holds: in words to twelve, then in digits. */
function sealsHeld(count: number, range: ReportRange): string {
  const { sealsFourWeeks, sealsTwelveWeeks, sealsAllTime } = EAR_REPORT_ENGLISH
  switch (range) {
    case '4w':
      return countedLine(
        sealsFourWeeks,
        count,
        EAR_REPORT.sealsFourWeeks,
        EAR_REPORT.sealsFourWeeksMany,
      )
    case '12w':
      return countedLine(
        sealsTwelveWeeks,
        count,
        EAR_REPORT.sealsTwelveWeeks,
        EAR_REPORT.sealsTwelveWeeksMany,
      )
    case 'all':
      return countedLine(
        sealsAllTime,
        count,
        EAR_REPORT.sealsAllTime,
        EAR_REPORT.sealsAllTimeMany,
      )
  }
}

/**
 * The line under the Index's trace: "Three seals in twelve weeks. Only a
 * calibration moves it." `count` is the seals inside the range.
 */
export function sealsCaption(count: number, range: ReportRange): string {
  return `${sealsHeld(count, range)} ${EAR_REPORT.onlyCalibration}`
}

/** Beyond this many items a phone's map would be too fine to read. */
export const MAP_MAX_ITEMS = 8

/**
 * The items a map draws, in the bank's order: all of them for a bank of
 * up to MAP_MAX_ITEMS, else only those with a mix-up either way (as what
 * played or as what was answered), and at least two.
 */
export function mapLabels(matrix: ConfusionMatrix): string[] {
  const { labels, cells } = matrix
  if (labels.length <= MAP_MAX_ITEMS) return [...labels]
  const involved = labels.filter((_, i) =>
    labels.some((__, j) => cells[i][j] > 0 || cells[j][i] > 0),
  )
  if (involved.length >= 2) return involved
  // One item alone has no map: show it with its neighbour in the bank.
  const at = labels.indexOf(involved[0] ?? labels[0])
  const next = at + 1 < labels.length ? at + 1 : at - 1
  return [labels[Math.min(at, next)], labels[Math.max(at, next)]]
}

/** The mix-up that slips most, across the drills, by its count. */
export interface WorstMixUp {
  readonly section: ConfusionSection
  readonly confusion: TopConfusion
}

export function worstMixUp(
  tops: readonly { section: ConfusionSection; top: readonly TopConfusion[] }[],
): WorstMixUp | null {
  let worst: WorstMixUp | null = null
  for (const { section, top } of tops) {
    const first = top[0]
    if (first === undefined) continue
    if (worst === null || first.count > worst.confusion.count) {
      worst = { section, confusion: first }
    }
  }
  return worst
}

/**
 * Merc's line at the top of the report: how the Index moved since the
 * seal before, and the mix-up that slips most, from the numbers alone.
 * `seals` are the calibrations, newest first.
 */
export function reportLine(
  seals: readonly CalibrationRunEntry[],
  worst: WorstMixUp | null,
): string {
  const [latest, previous] = seals
  if (latest === undefined && worst === null) return EAR_REPORT.start
  const slips = worst === null ? EAR_REPORT.noSlips : slipsMost(worst)
  return `${indexLine(latest, previous)} ${slips}`
}

/** "Same slips to up the most.": the answer that played opens the sentence,
 *  and the one given stands inside it. */
function slipsMost({ section, confusion }: WorstMixUp): string {
  return EAR_REPORT.slipsMost({
    expected: section.spoken(confusion.expected),
    answered: (section.inLine ?? section.spoken)(confusion.answered),
  })
}

/** Where the Index stands since the seal before. */
function indexLine(
  latest: CalibrationRunEntry | undefined,
  previous: CalibrationRunEntry | undefined,
): string {
  if (latest === undefined) return EAR_REPORT.nothingSealed
  if (previous === undefined)
    return EAR_REPORT.sealedAt({ index: latest.index })
  const by = latest.index - previous.index
  return EAR_REPORT.indexMoved(by > 0 ? 'up' : by < 0 ? 'down' : 'level', {
    by: Math.abs(by),
    date: dateLabel(previous.at),
  })
}

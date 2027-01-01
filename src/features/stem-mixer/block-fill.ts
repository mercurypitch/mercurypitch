// ============================================================
// Block fill — copying a mapped chorus onto its other instances
// ============================================================
//
// Map the chorus once and every later repeat of it gets the same shape, moved
// to where that repeat actually starts. This is the arithmetic for one such
// copy: take the template's lines, words, ends and sub-word splits, and shift
// all four by the same delta.
//
// It is worth having on its own because it writes four maps at once and runs
// without the singer watching. A delta applied to three of them and not the
// fourth does not look wrong on the row — it desynchronises the highlighter
// from the words underneath it, several minutes into the song.
//
// Tests: src/tests/block-fill.test.ts
// Plan: docs/plans/lrc-mapper-studio-plan.md (Phase 0).

import { isMappableLine, lineWordCount } from './lrc-gen-passes'
import type { WordSweepTimingsMap, WordTimingsMap } from './types'

/** Timings are stored to the millisecond; anything finer is measurement noise. */
const toMs = (time: number): number => Math.round(time * 1000) / 1000

export interface BlockTimings {
  lineTimes: (number | undefined)[]
  wordTimings: WordTimingsMap
  wordEndTimings: WordTimingsMap
  wordSweepTimings: WordSweepTimingsMap
}

/** A line of the first pass, and the same line where the block comes again. */
export interface BlockFillPair {
  from: number
  to: number
  /** Whether the words can go along: both lines have the same number. */
  words: boolean
}

export interface BlockFillPlan {
  pairs: BlockFillPair[]
  /** Seconds to add: where the repeat starts, minus where the first pass does. */
  delta: number
  /** The row after the repeat. The times from there on are then not minded:
   *  in a song that is mapped anew they are still the old ones. */
  end?: number
}

/**
 * Pair the sung lines of a block's first pass with those of a repeat, in
 * order. A rest is a row of its own and can stand in one of the two alone,
 * so a copy row by row would be a line out from there on.
 */
export function pairSungLines(
  lines: string[],
  firstPass: readonly number[],
  [start, end]: readonly [number, number],
): BlockFillPair[] {
  const sung = (row: number) => isMappableLine(lines[row])
  const again: number[] = []
  for (let row = start; row < end; row++) if (sung(row)) again.push(row)
  return firstPass
    .filter(sung)
    .slice(0, again.length)
    .map((from, i) => ({
      from,
      to: again[i],
      words: lineWordCount(lines[from]) === lineWordCount(lines[again[i]]),
    }))
}

/** How many words of a line have a time. */
export function wordCount(timings: BlockTimings, row: number): number {
  return (timings.wordTimings[row] ?? []).filter(
    (time) => typeof time === 'number',
  ).length
}

/** When the next line that has a time starts. */
function nextStart(
  lineTimes: readonly (number | undefined)[],
  row: number,
  end = lineTimes.length,
): number | undefined {
  for (let i = row + 1; i < end; i++)
    if (typeof lineTimes[i] === 'number') return lineTimes[i]
  return undefined
}

function dropWords(timings: BlockTimings, row: number): void {
  delete timings.wordTimings[row]
  delete timings.wordEndTimings[row]
  delete timings.wordSweepTimings[row]
}

/**
 * Give the line `to` the words, ends and splits of the line `from`, counted
 * from its own start. `from` is the first pass's line, or `to` itself, whose
 * own words then move along with it.
 *
 * They are counted from the first word, which is where the line starts.
 */
function copyWords(
  into: BlockTimings,
  timings: BlockTimings,
  from: number,
  to: number,
  end?: number,
): void {
  const origin =
    timings.wordTimings[from]?.[0] ??
    (from === to ? undefined : timings.lineTimes[from])
  const start = into.lineTimes[to]
  if (origin === undefined || start === undefined) return
  const starts = timings.wordTimings[from] ?? []
  const ends = timings.wordEndTimings[from] ?? []
  const sweeps = Object.entries(timings.wordSweepTimings[from] ?? {})

  // A repeat sung faster has less room for the line. Its words are then set
  // as far apart as the room allows, and never run into the next line.
  const length =
    Math.max(
      origin,
      ...[...starts, ...ends].filter((time) => typeof time === 'number'),
    ) - origin
  const next = nextStart(into.lineTimes, to, end)
  const room = next === undefined || next <= start ? Infinity : next - start
  const span = Math.max(
    length,
    (nextStart(timings.lineTimes, from) ?? origin) - origin,
  )
  const pace = length > room ? room / span : 1
  const move = (time: number) => toMs(start + (time - origin) * pace)

  // Ends and splits of other words would not fit the new ones.
  if (starts.length > 0) {
    dropWords(into, to)
    into.wordTimings[to] = starts.map(move)
  }
  if (ends.length > 0) into.wordEndTimings[to] = ends.map(move)
  if (sweeps.length > 0) {
    into.wordSweepTimings[to] = Object.fromEntries(
      sweeps.map(([word, points]) => [
        word,
        points.map((point) => ({ ...point, time: move(point.time) })),
      ]),
    )
  }
}

const copyOf = (timings: BlockTimings): BlockTimings => ({
  lineTimes: [...timings.lineTimes],
  wordTimings: structuredClone(timings.wordTimings),
  wordEndTimings: structuredClone(timings.wordEndTimings),
  wordSweepTimings: structuredClone(timings.wordSweepTimings),
})

export interface BlockFillResult {
  timings: BlockTimings
  /** The repeat's lines that were written. */
  filled: number[]
}

/**
 * Give a repeat the times of the first pass, moved to where it is sung.
 *
 * `keeps` names the repeat's lines that stay as they are: they keep their time
 * and words, and get words only where they have none. The lines after such a
 * line are counted from it. A line that would then come after the next one
 * that stays is left open.
 *
 * A line the first pass never mapped is left alone rather than cleared: the
 * repeat may already hold something better, and a half-mapped first pass
 * should not wipe it.
 */
export function fillBlockInstance(
  timings: BlockTimings,
  plan: BlockFillPlan,
  keeps: (row: number) => boolean = () => false,
): BlockFillResult {
  const next = copyOf(timings)
  const filled: number[] = []
  const mapped = plan.pairs.filter(
    ({ from }) => timings.lineTimes[from] !== undefined,
  )
  const stays = (row: number) =>
    timings.lineTimes[row] !== undefined && keeps(row)
  for (const { to } of mapped) if (!stays(to)) next.lineTimes[to] = undefined

  let { delta } = plan
  for (const { from, to } of mapped) {
    const origin = timings.lineTimes[from]!
    if (stays(to)) {
      delta = timings.lineTimes[to]! - origin
      continue
    }
    const at = toMs(origin + delta)
    const after = nextStart(next.lineTimes, to, plan.end)
    // The first one is where the repeat was tapped: that is never given up.
    if (to === plan.pairs[0].to || after === undefined || at < after) {
      next.lineTimes[to] = at
      filled.push(to)
    } else if (timings.lineTimes[to] !== undefined) {
      dropWords(next, to)
    }
  }

  // Every start first: a line's words have to end before the next one.
  let above = -Infinity
  for (const { from, to, words } of mapped) {
    const at = next.lineTimes[to]
    // A line that kept a time before the one above it gets no words: Finish
    // moves it behind that one, and a line with words of its own it would not.
    if (at === undefined || at < above) continue
    above = at
    const has = wordCount(timings, to)
    const given = words ? wordCount(timings, from) : 0
    // The pass of words puts a line's start in as its first word: that word
    // alone is none yet.
    const takesWords = has <= 1 ? given > has : given > 1 && !stays(to)
    if (takesWords) copyWords(next, timings, from, to, plan.end)
    else if (!stays(to)) copyWords(next, timings, to, to, plan.end)
    if (takesWords && stays(to)) filled.push(to)
  }
  return { timings: next, filled: filled.sort((a, b) => a - b) }
}

/**
 * A copied line gives way to the next line that has a time, sung or from the
 * song: it is left open, and may find a place between the two beside it.
 */
export function openCopiesPastNext(
  timings: BlockTimings,
  { pairs }: BlockFillPlan,
  isCopy: (row: number) => boolean,
): { timings: BlockTimings; opened: number[] } {
  const next = copyOf(timings)
  const opened: number[] = []
  for (const { to } of [...pairs].reverse()) {
    const at = next.lineTimes[to]
    const after = nextStart(next.lineTimes, to)
    if (at === undefined || after === undefined || at <= after) continue
    if (!isCopy(to)) continue
    next.lineTimes[to] = undefined
    dropWords(next, to)
    opened.push(to)
  }
  return { timings: next, opened }
}

/** The same timings, a line's own words moved to where the line starts now. */
export function moveOwnWords(
  timings: BlockTimings,
  row: number,
  end?: number,
): BlockTimings {
  const next = copyOf(timings)
  copyWords(next, timings, row, row, end)
  return next
}

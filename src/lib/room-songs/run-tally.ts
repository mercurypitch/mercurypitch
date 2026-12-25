// ============================================================
// Run tally: what a finished run says, in counted notes
// ============================================================
//
// A run is the notes that were asked for and which of them landed. From that
// come the three facts the result shows: how many landed, the bar that caught
// the player, and the longest clean stretch. No points and no percentage: a
// share of points is not a share of notes, and the two were read as one.
//
// The bars are the song's own (midi-bars.ts), counted from 1 as a player
// counts them.

import type { MidiBar } from '@/lib/midi-bars'
import { barIndexAtBeat } from '@/lib/midi-bars'

/** One note the run asked for. */
export interface AskedNote {
  readonly beat: number
  readonly landed: boolean
}

export interface BarTally {
  /** As a player counts, from 1. */
  readonly bar: number
  readonly startBeat: number
  readonly landed: number
  readonly asked: number
}

export interface CleanStretch {
  readonly fromBar: number
  readonly toBar: number
  readonly notes: number
}

export interface RunTally {
  readonly landed: number
  readonly asked: number
  /** The bar that caught the player, or null when none stands out. */
  readonly caughtBy: BarTally | null
  /** The longest run of bars with every note landed, or null. */
  readonly cleanest: CleanStretch | null
}

/** A stretch shorter than this is luck, and says nothing. */
const CLEAN_BARS = 2

/** Each bar that asked for a note, in order. */
export function tallyBars(
  notes: readonly AskedNote[],
  bars: readonly MidiBar[],
): BarTally[] {
  if (bars.length === 0) return []
  const byBar = new Map<number, { landed: number; asked: number }>()
  for (const note of notes) {
    const index = barIndexAtBeat(bars, note.beat)
    const bar = byBar.get(index) ?? { landed: 0, asked: 0 }
    bar.asked += 1
    if (note.landed) bar.landed += 1
    byBar.set(index, bar)
  }
  return [...byBar]
    .sort(([left], [right]) => left - right)
    .map(([index, bar]) => ({
      bar: index + 1,
      startBeat: bars[index].startBeat,
      ...bar,
    }))
}

/**
 * The bar with the most notes gone, and of two alike the one where a larger
 * share went, then the first. By number and not by share alone: one missed
 * note in a bar of one is not what stopped anybody.
 */
function barThatCaught(bars: readonly BarTally[]): BarTally | null {
  let worst: BarTally | null = null
  const missed = (bar: BarTally): number => bar.asked - bar.landed
  for (const bar of bars) {
    if (missed(bar) === 0) continue
    if (
      worst === null ||
      missed(bar) > missed(worst) ||
      (missed(bar) === missed(worst) && bar.asked < worst.asked)
    ) {
      worst = bar
    }
  }
  return worst
}

/** The clean stretch with the most notes. A bar of rest does not end one. */
function cleanestStretch(bars: readonly BarTally[]): CleanStretch | null {
  let best = null as CleanStretch | null
  let open = null as CleanStretch | null
  for (const bar of bars) {
    if (bar.landed < bar.asked) {
      open = null
      continue
    }
    const grown: CleanStretch = {
      fromBar: open === null ? bar.bar : open.fromBar,
      toBar: bar.bar,
      notes: (open === null ? 0 : open.notes) + bar.asked,
    }
    open = grown
    const long = grown.toBar - grown.fromBar + 1 >= CLEAN_BARS
    if (long && (best === null || grown.notes > best.notes)) best = grown
  }
  return best
}

export function tallyRun(
  notes: readonly AskedNote[],
  bars: readonly MidiBar[],
): RunTally {
  const perBar = tallyBars(notes, bars)
  return {
    landed: perBar.reduce((sum, bar) => sum + bar.landed, 0),
    asked: perBar.reduce((sum, bar) => sum + bar.asked, 0),
    caughtBy: barThatCaught(perBar),
    cleanest: cleanestStretch(perBar),
  }
}

// ============================================================
// Reveal loader — the twin's reveal, fetched and printed ahead
// ============================================================
//
// A surface keeps one of these while it is up. It fetches the code while the
// singer reads an instruction, prints the card as soon as it may (never
// during a take: printing holds the main thread for moments at a time), and
// hands both to <TwinRevealDoor> when the twin is due. Only this file and the
// door are in the surface's own bundle; the reveal comes on demand.

import { onCleanup } from 'solid-js'
import type { RangeResult } from '@/lib/mirror/metrics'
import { singerForRange } from '@/lib/mirror/singer-match'
import { loadOptional } from '@/lib/optional-load'
import type { PreparedReveal } from './prepare-reveal'
import type { TwinMatch } from './twin-card'
import type { SingerArt } from './twin-picture'
import type * as RevealModule from './TwinReveal'

/** The reveal's code with one match's card in it. */
export interface ReadyReveal {
  readonly View: typeof RevealModule.TwinReveal
  readonly prepared: PreparedReveal
}

export interface RevealAhead {
  /** The code only: for any moment the network is free. */
  readonly fetch: () => void
  /**
   * Prints the card for the twin this range leads to; another range's takes
   * its place. Nothing for a range without a twin.
   */
  readonly prepare: (range: RangeResult | null) => void
  /**
   * The card for this match, made now if nobody asked before. Whoever takes
   * it lets go of it. Null when it cannot be had.
   */
  readonly take: (match: TwinMatch) => Promise<ReadyReveal | null>
}

/** The range with the twin it leads to, or null: no twin, nothing to reveal. */
export function twinMatch(range: RangeResult | null): TwinMatch | null {
  const twin = singerForRange(range)
  return range === null || twin === null ? null : { range, twin }
}

/** Whether this browser can draw the card at all, be it once. */
export function canDrawReveal(): boolean {
  return typeof CanvasRenderingContext2D === 'function'
}

const sameMatch = (a: TwinMatch, b: TwinMatch): boolean =>
  a.twin === b.twin &&
  a.range.lowMidi === b.range.lowMidi &&
  a.range.highMidi === b.range.highMidi

const letGo = (made: ReadyReveal | null): void => {
  made?.prepared.reveal.dispose()
}

/**
 * The reveal's code, asked for once per page. The built site asks for a
 * stylesheet once as well, whether it came or not, so a second import would
 * bring the code without it: a card somewhere below the screen, and no way on.
 * The surface has its own view, so its page is not loaded again for this.
 */
let asked: Promise<typeof RevealModule> | undefined
const code = async (): Promise<typeof RevealModule> =>
  (asked ??= loadOptional(async () => import('./TwinReveal')))

/**
 * Made in a component; what nobody took goes with it. `artOf` draws a singer:
 * the surface has them, and a component does not reach into a feature.
 */
export function createRevealAhead(
  artOf: (twin: string) => SingerArt,
): RevealAhead {
  let gone = false
  let waiting: {
    readonly match: TwinMatch
    readonly made: Promise<ReadyReveal | null>
  } | null = null

  const make = async (match: TwinMatch): Promise<ReadyReveal | null> => {
    if (!canDrawReveal()) return null
    try {
      const { TwinReveal, prepareReveal } = await code()
      const prepared = gone ? null : prepareReveal(match, artOf(match.twin))
      return prepared === null ? null : { View: TwinReveal, prepared }
    } catch {
      // Offline, or a deploy took the file away: the surface has its own view.
      return null
    }
  }

  const drop = (): void => {
    const last = waiting
    waiting = null
    void last?.made.then(letGo)
  }

  const keepFor = (match: TwinMatch): void => {
    if (waiting !== null && sameMatch(waiting.match, match)) return
    drop()
    waiting = { match, made: make(match) }
  }

  onCleanup(() => {
    gone = true
    drop()
  })

  return {
    fetch: () => {
      if (canDrawReveal()) code().catch(() => undefined)
    },
    prepare: (range) => {
      const match = twinMatch(range)
      if (match !== null) keepFor(match)
    },
    take: async (match) => {
      keepFor(match)
      const made = waiting?.made ?? Promise.resolve(null)
      waiting = null
      return made
    },
  }
}

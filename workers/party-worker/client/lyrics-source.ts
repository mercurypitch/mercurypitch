// ============================================================
// Party video lyrics source — lazy bundle load, retries and stale-reply guard
// ============================================================
//
// Loads /party/build/video-lyrics.js once on demand and runs LRCLIB searches
// and record-by-id lookups through one runner: real answers stay, late replies
// drop, and the TV retries after 5 s and 20 s.

import { loadScript } from './common'
import type { PartyVideoLyricsModule } from './video-lyrics-api'

export const TV_RETRY_DELAYS_MS: readonly number[] = [5000, 20000]
let pendingLoad: Promise<PartyVideoLyricsModule> | null = null

/** Thrown when video-lyrics.js loaded, yet the browser could not execute it. */
export class UnsupportedLyricsBrowserError extends Error {
  constructor() {
    super('video-lyrics unsupported')
  }
}

export const loadedVideoLyricsModule = (): PartyVideoLyricsModule | null =>
  window.PartyVideoLyrics ?? null

/** Loads /party/build/video-lyrics.js once on demand and returns its API. */
export function loadVideoLyricsModule(): Promise<PartyVideoLyricsModule> {
  if (window.PartyVideoLyrics !== undefined)
    return Promise.resolve(window.PartyVideoLyrics)
  if (pendingLoad !== null) return pendingLoad
  pendingLoad = loadScript('/party/build/video-lyrics.js')
    .then(() => {
      if (window.PartyVideoLyrics === undefined)
        throw new UnsupportedLyricsBrowserError()
      return window.PartyVideoLyrics
    })
    .catch((err: unknown) => {
      // A browser that can't run it won't learn to: one load is enough.
      if (!(err instanceof UnsupportedLyricsBrowserError)) pendingLoad = null
      throw err
    })
  return pendingLoad
}

/** `isWanted` turns false once nobody waits for the answer any more. */
type LyricsRequest<T> = (
  mod: PartyVideoLyricsModule,
  isWanted: () => boolean,
) => Promise<T>

export interface LyricsQuestion<T extends { readonly answered: boolean }> {
  ask(
    key: string,
    question: LyricsRequest<T>,
    onAnswer: (result: T) => void,
    onFail?: (error?: unknown) => void,
  ): void
  /** Stops pending retries and drops an in-flight call, keeping any cached answer. */
  stop(): void
  reset(): void
}

/** Single-key async runner: keeps only real answers, drops late replies, and
 * optionally retries on failure after the given delays. */
export function createLyricsQuestion<T extends { readonly answered: boolean }>(
  retryDelays: readonly number[] = [],
  onError?: (message: string) => void,
): LyricsQuestion<T> {
  let key = ''
  let seq = 0
  let inFlight = false
  let done = false
  let failures = 0
  let timer = 0
  const clearTimer = (): void => {
    if (timer === 0) return
    window.clearTimeout(timer)
    timer = 0
  }
  const stop = (): void => {
    clearTimer()
    if (done) return
    seq += 1
    inFlight = false
    failures = 0
  }
  const reset = (): void => {
    clearTimer()
    seq += 1
    key = ''
    inFlight = done = false
    failures = 0
  }

  function ask(
    nextKey: string,
    question: LyricsRequest<T>,
    onAnswer: (result: T) => void,
    onFail?: (error?: unknown) => void,
  ): void {
    if (key !== nextKey) {
      reset()
      key = nextKey
    }
    if (done || inFlight || timer !== 0 || failures > retryDelays.length) return
    inFlight = true
    const mySeq = (seq += 1)
    const retry = (err?: unknown): void => {
      if (err instanceof UnsupportedLyricsBrowserError)
        failures = retryDelays.length
      const delay = retryDelays[failures++]
      if (delay === undefined) return onFail?.(err)
      timer = window.setTimeout(() => {
        timer = 0
        ask(nextKey, question, onAnswer, onFail)
      }, delay)
    }
    void loadVideoLyricsModule()
      .then((mod) => question(mod, () => mySeq === seq))
      .then(
        (res) => {
          if (mySeq !== seq) return
          inFlight = false
          if (!res.answered) return retry()
          done = true
          failures = 0
          clearTimer()
          onAnswer(res)
        },
        (err: unknown) => {
          if (mySeq !== seq) return
          inFlight = false
          onError?.(err instanceof Error ? err.message : String(err))
          retry(err)
        },
      )
  }
  return { ask, stop, reset }
}

// ============================================================
// createFirstVerse: a score after one verse, not after the whole song
// ============================================================
//
// The score card used to wait for the end of the song, four minutes in, and a
// first visitor is gone long before that. So an example song sung with the
// microphone on stops once its first verse is over, says how it went, and
// offers the verse again or the rest of the song. This decides when, without
// the card that shows it (FirstVerse.tsx):
//
// - It stops as the song plays past the end of the verse, between two lines
//   and with the voice already gone. A seek over that place is the singer's
//   own, and is left alone.
// - Only somebody who sings is stopped. With the microphone off, or too little
//   heard to score, the song plays on. So it does when the microphone hears
//   the song from the speakers louder than the singer: that is said instead,
//   once, for its score would be the artist's (verse-score.ts).
// - "Keep going" is remembered for the visit: nobody is stopped again after it.
// - A held song does not keep the microphone: a page left for a while lets it
//   go, and another app or tab may take it. Both ways on are sung with it, so
//   both open it again. A verse is not sung without it; the song goes on.

import type { Accessor } from 'solid-js'
import { createEffect, createSignal, on, onCleanup } from 'solid-js'
import { demoSessionId } from '@/lib/example-session'
import type { MicErrorKind } from '@/lib/mic-errors'
import type { StageRun } from '@/lib/stage-run'
import type { VerseScore } from '@/lib/verse-score'
import { startBefore } from './mic-ask'

export interface Verse {
  /** When its first line comes: a song timed anew has another first verse. */
  firstLine: number
  /** Where the song stops: the voice is out, and the next line is to come. */
  end: number
  /** Where it goes on from, when stopping there leaves no time to come in. */
  resume: number
}

/**
 * Taken from the vocal stems, 23 Dec 2026: the last note has died away in each
 * (44.9, 33.7 and 62.0 s) and the next line starts at 47.8, 34.8 and 67.8 s.
 */
const VERSES: Readonly<Record<string, Verse>> = {
  [demoSessionId('karaoke-night')]: {
    firstLine: 15.84,
    end: 45.6,
    resume: 45.6,
  },
  [demoSessionId('josephine')]: { firstLine: 11.72, end: 34.2, resume: 32.8 },
  [demoSessionId('nothing-in-the-dark')]: {
    firstLine: 41.56,
    end: 62.6,
    resume: 62.6,
  },
}

/** The first verse of an example song, or null for any other. */
export function firstVerseOf(sessionId: string): Verse | null {
  return VERSES[sessionId] ?? null
}

/** The furthest one step of the clock goes while a song plays by itself. */
const STEP_SEC = 1
/** How far off the first line may be before the verse is not this one. */
const SAME_SONG_SEC = 1

// In memory, so the next visit has its verse again.
const [keepsGoing, setKeepsGoing] = createSignal(false)
/** The singer has said to keep going, on this visit. */
export { keepsGoing }
export const forgetKeepGoing = (): void => {
  setKeepsGoing(false)
}

export type SungVerse = Extract<VerseScore, { heard: 'singer' }>

export interface FirstVerseDeps {
  run: StageRun
  verse: Verse
  /** The best of this verse so far, on this visit or one before. */
  best?: () => number | null
  /** The song is to play past the verse: others wait for it to end. */
  playsOn?: () => boolean
  /** The song has stopped, with this to show. */
  onScored?: (verse: SungVerse) => void
  /** The microphone heard the song and not the singer; it plays on. */
  onSongHeard?: () => void
  /** Why the last try at the microphone failed. */
  why: () => MicErrorKind
  /** The song goes on without its microphone, which did not open again. */
  onWithoutMic?: (why: MicErrorKind) => void
}

export interface FirstVerse {
  /** How the verse went, while there is a card to show it. */
  score: Accessor<SungVerse | null>
  /** The best before this one, for a verse sung before. */
  before: Accessor<number | null>
  /** The microphone is being opened again, for the answer just given. */
  opening: Accessor<boolean>
  /** Why the verse was not started again: its microphone did not open. */
  trouble: Accessor<MicErrorKind | null>
  /** The verse from the top. Call it from the tap. */
  again: () => Promise<void>
  /** The rest of the song. Call it from the tap. */
  keepGoing: () => Promise<void>
}

/** Runs inside a component: its watch on the song ends with it. */
export function createFirstVerse(deps: FirstVerseDeps): FirstVerse {
  const { run, verse } = deps
  const [score, setScore] = createSignal<SungVerse | null>(null)
  const [before, setBefore] = createSignal<number | null>(null)
  const [opening, setOpening] = createSignal(false)
  const [trouble, setTrouble] = createSignal<MicErrorKind | null>(null)
  let saidSongHeard = false
  let gone = false
  onCleanup(() => {
    gone = true
  })

  /** Its times were taken from this recording, with these lyrics. */
  const sameSong = (): boolean => {
    const line = run.firstLine()
    return (
      line !== null && Math.abs(line.time - verse.firstLine) <= SAME_SONG_SEC
    )
  }

  createEffect(
    on(run.elapsed, (now, was) => {
      if (was === undefined || was >= verse.end || now < verse.end) return
      if (now - was > STEP_SEC || !run.playing() || !run.micOn()) return
      if (keepsGoing() || deps.playsOn?.() === true || !sameSong()) return
      const verdict = run.score(verse.firstLine, verse.end)
      if (verdict.heard === 'song' && !saidSongHeard) {
        saidSongHeard = true
        deps.onSongHeard?.()
      }
      if (verdict.heard !== 'singer') return
      run.hold()
      setBefore(deps.best?.() ?? null)
      setTrouble(null)
      setScore(verdict)
      deps.onScored?.(verdict)
    }),
  )

  /** True once it is on again. The browser may ask, and take its time. */
  const micBack = async (): Promise<boolean> => {
    setTrouble(null)
    setOpening(true)
    const on = await run.openMic()
    setOpening(false)
    return on
  }

  return {
    score,
    before,
    opening,
    trouble,

    again: async () => {
      if (score() === null || opening()) return
      const on = run.micOn() || (await micBack())
      if (gone) return
      if (!on) {
        setTrouble(deps.why())
        return
      }
      run.startOver()
      setScore(null)
      run.playFrom(startBefore(run.firstLine()))
    },

    keepGoing: async () => {
      if (score() === null || opening()) return
      const on = run.micOn() || (await micBack())
      if (gone) return
      if (!on) deps.onWithoutMic?.(deps.why())
      setKeepsGoing(true)
      setScore(null)
      run.playFrom(verse.resume)
    },
  }
}

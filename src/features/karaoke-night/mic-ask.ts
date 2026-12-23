// ============================================================
// createMicAsk: from "Turn on my mic" to the first line
// ============================================================
//
// Karaoke Night never asked for the microphone: the song played, and a singer
// had to find the mic button. Merc asks now, between the tap on a song and its
// start, and this is what happens after a yes, without the card that shows it
// (MicAsk.tsx):
//
//   ask       the question, while the song loads behind it
//   opening   the browser asks its own question, if it has to
//   hearing   the mic is on and the singer makes a sound, or does not
//   counting  3, 2, 1
//   blocked   no microphone: why, and another try
//
// - The microphone opens inside the tap (StageOpening.openMic), and so does
//   the song's clock: iOS lets a page make sound only from there.
// - "I can hear you" is said once a sound has come in, never on trust. A
//   singer who says nothing is counted in all the same, after a short wait.
// - The song starts a few bars before its first line (LEAD_IN_SEC) rather than
//   at the top: a long intro is where a first visitor leaves.

import type { Accessor } from 'solid-js'
import { createEffect, createMemo, createSignal, on, onCleanup, untrack, } from 'solid-js'
import type { MicErrorKind } from '@/lib/mic-errors'
import type { FirstSungLine, StageOpening } from '@/lib/stage-opening'

export type MicAskPhase = 'ask' | 'opening' | 'hearing' | 'counting' | 'blocked'

/** How long before the first line the song starts, in seconds. */
export const LEAD_IN_SEC = 5
export const COUNT_FROM = 3
export const COUNT_STEP_MS = 1000

/**
 * What counts as a sound from the singer, on the mixer's 0 to 1 level (four
 * times the RMS): about -38 dBFS, which a spoken word at arm's length clears
 * and a room at rest does not. A noisy room clears it too, and the line it
 * brings is still true.
 */
export const HEARD_LEVEL = 0.05
/** How long it has to last: a shorter one is a knock, not a voice. */
export const HEARD_HOLD_MS = 80
/** How long "I can hear you" stands before the count starts. */
export const HEARD_SHOW_MS = 700
/** How long a singer who says nothing is waited for. */
export const HEAR_WAIT_MS = 2500

/** Where the song starts for a singer: just before its first line. */
export function startBefore(line: FirstSungLine | null): number {
  return line === null ? 0 : Math.max(0, line.time - LEAD_IN_SEC)
}

/** What this visitor answered last, for the life of the page. */
export type MicAnswer = 'sing' | 'listen' | null

// Kept in memory, so every visit asks once. A singer's next example opens the
// microphone by itself; a listener is not asked again; and a microphone that
// went off since is asked for again, never turned back on (KaraokeStageHost).
let lastAnswer: MicAnswer = null
export const micAnswer = (): MicAnswer => lastAnswer
export const setMicAnswer = (answer: MicAnswer): void => {
  lastAnswer = answer
}

export interface MicAskDeps {
  stage: StageOpening
  /** Sang already on this visit: the mic opens again with no question. */
  straightIn: boolean
  /** Why the last try at the microphone failed. */
  why: () => MicErrorKind
  /** The count is done: start the song, from here. */
  onSing: (fromSec: number) => void
  /** The microphone did not open. */
  onBlocked?: (why: MicErrorKind) => void
}

export interface MicAsk {
  phase: Accessor<MicAskPhase>
  /** A sound has come in since the microphone went on. */
  heard: Accessor<boolean>
  /** The number to show while counting. */
  count: Accessor<number>
  /** What went wrong, while blocked. */
  trouble: Accessor<MicErrorKind | null>
  /** The yes. Call it from the tap itself. */
  turnOn: () => Promise<void>
}

/** Runs inside a component: its timers and its listening end with it. */
export function createMicAsk(deps: MicAskDeps): MicAsk {
  const [phase, setPhase] = createSignal<MicAskPhase>('ask')
  const [heard, setHeard] = createSignal(false)
  const [count, setCount] = createSignal(COUNT_FROM)
  const [trouble, setTrouble] = createSignal<MicErrorKind | null>(null)
  // The singer has been waited for: heard, or given their time.
  const [listened, setListened] = createSignal(false)

  let gone = false
  onCleanup(() => {
    gone = true
  })

  const block = (why: MicErrorKind): void => {
    setTrouble(why)
    setPhase('blocked')
    deps.onBlocked?.(why)
  }

  const turnOn = async (): Promise<void> => {
    if (untrack(phase) === 'opening') return
    setTrouble(null)
    setPhase('opening')
    const on = await deps.stage.openMic()
    if (gone) return
    if (!on) {
      block(deps.why())
      return
    }
    setHeard(false)
    setListened(deps.straightIn)
    setPhase('hearing')
  }

  // A sound from the singer, any time the microphone is on. Held for a time,
  // not counted in readings: the level stops at 1, so a singer close to the
  // microphone gives one reading that never changes.
  const loud = createMemo(() => deps.stage.micLevel() >= HEARD_LEVEL)
  createEffect(() => {
    if (heard() || (phase() !== 'hearing' && phase() !== 'counting')) return
    if (!loud()) return
    const hold = setTimeout(() => setHeard(true), HEARD_HOLD_MS)
    onCleanup(() => clearTimeout(hold))
  })

  // Heard, the line stands for a moment; not heard, the wait has an end.
  createEffect(() => {
    if (phase() !== 'hearing' || listened()) return
    const wait = setTimeout(
      () => setListened(true),
      heard() ? HEARD_SHOW_MS : HEAR_WAIT_MS,
    )
    onCleanup(() => clearTimeout(wait))
  })

  createEffect(() => {
    if (phase() === 'hearing' && listened() && deps.stage.ready()) {
      setPhase('counting')
    }
  })

  createEffect(
    on(phase, (now) => {
      if (now !== 'counting') return
      setCount(COUNT_FROM)
      const tick = setInterval(() => {
        const left = untrack(count) - 1
        if (left > 0) {
          setCount(left)
          return
        }
        clearInterval(tick)
        deps.onSing(startBefore(untrack(deps.stage.firstLine)))
      }, COUNT_STEP_MS)
      onCleanup(() => clearInterval(tick))
    }),
  )

  // The microphone can go while the singer waits: unplugged, taken back by the
  // system, or moved to another tab.
  createEffect(() => {
    if (phase() !== 'hearing' && phase() !== 'counting') return
    if (!deps.stage.micOn()) block('unknown')
  })

  if (deps.straightIn) void turnOn()

  return { phase, heard, count, trouble, turnOn }
}

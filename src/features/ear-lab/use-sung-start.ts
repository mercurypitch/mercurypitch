// ============================================================
// use-sung-start: a run that listens waits for the microphone
//
// Home and Gravity, Echo, Span and Echo on a song are answered by
// tapping or by voice, as the singer chose. A tapped run starts at
// once. A sung one starts when the microphone is open, and where it is
// refused nothing starts: the drill stays at rest and says so
// (MicRefused). Echo and Span used to start a tapped run then, and in
// Merc's room, where a station's row starts the run as the room opens,
// not a word was said. The choice between singing and tapping changes
// only when the singer makes it.
//
// A run already being waited for is the only one: a second Begin during
// the permission prompt used to start a second run over the first. And a
// singer who left meanwhile gets nothing: no sound over the bench, and
// no open microphone.
// ============================================================

import { createSignal, onCleanup } from 'solid-js'
import type { SingCaptureHandle } from './use-sing-capture'

export interface SungStartHandle {
  /** The microphone is being opened, perhaps with the permission prompt
   *  over the drill. */
  waiting: () => boolean
  /** The last start found no microphone, so nothing started. */
  refused: () => boolean
  /** Start `run`, told whether it is sung: at once for a tapped run,
   *  which hands the microphone back, and once it is open for a sung one.
   *  `sings` is read again after the wait: the singer may have turned to
   *  tapping with the prompt open, and a run listens or it does not. */
  start: (sings: () => boolean, run: (sung: boolean) => void) => Promise<void>
}

export function useSungStart(
  capture: Pick<SingCaptureHandle, 'acquire' | 'release' | 'held'>,
): SungStartHandle {
  const [waiting, setWaiting] = createSignal(false)
  const [refused, setRefused] = createSignal(false)
  let starting = false
  let left = false
  onCleanup(() => {
    left = true
  })

  async function opens(): Promise<boolean> {
    setWaiting(true)
    try {
      await capture.acquire()
      return true
    } catch {
      return false
    } finally {
      setWaiting(false)
    }
  }

  async function begin(
    sings: () => boolean,
    run: (sung: boolean) => void,
  ): Promise<void> {
    setRefused(false)
    // No wait for a tapped run, or where the last run left the microphone
    // open: the sound starts inside the tap, as an iPhone wants it to.
    const open = !sings() || capture.held() || (await opens())
    const sung = open && !left && sings()
    if (!sung) capture.release()
    if (!open) setRefused(true)
    else if (!left) run(sung)
  }

  return {
    waiting,
    refused,
    start: async (sings, run) => {
      if (starting) return
      starting = true
      try {
        await begin(sings, run)
      } finally {
        starting = false
      }
    },
  }
}

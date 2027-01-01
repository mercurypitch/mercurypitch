// ============================================================
// use-sung-start: a run that listens waits for the microphone
//
// Home and Gravity, Echo, Span and Echo on a song are answered by
// tapping or by voice, as the singer chose. A tapped run starts at
// once. A sung one starts when the microphone is open, and where it does
// not open nothing starts: the drill stays at rest and says so, and why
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
import type { CaptureFailure } from '@/components/room-kit/useExerciseCapture'
import { isMicDenied } from '@/lib/mic-errors'
import type { SingCaptureHandle } from './use-sing-capture'

export interface SungStartHandle {
  /** The microphone is being opened, perhaps with the permission prompt
   *  over the drill. */
  waiting: () => boolean
  /** Why the last start found no microphone, so nothing started: refused, or
   *  not opened for another reason, as during a call. Null where it began. */
  failure: () => CaptureFailure | null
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
  const [failure, setFailure] = createSignal<CaptureFailure | null>(null)
  let starting = false
  let left = false
  onCleanup(() => {
    left = true
  })

  /** Open the microphone; null once it is, or why it is not. */
  async function open(): Promise<CaptureFailure | null> {
    setWaiting(true)
    try {
      await capture.acquire()
      return null
    } catch (error) {
      return isMicDenied(error) ? 'denied' : 'unavailable'
    } finally {
      setWaiting(false)
    }
  }

  async function begin(
    sings: () => boolean,
    run: (sung: boolean) => void,
  ): Promise<void> {
    setFailure(null)
    // No wait for a tapped run, or where the last run left the microphone
    // open: the sound starts inside the tap, as an iPhone wants it to.
    const why = !sings() || capture.held() ? null : await open()
    // Or gone with the whole app, and not back with the phone's answer.
    const gone = left || document.visibilityState === 'hidden'
    const sung = why === null && !gone && sings()
    if (!sung) capture.release()
    if (why !== null) setFailure(why)
    else if (!gone) run(sung)
  }

  return {
    waiting,
    failure,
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

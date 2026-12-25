// ============================================================
// Room listening: when a room listens, and what it may play meanwhile
// ============================================================
//
// Whether a room listens is the player's choice, kept from day to day. The
// microphone itself is opened when a song starts, before its count, and let
// go when the stage is left. Refused, it is not asked for again on that
// stage: the song plays on and nothing is marked.
//
// THROUGH THE SPEAKER, ONLY THE DRUMS. A room that listens would otherwise
// hear its own parts and could not tell them from the player's
// (mic-marks.ts). In headphones, on a cable or by Bluetooth, everything
// plays. Where nobody says where the sound goes, as on the web, it is taken
// for the speaker.

import type { Accessor, Setter } from 'solid-js'
import { createEffect, createMemo, createSignal, on, untrack } from 'solid-js'
import { audioRoute } from '@/stores/audio-route-store'
import { micLatencyMsForDevice } from '@/stores/mic-latency-store'
import type { RoomRun } from '../run/room-run'
import type { RoomEar } from './room-ear'
import { createRoomEar } from './room-ear'

export interface RoomListening {
  readonly ear: RoomEar
  /** The player wants the room to listen. */
  wanted: Accessor<boolean>
  /** It does. */
  listening: Accessor<boolean>
  /** Nothing with a pitch may sound: the microphone would hear it. */
  drumsOnly: Accessor<boolean>
  /** Opens the microphone for a song about to start; null where it is. */
  beforePlay(run: RoomRun): Promise<unknown> | null
  /** What its button shows. Lost in the middle of a song, it is off. */
  isOn(run: RoomRun): boolean
  toggle(run: RoomRun): void
  /** Whether it listened as the last run played, for the result to say. */
  during(run: RoomRun): Accessor<boolean>
}

export interface RoomListeningOptions {
  readonly id: string
  readonly wanted: readonly [Accessor<boolean>, Setter<boolean>]
  /** The stage is up. */
  readonly onStage: () => boolean
  /** The song that is on can be followed by ear. */
  readonly follows: () => boolean
}

const isSounding = (run: RoomRun): boolean =>
  run.phase() === 'playing' || run.phase() === 'counting'

const IN_EARS: ReadonlySet<string> = new Set(['headphones', 'bluetooth'])

/** The delay measured on an input, in seconds; 0 where nobody measured it. */
export const delayOf = (deviceId: string | null): number =>
  micLatencyMsForDevice(deviceId) / 1000

export function createRoomListening(
  options: RoomListeningOptions,
): RoomListening {
  const [wanted, setWanted] = options.wanted
  const ear = createRoomEar(options.id)
  const listening = createMemo(() => ear.state() === 'listening')
  const drumsOnly = createMemo(
    () => listening() && !IN_EARS.has(audioRoute() ?? 'speaker'),
  )
  let opening: Promise<unknown> | null = null
  /** It was shut again while it was opening. */
  let overtaken = false
  let last: RoomRun | null = null

  const calledFor = (): boolean =>
    untrack(() => wanted() && options.follows() && options.onStage())

  const shut = (): void => {
    overtaken = true
    ear.hush()
  }

  const open = async (run: RoomRun): Promise<void> => {
    do {
      overtaken = false
      // Inside the tap that asked for it, so the sound may start afterwards.
      if (!(await run.wake())) return
      const context = run.context()
      // The stage may have been left by now, and nobody listens at the door.
      if (context !== null && calledFor()) await ear.listen(context)
      // Off and on again meanwhile: what was opening is not what was asked.
    } while (overtaken && calledFor())
  }

  const isOn = (run: RoomRun): boolean =>
    wanted() && !(ear.state() === 'off' && isSounding(run) && options.follows())

  const beforePlay = (run: RoomRun): Promise<unknown> | null => {
    last = run
    if (opening !== null) return opening
    return untrack(() => {
      if (!calledFor() || ear.state() === 'shut') return null
      const context = ear.open()?.context ?? null
      if (
        context !== null &&
        context === run.context() &&
        context.state !== 'closed'
      )
        return null
      // The output changed and the app plays on a new clock.
      if (context !== null) ear.hush()
      opening = open(run).finally(() => {
        opening = null
      })
      return opening
    })
  }

  createEffect(
    on(options.onStage, (up) => {
      if (up) return
      shut()
      ear.forgive()
    }),
  )
  createEffect(
    on(options.follows, (follows) => {
      if (!follows) shut()
      else if (last !== null && isSounding(last)) void beforePlay(last)
    }),
  )

  return {
    ear,
    wanted,
    listening,
    drumsOnly,
    beforePlay,
    isOn,
    toggle(run) {
      const next = !untrack(() => isOn(run))
      setWanted(next)
      if (next) void beforePlay(run)
      else shut()
    },
    during(run) {
      const [listened, setListened] = createSignal(false)
      createEffect(() => {
        if (run.phase() === 'playing') setListened(listening())
      })
      return listened
    },
  }
}

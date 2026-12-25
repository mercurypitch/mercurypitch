// ============================================================
// Room host: what a room asks of the phone, and what the shell asks of it
// ============================================================
//
// The app's shell draws the header and steps its rail aside; the room tells it
// what is on (registerRunControls). From the phone a room takes the audio, on
// loan for as long as it is open, and the lit screen, for as long as a song
// plays. Off the screen it pauses, and play is one tap on the way back.
//
// Back closes the topmost thing: a sheet, a card, then the stage or the
// result, which gives the door. From the door Back leaves the room.

import { createEffect, onCleanup, onMount, untrack } from 'solid-js'
import type { AudioContextLease } from '@/lib/audio-context-lease'
import { nativeDeviceApi, registerRunControls, } from '@/stores/native-shell-store'
import type { ActiveTab } from '@/stores/ui-store'
import type { InstrumentRoom } from './instrument-room'

/** Lent by the app while the room is open; null on the web. */
export function useRoomAudio(
  owner: string,
  prepareToSuspend: () => number,
): AudioContextLease | null {
  const device = untrack(nativeDeviceApi)
  const lease = device?.acquireAudio(owner, { prepareToSuspend }) ?? null
  onCleanup(() => lease?.release())
  return lease
}

/** Holds the phone sideways while `wanted`, and lets go when it is not. */
export function useSideways(wanted: () => boolean): void {
  const device = untrack(nativeDeviceApi)
  let held = false
  const hold = (on: boolean): void => {
    if (on === held) return
    held = on
    device?.holdSideways?.(on)
  }
  createEffect(() => hold(wanted()))
  onCleanup(() => hold(false))
}

export interface RoomShellOptions {
  readonly tab: ActiveTab
  readonly room: InstrumentRoom
  /** The room's name at its door; on the stage, the song and the part. */
  readonly title: () => string
  readonly optionsLabel: () => string
  readonly openOptions: () => void
  /** The chip in the header: the picture at the door, the songs on stage. */
  readonly openChip: () => void
  /** Its name to a screen reader while it opens the songs; else undefined. */
  readonly chipLabel: () => string | undefined
  readonly chipIcon: 'piano' | 'guitar'
  /** Closes a sheet or a card of the room's, and says whether one was open. */
  readonly closeSheet: () => boolean
}

export function useRoomShell(options: RoomShellOptions): void {
  const { room } = options
  const device = untrack(nativeDeviceApi)
  const isPlaying = (): boolean => {
    const phase = room.run.phase()
    return phase === 'playing' || phase === 'counting'
  }
  onMount(() => {
    onCleanup(
      registerRunControls({
        tab: options.tab,
        get roomLabel() {
          return options.title()
        },
        ownsTransport: true,
        get optionsLabel() {
          return options.optionsLabel()
        },
        isPlaying,
        isPaused: () => room.view() !== 'door' && !isPlaying(),
        pause: room.pause,
        resume: room.play,
        stop: room.stop,
        park: room.toDoor,
        openOptions: options.openOptions,
        openRoomPicker: options.openChip,
        get chipLabel() {
          return options.chipLabel()
        },
        chipIcon: options.chipIcon,
        closeRoomOverlay: () => {
          if (options.closeSheet()) return true
          if (room.view() === 'door') return false
          room.toDoor()
          return true
        },
      }),
    )
  })

  const onVisibility = (): void => {
    if (document.visibilityState === 'hidden' && isPlaying()) room.pause()
  }
  document.addEventListener('visibilitychange', onVisibility)
  onCleanup(() => {
    document.removeEventListener('visibilitychange', onVisibility)
  })

  let awake = false
  const keepAwake = (on: boolean): void => {
    if (on === awake) return
    awake = on
    device?.keepAwake(on)
  }
  createEffect(() => keepAwake(isPlaying()))
  onCleanup(() => keepAwake(false))
}

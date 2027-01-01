// ============================================================
// The Karaoke room's way to a party on a TV (PARTY_HOST)
// ============================================================
//
// The shell gives the way; the room shows it beside its song and among its
// options. As the party's screen opens, from here or from the strip of a
// running one, the room's song stops and its microphone goes: the phone is
// the party's now.

import { createEffect, createSignal, on } from 'solid-js'
import type { HostedMixerControls } from '@/components/stem-mixer-hosting'
import { asPlaybackCause } from '@/lib/playback-cause'
import type { PartyWay } from '@/stores/native-shell-store'
import { nativeShellApi } from '@/stores/native-shell-store'

export interface KaraokeParty {
  /** The way in, or undefined where the shell has none. */
  way: () => PartyWay | undefined
  /** Whether a party was opened over this cue, so it doesn't start itself. */
  held: (cue: { readonly key: number }) => boolean
}

export function useKaraokeParty(
  mixer: () => HostedMixerControls | null,
  newestCue: () => number,
): KaraokeParty {
  const [heldCue, setHeldCue] = createSignal(0)
  const way = (): PartyWay | undefined => nativeShellApi()?.party

  createEffect(
    on(
      () => way()?.isOpen() === true,
      (isOpen) => {
        if (!isOpen) return
        const controls = mixer()
        // A song that is still loading stays still as well.
        setHeldCue(newestCue())
        asPlaybackCause('party', () => controls?.pause())
        controls?.releaseMic()
      },
    ),
  )

  return { held: (cue) => cue.key <= heldCue(), way }
}

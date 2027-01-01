// What keeps the Karaoke room's controls on screen while a song plays, for the
// shell's hider (apps/mercurypitch/src/shell/controls-hider.ts).

import type { HostedMixerControls } from '@/components/stem-mixer-hosting'
import type { NativeRunControls } from '@/stores/native-shell-store'

type Holds = Required<
  Pick<NativeRunControls, 'isRoomOverlayOpen' | 'isLoading' | 'hasError'>
>

/** The room's sheets by their open signals, and the mixer's own state. */
export const holdsOf = (
  mixer: () => HostedMixerControls | null,
  sheets: readonly (() => boolean)[],
): Holds => ({
  isRoomOverlayOpen: () =>
    sheets.some((open) => open()) || mixer()?.overlayOpen?.() === true,
  isLoading: () => mixer()?.loading() === true,
  hasError: () => {
    const controls = mixer()
    return (
      controls !== null &&
      (controls.loadError() !== '' ||
        controls.interrupted() ||
        controls.stalled())
    )
  },
})

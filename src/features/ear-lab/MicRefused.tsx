// ============================================================
// MicRefused: what the console at rest says when the singer chose to
// sing, began, and no microphone opened. Nothing started. The line says
// so for where the singer is, over the ways on: the phone's settings,
// where the app can open them, and tapping instead. Every drill that
// takes a sung answer draws it: Home and Gravity, Echo and Span, and
// Echo on a song.
// ============================================================

import type { JSX } from 'solid-js'
import { onMount, Show } from 'solid-js'
import { ROOM_KIT } from '@/components/room-kit/room-kit.messages'
import { EAR_LAB_WITH_MERC, IS_NATIVE_BUILD } from '@/lib/native-build'
import { nativeShellApi } from '@/stores/native-shell-store'
import { EAR_STAGE } from './ear-stage.messages'
import { ConsoleLink, ConsoleWarning } from './EarStage'
import { EAR_MIC_REFUSED } from './mic-refused.messages'

/** Said for where the singer is: the phone's Settings in the app, the
 *  browser on the website, whose Ear Lab is the same room. Read where it is
 *  drawn: the app's line is a module that leaves a build without the room,
 *  and the website, with this branch. */
const refusedLine = (): string =>
  IS_NATIVE_BUILD && EAR_LAB_WITH_MERC
    ? EAR_MIC_REFUSED.refused
    : 'The microphone is not available, so nothing started. Allow microphone access in the browser and start again, or answer by tapping.'

export function MicRefused(props: { onUseTap: () => void }): JSX.Element {
  // It comes in under the start button, and on a phone on its side the last
  // way on stood past the edge, with nothing to say that the console scrolls.
  let last: HTMLButtonElement | undefined
  onMount(() => {
    // Optional call: jsdom has no scrollIntoView.
    last?.scrollIntoView?.({ block: 'nearest' })
  })

  return (
    <>
      <ConsoleWarning>{refusedLine()}</ConsoleWarning>
      {EAR_LAB_WITH_MERC ? (
        <Show when={nativeShellApi()?.openAppSettings}>
          {(openSettings) => (
            <ConsoleLink onClick={() => void openSettings()()}>
              {ROOM_KIT.openSettings}
            </ConsoleLink>
          )}
        </Show>
      ) : null}
      <ConsoleLink
        ref={(link) => {
          last = link
        }}
        onClick={() => props.onUseTap()}
      >
        {EAR_STAGE.useTap}
      </ConsoleLink>
    </>
  )
}

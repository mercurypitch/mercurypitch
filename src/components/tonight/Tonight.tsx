// ============================================================
// Tonight: what a page with a karaoke stage keeps over it
// ============================================================
//
// The plus's sheet, and the question before a list ends with songs still
// waiting. Both outlive the song on stage, so the page draws them once, beside
// its playlist runner.

import type { JSX } from 'solid-js'
import { createEffect, createMemo, onCleanup, Show } from 'solid-js'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { getPlaylistsReactive, playlistSongCount, waitingOnlyHere, waitingSongs, } from '@/stores/karaoke-playlist-store'
import { TONIGHT_COPY } from './tonight.messages'
import { answerLeaving, closeTonight, dropLeaving, leaving, tonightOpen, tonightPress, tonightStage, } from './tonight-stage'
import { TonightSheet } from './TonightSheet'

interface TonightProps {
  /** A song is on the page's stage. */
  stageUp: () => boolean
}

export function Tonight(props: TonightProps): JSX.Element {
  const playlists = createMemo(() =>
    getPlaylistsReactive().filter((list) => playlistSongCount(list) > 0),
  )

  createEffect(() => {
    if (!props.stageUp()) closeTonight()
  })
  createEffect(() => {
    if (waitingOnlyHere() === 0) dropLeaving()
  })
  // The browser's Back is no song that ends: it puts the sheet away.
  window.addEventListener('popstate', closeTonight)
  onCleanup(() => {
    window.removeEventListener('popstate', closeTonight)
    closeTonight()
    dropLeaving()
  })

  return (
    <>
      <Show when={tonightStage()}>
        {(stage) => (
          <TonightSheet
            isOpen={tonightOpen()}
            openedBy={tonightPress}
            close={closeTonight}
            playlists={playlists()}
            stage={stage()}
          />
        )}
      </Show>
      <ConfirmDialog
        open={leaving() !== null}
        variant="stay"
        title={TONIGHT_COPY.leaveTitle}
        message={TONIGHT_COPY.stillWaiting(waitingSongs())}
        confirmLabel={TONIGHT_COPY.endList}
        cancelLabel={TONIGHT_COPY.stay}
        onConfirm={() => answerLeaving(true)}
        onCancel={() => answerLeaving(false)}
      />
    </>
  )
}

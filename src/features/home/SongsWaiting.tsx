// ============================================================
// Songs waiting — the free songs an account has not used, at the top of Home
// ============================================================
//
// For an account that holds the gift and has no song of its own. It goes for
// good with the first song, or with one tap on No thanks, here or on Karaoke
// Night (songs-waiting-store.ts).

import type { Component } from 'solid-js'
import { createEffect, Show } from 'solid-js'
import { BusyLink } from '@/components/shared/BusyLink'
import { DESTINATION_GALLERY } from '@/features/home/destination-gallery.messages'
import { waitingTitle } from '@/lib/free-songs'
import { FREE_SONGS } from '@/lib/free-songs.messages'
import { KARAOKE_NIGHT_PATH } from '@/lib/karaoke-night-link'
import { refreshCredits } from '@/lib/standalone-account'
import { createFirstSong } from '@/stores/first-song-store'
import { createSongsWaiting, declineFirstSong, } from '@/stores/songs-waiting-store'
import styles from './PracticeMailAsk.module.css'

export const SongsWaiting: Component = () => {
  const first = createFirstSong()
  const waiting = createSongsWaiting(first)
  // Only an account without a song is asked what it holds.
  createEffect(() => {
    if (first.isFirst()) void refreshCredits()
  })

  return (
    <Show when={waiting() > 0}>
      <section
        class={styles.card}
        aria-label={waitingTitle(waiting())}
        data-testid="songs-waiting"
      >
        <p class={styles.question}>{waitingTitle(waiting())}</p>
        <div class={styles.actions}>
          <BusyLink
            class={styles.yes}
            href={KARAOKE_NIGHT_PATH}
            busyLabel={DESTINATION_GALLERY.opening({ room: 'Karaoke Night' })}
          >
            {FREE_SONGS.addSong}
          </BusyLink>
          <button type="button" class={styles.no} onClick={declineFirstSong}>
            {FREE_SONGS.noThanks}
          </button>
        </div>
      </section>
    </Show>
  )
}

// ============================================================
// Songs waiting — the way from Home to a first song of one's own
// ============================================================
//
// For an account that holds the gift and has no song of its own. It goes for
// good with the first song, or with one tap on No thanks, here or on Karaoke
// Night (songs-waiting-store.ts). Somebody who is new here is asked for a song
// of their own without a gift as well (new-here.ts).

import type { Component } from 'solid-js'
import { createEffect, createMemo, Show } from 'solid-js'
import { BusyLink } from '@/components/shared/BusyLink'
import { accountHeld } from '@/db/services/auth-service'
import { DESTINATION_GALLERY } from '@/features/home/destination-gallery.messages'
import { newHere, setNewHere } from '@/features/home/new-here'
import { waitingTitle } from '@/lib/free-songs'
import { FREE_SONGS } from '@/lib/free-songs.messages'
import { KARAOKE_NIGHT_PATH } from '@/lib/karaoke-night-link'
import { refreshCredits } from '@/lib/standalone-account'
import { createFirstSong } from '@/stores/first-song-store'
import { createSongsWaiting, declineFirstSong, firstSongDeclined, } from '@/stores/songs-waiting-store'
import styles from './PracticeMailAsk.module.css'

export const SongsWaiting: Component<{ unpracticed?: boolean }> = (props) => {
  const first = createFirstSong()
  const waiting = createSongsWaiting(first)
  // Only an account without a song is asked what it holds.
  createEffect(() => {
    if (first.isFirst() && accountHeld()) void refreshCredits()
  })
  createEffect(() => {
    if (props.unpracticed === true && first.isSure())
      setNewHere(first.isFirst())
  })
  const title = createMemo(() => {
    if (waiting() > 0) return waitingTitle(waiting())
    return props.unpracticed === true && newHere() && !firstSongDeclined()
      ? FREE_SONGS.ownSongs
      : ''
  })

  return (
    <Show when={title() !== ''}>
      <section
        class={styles.card}
        aria-label={title()}
        data-testid="songs-waiting"
      >
        <p class={styles.question}>{title()}</p>
        <div class={styles.actions}>
          <BusyLink
            class={styles.yes}
            href={KARAOKE_NIGHT_PATH}
            busyLabel={DESTINATION_GALLERY.opening({ room: 'Karaoke Night' })}
          >
            {FREE_SONGS.addSong}
          </BusyLink>
          <Show when={waiting() > 0}>
            <button type="button" class={styles.no} onClick={declineFirstSong}>
              {FREE_SONGS.noThanks}
            </button>
          </Show>
        </div>
      </section>
    </Show>
  )
}

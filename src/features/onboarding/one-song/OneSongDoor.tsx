// ============================================================
// One song: the door to it, which fetches it
// ============================================================
//
// Everything of One song (its rooms, its pictures, 0.8 MB of sound) is in a
// chunk of its own, and this is the only import of it: nobody who does not
// get this far pays for it. Until it is here the screen is dark, which is
// what the first room comes up from, and "Not now" stands where it will. If
// it cannot be fetched the visitor goes on as if they had said "Not now", and
// is not shown an error for something they never asked for.
//
// While it is open nothing else is said (maff, 1 Jan 2027: the song played
// behind a page of questions). Notices wait here; what fills the window waits
// in App, which asks `oneSongOpen`.

import { createEffect, createSignal, onCleanup, onMount, Show } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { holdProgressNotice } from '@/features/account/progress-notice-state'
import { holdNotices } from '@/stores/notifications-store'
import type { BeatOneSong, BeatOneSongProps } from '../beats/BeatOneSong'
import { WAYS_OUT } from '../ways-out.messages'
import styles from './one-song-door.module.css'

export const loadOneSong = async (): Promise<typeof BeatOneSong> =>
  (await import('../beats/BeatOneSong')).BeatOneSong

export interface OneSongDoorProps extends BeatOneSongProps {
  /** Something lies over it: the sign-up opened from Keep. It waits, or the
   *  song would play under a form. */
  held: boolean
}

export function OneSongDoor(props: OneSongDoorProps) {
  const [beat, setBeat] = createSignal<typeof BeatOneSong | null>(null)
  let gone = false
  onCleanup(() => {
    gone = true
  })
  const handleArrival = async (): Promise<void> => {
    try {
      const loaded = await loadOneSong()
      if (!gone) setBeat(() => loaded)
    } catch (error) {
      console.warn('[one song] could not be loaded', error)
      if (!gone) props.onLeave('later')
    }
  }
  onMount(() => void handleArrival())

  // Not while the sign-up lies over it: that form has things to say.
  createEffect(() => {
    if (!props.held) onCleanup(holdNotices())
  })
  onCleanup(holdProgressNotice(() => !props.held))

  return (
    <Show
      when={!props.held && beat()}
      keyed
      fallback={
        <Show when={!props.held}>
          <button
            type="button"
            class={styles.notNow}
            onClick={() => props.onLeave('later')}
          >
            {WAYS_OUT.notNow}
          </button>
        </Show>
      }
    >
      {(loaded) => (
        <Dynamic
          component={loaded}
          heardBefore={props.heardBefore}
          startRoom={props.startRoom}
          onLeave={props.onLeave}
        />
      )}
    </Show>
  )
}

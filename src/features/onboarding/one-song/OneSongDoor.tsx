// ============================================================
// One song: the door to it, which fetches it
// ============================================================
//
// Everything of One song (its rooms, its pictures, 0.8 MB of sound) is in a
// chunk of its own, and this is the only import of it: nobody who does not
// get this far pays for it. Until it is here the screen is dark, which is
// what the first room comes up from, and "Not now" stands where it will. If it cannot be fetched the visitor goes
// on as if they had said "Not now", and is not shown an error for something
// they never asked for.

import { createSignal, onCleanup, onMount, Show } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import type { BeatOneSong, BeatOneSongProps } from '../beats/BeatOneSong'
import { WAYS_OUT } from '../ways-out.messages'
import styles from './one-song-door.module.css'

export const loadOneSong = async (): Promise<typeof BeatOneSong> =>
  (await import('../beats/BeatOneSong')).BeatOneSong

export function OneSongDoor(props: BeatOneSongProps) {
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
      if (!gone) props.onLeave()
    }
  }
  onMount(() => void handleArrival())

  return (
    <Show
      when={beat()}
      keyed
      fallback={
        <button
          type="button"
          class={styles.notNow}
          onClick={() => props.onLeave()}
        >
          {WAYS_OUT.notNow}
        </button>
      }
    >
      {(loaded) => (
        <Dynamic
          component={loaded}
          heardBefore={props.heardBefore}
          onLeave={props.onLeave}
        />
      )}
    </Show>
  )
}

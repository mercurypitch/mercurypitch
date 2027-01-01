// ============================================================
// First visit: the two ways to a first song, each with what it takes
// ============================================================
//
// For somebody who is signed out and has no song of their own. It stands right
// under the opener, where a small phone shows both buttons above the cookie
// question, and each button has its price beside it: an account for songs on
// our servers, or a download and some minutes on this device.

import type { JSX } from 'solid-js'
import { Show } from 'solid-js'
import { FREE_SONGS } from '@/lib/free-songs.messages'
import { splitsHere } from '@/lib/splits-here'
import { offeredPromo } from '@/stores/promo-store'
import { askForGift } from './KaraokeGiftLine'
import { OWN_SONG } from './own-song.messages'
import { freeHere } from './own-song-clock'
import { asking } from './own-song-upload'
import { pickedSong } from './picked-song'

interface FirstVisitCardProps {
  onChoose: () => void
  /** A song that waits for an account, in place of the two ways. */
  picked: JSX.Element
  /** What went wrong with the last file. */
  error: string
  /** The terms an upload falls under. */
  terms: JSX.Element
}

export function FirstVisitCard(props: FirstVisitCardProps): JSX.Element {
  return (
    <section
      class="kn-card kn-visit"
      data-tour="karaoke.own-song"
      data-testid="kn-first-visit"
    >
      <p class="kn-card-kicker">{OWN_SONG.kicker}</p>
      <h3>{FREE_SONGS.addSong}</h3>
      {props.picked}
      <Show when={pickedSong() === null && offeredPromo()}>
        {(promo) => (
          <div class="kn-visit-way" data-testid="kn-launch-gift">
            <button
              type="button"
              class="kn-btn kn-btn--primary"
              onClick={() => askForGift(promo())}
            >
              {OWN_SONG.createAccount}
            </button>
            <p class="kn-card-sub">{OWN_SONG.serverGift(promo().credits)}</p>
          </div>
        )}
      </Show>
      <div class="kn-visit-way" hidden={pickedSong() !== null}>
        <button
          type="button"
          class="kn-btn"
          classList={{ 'kn-btn--primary': offeredPromo() === null }}
          disabled={asking()}
          onClick={() => props.onChoose()}
        >
          {OWN_SONG.chooseSong}
        </button>
        {/* On an iPhone both ways end on our servers: said once is enough. */}
        <Show when={splitsHere() || offeredPromo() === null}>
          <p class="kn-card-sub">
            {splitsHere() ? freeHere() : OWN_SONG.onOurServers}
          </p>
        </Show>
      </div>
      <Show when={props.error !== ''}>
        <p class="kn-error">{props.error}</p>
      </Show>
      {props.terms}
    </section>
  )
}

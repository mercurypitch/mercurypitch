// ============================================================
// First song card: one place for somebody's first song, start to finish
// ============================================================
//
// It says that songs are waiting, shows the song being split with its time,
// and offers a broken-off one again. Whoever has a song of their own never
// sees it: theirs is the card in KaraokeRailPanels.tsx.

import type { JSX } from 'solid-js'
import { Match, onCleanup, Show, Switch } from 'solid-js'
import { useCancelQuestion } from '@/components/useCancelQuestion'
import { waitingTitle } from '@/lib/free-songs'
import { FREE_SONGS } from '@/lib/free-songs.messages'
import type { UvrSession } from '@/stores/uvr-store'
import { OWN_SONG } from './own-song.messages'
import { minutesAtStake, workMore, workName, workPercent, workState, } from './own-song-clock'
import { setFirstCard } from './own-song-mark'
import { asking, cancelUpload, uploadBusy, uploadError, uploadSession, } from './own-song-upload'
import { pickedSong } from './picked-song'

/** The app opens its cost guide there and scrolls to it. */
export const SONG_COSTS_HREF = '/#/settings/credits?open=costs'

interface FirstSongCardProps {
  waiting: number
  brokenOff: UvrSession | null
  onChoose: () => void
  onDecline: () => void
  onStartAgain: (song: UvrSession) => void
  onForget: (song: UvrSession) => void
  /** A song that waits for more credits. */
  picked: JSX.Element
  /** The terms an upload falls under. */
  terms: JSX.Element
}

function SongInWork(): JSX.Element {
  const question = useCancelQuestion()
  return (
    <>
      <h3 class="kn-first-name" title={workName()}>
        {workName()}
      </h3>
      <div
        class="kn-progress"
        classList={{ 'kn-progress--indeterminate': workPercent() === 0 }}
        role="progressbar"
        aria-label={workName()}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(workPercent())}
      >
        <div
          class="kn-progress-bar"
          style={{ width: `${Math.max(4, workPercent())}%` }}
        />
      </div>
      <p class="kn-first-state" data-testid="kn-first-state">
        {workState()}
      </p>
      <p class="kn-card-sub kn-first-more">{workMore()}</p>
      <button
        class="kn-cancel"
        onClick={() =>
          question.ask(
            uploadSession(),
            () => void cancelUpload(),
            minutesAtStake(),
          )
        }
      >
        {OWN_SONG.cancel}
      </button>
      {question.dialog()}
    </>
  )
}

export function FirstSongCard(props: FirstSongCardProps): JSX.Element {
  onCleanup(() => setFirstCard(null))
  return (
    <section
      class="kn-card kn-first"
      ref={setFirstCard}
      tabindex={-1}
      data-tour="karaoke.own-song"
      data-testid="kn-first-song"
    >
      <p class="kn-card-kicker">{OWN_SONG.kicker}</p>
      <Switch>
        <Match when={uploadBusy()}>
          <SongInWork />
        </Match>
        <Match when={pickedSong()}>{props.picked}</Match>
        <Match when={props.brokenOff}>
          {(song) => (
            <>
              <h3 class="kn-first-name" title={song().originalFile?.name}>
                {song().originalFile?.name}
              </h3>
              <p class="kn-card-sub">{OWN_SONG.notFinished}</p>
              <div class="kn-first-actions">
                <button
                  class="kn-btn kn-btn--primary"
                  disabled={asking()}
                  onClick={() => props.onStartAgain(song())}
                >
                  {OWN_SONG.startAgain}
                </button>
                <button
                  class="kn-first-no"
                  onClick={() => props.onForget(song())}
                >
                  {OWN_SONG.removeIt}
                </button>
              </div>
            </>
          )}
        </Match>
        <Match when={props.waiting > 0}>
          <h3>{waitingTitle(props.waiting)}</h3>
          {props.picked}
          <p class="kn-card-sub">
            <a
              class="kn-credits-link"
              href={SONG_COSTS_HREF}
              data-testid="kn-credit-costs-link"
            >
              {OWN_SONG.costs}
            </a>
          </p>
          <div class="kn-first-actions">
            <button
              class="kn-btn kn-btn--primary"
              disabled={asking()}
              onClick={() => props.onChoose()}
            >
              {OWN_SONG.chooseSong}
            </button>
            <button class="kn-first-no" onClick={() => props.onDecline()}>
              {FREE_SONGS.noThanks}
            </button>
          </div>
          {props.terms}
        </Match>
      </Switch>
      <Show when={uploadError() !== ''}>
        <p class="kn-error">{uploadError()}</p>
      </Show>
    </section>
  )
}

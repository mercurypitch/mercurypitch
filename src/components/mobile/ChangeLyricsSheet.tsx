// ============================================================
// ChangeLyricsSheet: other lyrics for the song on the Karaoke stage
// ============================================================
//
// The lyrics finder the stage has for a song without lyrics, in a sheet over
// one that has some: LRCLIB's results, each with what it is beside this song,
// and under them a file or a paste. A tap puts the lyrics on the stage and the
// sheet out of the way; LyricsTrialBar asks whether they stay. So while the
// sheet is open the song has its own lyrics, and closing it changes nothing.
//
// Tests: ChangeLyricsSheet.test.tsx.

import type { Component } from 'solid-js'
import { Show, untrack } from 'solid-js'
import { CHANGE_LYRICS } from '@/components/change-lyrics.messages'
import { X } from '@/components/icons'
import { KARAOKE_STAGE } from '@/components/karaoke-stage.messages'
import { LyricsSongPicker } from '@/components/LyricsSongPicker'
import { LyricsUploader } from '@/components/LyricsUploader'
import { KARAOKE_SCORE } from '@/lib/karaoke-score.messages'
import type { LyricsChange } from '@/lib/lyrics-change'
import type { LyricsSearchMatch } from '@/lib/lyrics-service'
import type { ClosestSong } from '@/lib/song-name/find-song'
import styles from './ChangeLyrics.module.css'
import { Sheet } from './Sheet'

/** Lengths that differ by less are the same song, cut at another end. */
const SAME_LENGTH_SEC = 1.5

/** "Timed · 4 s longer": what lyrics are beside a song of `songSec`. */
export function aboutLyrics(
  lyrics: { timed: boolean; duration?: number },
  songSec: number,
): string {
  const kind = lyrics.timed ? CHANGE_LYRICS.timed : CHANGE_LYRICS.untimed
  if (lyrics.duration === undefined || !(songSec > 0)) return kind
  const gap = lyrics.duration - songSec
  if (Math.abs(gap) < SAME_LENGTH_SEC)
    return `${kind} · ${CHANGE_LYRICS.sameLength}`
  const whole = Math.round(Math.abs(gap))
  const time =
    whole < 60
      ? CHANGE_LYRICS.seconds({ n: whole })
      : `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
  return `${kind} · ${gap > 0 ? CHANGE_LYRICS.longer({ time }) : CHANGE_LYRICS.shorter({ time })}`
}

interface ChangeLyricsSheetProps {
  isOpen: boolean
  close: () => void
  change: LyricsChange
  /** The song's length in seconds. */
  songSec: number
  matches: LyricsSearchMatch[]
  closest: ClosestSong | null
  query: string
  onQuery: (query: string) => void
  onSearch: () => void
  searching: boolean
  /** The song's name, for a file made of pasted words. */
  songTitle?: string
  lrclibUrl?: string
}

export const ChangeLyricsSheet: Component<ChangeLyricsSheetProps> = (props) => {
  const title = (): string =>
    props.change.has() ? CHANGE_LYRICS.changeLyrics : CHANGE_LYRICS.findLyrics

  const inUse = (): { id: number; label: string } | null => {
    const id = props.change.inUse()
    return id === null ? null : { id, label: CHANGE_LYRICS.inUse }
  }

  /** Closed by the singer. A result still on its way must not come up later;
   *  one that is up by now stays. */
  const leave = (): void => {
    if (untrack(props.change.tried) === null) props.change.drop()
    props.close()
  }

  const tryMatch = async (match: LyricsSearchMatch): Promise<void> => {
    const { close, change } = props
    // Tried against themselves, they would lose the song's own word times.
    if (untrack(change.inUse) === match.id) leave()
    else if (await change.tryMatch(match)) close()
  }

  return (
    <Sheet
      isOpen={props.isOpen}
      close={leave}
      ariaLabel={title()}
      class={styles.sheet}
    >
      <div class={styles.body} data-testid="change-lyrics-sheet">
        <div class={styles.head}>
          <h2 class={styles.heading}>{title()}</h2>
          <button
            type="button"
            class={styles.close}
            aria-label={KARAOKE_SCORE.close}
            onClick={leave}
          >
            <X />
          </button>
        </div>
        <LyricsSongPicker
          variant="inline"
          matches={props.matches}
          closest={props.closest}
          query={props.query}
          onQueryChange={(query) => props.onQuery(query)}
          onPick={(match) => void tryMatch(match)}
          onRefine={() => props.onSearch()}
          inUse={inUse()}
          describe={(match) =>
            aboutLyrics(
              {
                timed: match.syncedLyrics !== undefined,
                duration: match.duration,
              },
              props.songSec,
            )
          }
        />
        <p class={styles.status} role="status">
          <Show
            when={!props.searching}
            fallback={
              <Show when={props.matches.length === 0}>
                {CHANGE_LYRICS.searching}
              </Show>
            }
          >
            <Show when={props.change.searchEnd() === 'nothing'}>
              {CHANGE_LYRICS.nothingFound}
            </Show>
            <Show when={props.change.searchEnd() === 'unreachable'}>
              {CHANGE_LYRICS.unreachable}
            </Show>
          </Show>
        </p>
        <div class={styles.own}>
          <div class={styles.or}>{KARAOKE_STAGE.orAdd}</div>
          <LyricsUploader
            compact
            suggestion={props.songTitle}
            searchUrl={props.lrclibUrl}
            onUpload={(own) => {
              props.change.tryOwn(own)
              props.close()
            }}
          />
        </div>
      </div>
    </Sheet>
  )
}

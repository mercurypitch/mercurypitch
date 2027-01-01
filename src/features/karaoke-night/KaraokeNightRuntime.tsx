// Always-mounted (lazy) runtime for Karaoke Night: owns the playlist runner
// and consumes the ?playlist= deep-link from the studio. It lives OUTSIDE the
// stage host so a playlist can start before any song is staged (the deep-link
// case) and keeps running if the visitor collapses the rail.
import { createEffect, on, onMount } from 'solid-js'
import { Tonight } from '@/components/tonight/Tonight'
import { askToEndList, dropLeaving, leaving, } from '@/components/tonight/tonight-stage'
import { useKaraokePlaylistRunner } from '@/features/stem-mixer/karaoke-playlist-runner'
import { refreshCredits } from '@/lib/standalone-account'
import { useBeforeUnloadGuard } from '@/lib/use-before-unload-guard'
import { installAutoResume } from '@/lib/uvr-auto-resume'
import { currentIndex, currentSong, goesWithStage, initKaraokePlaylistStore, isPlaylistActive, jumpTo, queue, startPlaylist, stopPlaylist, } from '@/stores/karaoke-playlist-store'
import { showNotification } from '@/stores/notifications-store'
import type { UvrSession } from '@/stores/uvr-store'
import { getAllUvrSessionsReactive, initGroupStore, initSessionStore, sessionLostOnLeave, } from '@/stores/uvr-store'
import type { DemoSongManifest } from './demo-song'
import { demoSessionId } from './demo-song'
import { exampleSessionFrom } from './examples-library'
import { trackKaraoke } from './funnel'
import type { KaraokeSong } from './KaraokeRailPanels'
import { runOwnSongClock } from './own-song-clock'

interface KaraokeNightRuntimeProps {
  onSong: (song: KaraokeSong) => void
  /** The id of the song on stage, or null for the page without one. */
  onStage: () => string | null
  /** The page's own example songs. One can be on stage, and so in tonight's
   *  list, with no row in the library. */
  examples: () => readonly DemoSongManifest[]
}

export function KaraokeNightRuntime(props: KaraokeNightRuntimeProps) {
  // The standalone /karaoke bundle never loads UvrPanel, which used to be the
  // only place server separations were recovered. Without this, a job started
  // here (or in the studio) and orphaned by the full-page nav into /karaoke
  // would sit at "still separating" forever. Idempotent with the app-level one.
  installAutoResume({
    onCreditsMaybeChanged: () => void refreshCredits(),
    onSongArrived: () => trackKaraoke('karaoke_upload_done_later'),
  })

  runOwnSongClock()

  // A song split on the device lives in this page and goes with it.
  useBeforeUnloadGuard(() =>
    getAllUvrSessionsReactive().some(sessionLostOnLeave),
  )

  onMount(() => {
    void (async () => {
      // The stores must be loaded before a deep-linked playlist can resolve
      // its sessions (all three init calls are idempotent — the rail panels
      // fire them too).
      await Promise.all([
        initSessionStore(),
        initGroupStore(),
        initKaraokePlaylistStore(),
      ])
      const playlistId = new URLSearchParams(window.location.search).get(
        'playlist',
      )
      if (playlistId === null || playlistId === '') return
      // Consume the param so a reload doesn't restart the playlist.
      window.history.replaceState(
        window.history.state,
        '',
        window.location.pathname,
      )
      startPlaylist(playlistId)
      if (isPlaylistActive()) trackKaraoke('karaoke_playlist_deeplink')
      // startPlaylist is a no-op for an unknown id or an empty queue — tell
      // the visitor instead of silently showing the hero.
      if (!isPlaylistActive()) {
        showNotification(
          'That playlist could not be found on this device.',
          'warning',
        )
      }
    })()
  })

  const exampleById = (sessionId: string): UvrSession | undefined => {
    const example = props
      .examples()
      .find(({ slug }) => demoSessionId(slug) === sessionId)
    return example && exampleSessionFrom(example, 0)
  }

  // One runner for the whole page: hydrates each armed song and puts it on
  // stage (the stage host renders it; manual library/demo picks bypass this).
  useKaraokePlaylistRunner((hydrated) => {
    props.onSong({
      sessionId: hydrated.sessionId,
      title: hydrated.originalFile?.name ?? 'Your song',
      stems: {
        vocal: hydrated.outputs?.vocal,
        instrumental: hydrated.outputs?.instrumental,
      },
    })
  }, exampleById)

  // The browser's Back changes the song on stage and asks nobody. A list that
  // was made on the stage, or has songs from there waiting, goes along to a song
  // of its own. Any other song, or none, ends it, and the songs that wait are
  // asked about first. A saved playlist keeps its place and its scores behind
  // the page.
  let asked: ReturnType<typeof leaving> = null
  const follow = (song: string | null): void => {
    if (!isPlaylistActive()) return
    if (song === currentSong()?.sessionId) {
      // Forward has brought the song back. What the stage's own Back asks goes
      // on as the next song comes: an answer is on its way to the button.
      if (leaving() === asked) dropLeaving()
      return
    }
    if (!goesWithStage()) return
    const ids = queue().map(({ sessionId }) => sessionId as string | null)
    const before = ids.lastIndexOf(song, currentIndex())
    const at = before < 0 ? ids.indexOf(song) : before
    if (at >= 0) {
      jumpTo(at)
      return
    }
    askToEndList(stopPlaylist, () => jumpTo(currentIndex()))
    asked = leaving()
  }
  createEffect(on(() => props.onStage(), follow, { defer: true }))

  return <Tonight stageUp={() => props.onStage() !== null} />
}

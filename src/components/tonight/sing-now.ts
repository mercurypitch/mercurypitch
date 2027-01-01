// ============================================================
// Sing it now: a song in place of the one on stage
// ============================================================
//
// With nothing waiting and nobody named, the song goes on stage as one picked
// in the library does. With a list running it goes right behind the song that
// is on, and the list moves on to it: what waits still waits, and no score is
// lost.

import type { StagedSong } from '@/stores/karaoke-playlist-store'
import { currentIndex, enqueuePlaylist, enqueueSong, isPlaylistActive, moveQueued, queue, } from '@/stores/karaoke-playlist-store'
import { showNotification } from '@/stores/notifications-store'
import { TONIGHT_COPY } from './tonight.messages'

/** What the stage does for it. */
export interface StageSongs {
  /** The song on stage. */
  onStage: () => StagedSong
  /** Puts a song on stage, with no list behind it. */
  pickSong: (sessionId: string) => void
  /** Starts a saved playlist from its first song. */
  pickPlaylist: (id: string) => void
  /** Goes on to the next song of the list. */
  next: () => void
}

/** Goes on to what waits at `first`, and what stands behind it at `count`. */
export function singWaiting(first: number, stage: StageSongs, count = 1): void {
  // Added after the last song of the night, it is next as it is.
  if (first === currentIndex()) return
  const behind = currentIndex() + 1
  for (let i = 0; i < count; i += 1) moveQueued(first + i, behind + i)
  stage.next()
}

/** The song was deleted after it was listed. */
export const sayGone = (): void => {
  showNotification(TONIGHT_COPY.gone, 'warning')
}

export function singSongNow(
  sessionId: string,
  singer: string,
  stage: StageSongs,
): void {
  if (!isPlaylistActive() && singer.trim() === '') {
    stage.pickSong(sessionId)
    return
  }
  const at = enqueueSong(sessionId, singer, stage.onStage())
  if (at >= 0) singWaiting(at, stage)
  else sayGone()
}

export function singPlaylistNow(id: string, stage: StageSongs): void {
  if (!isPlaylistActive()) {
    stage.pickPlaylist(id)
    return
  }
  const first = enqueuePlaylist(id, stage.onStage())
  if (first >= 0) singWaiting(first, stage, queue().length - first)
}

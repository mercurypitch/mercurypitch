// ============================================================
// Paid song: a try to collect one never costs it
// ============================================================
//
// MONEY. A song that our server has split is paid for, and the server keeps it
// for about a day. So whatever ends a try to collect it, a cancel or a server
// out of reach, leaves the song as it was, with the job it is collected from.

import { cancelUvrPipeline, isServerJobUnfinished, STEMS_NOT_DOWNLOADED_MESSAGE, } from '@/lib/uvr-processing-pipeline'
import type { UvrProcessingMode, UvrSession } from '@/stores/uvr-store'
import { cancelUvrSession, collectableJob, getUvrSession, setErrorUvrSession, setInterruptedUvrSession, } from '@/stores/uvr-store'

interface Collection {
  /** How the song stood before this try. */
  song: UvrSession
  stop: AbortController
}
const collections = new Map<string, Collection>()

/** Call before the song is marked as in work. The signal ends with a cancel. */
export function startCollecting(song: UvrSession): AbortSignal {
  const stop = new AbortController()
  collections.set(song.sessionId, { song, stop })
  return stop.signal
}

/**
 * The try is over. One that got no answer puts an interrupted song back to
 * `interrupted`: as an error, it would no longer be collected by itself when
 * the connection is back (resumableServerSessions).
 */
export function stopCollecting(sessionId: string, answered: boolean): void {
  const before = collections.get(sessionId)?.song
  collections.delete(sessionId)
  if (
    !answered &&
    before?.status === 'interrupted' &&
    collectableJob(getUvrSession(sessionId)) !== null
  )
    setInterruptedUvrSession(sessionId)
}

/** Cancels a song, and its job with it, unless that is paid for and done. */
export function cancelSong(
  sessionId: string,
  mode: UvrProcessingMode,
  focus = true,
): void {
  const collection = collections.get(sessionId)
  const song = getUvrSession(sessionId)
  const job = song?.apiSessionId
  // One that still waits there gets its credit back when it is called off.
  const atWork = job !== undefined && isServerJobUnfinished(job)
  collections.delete(sessionId)
  collection?.stop.abort()
  if (collection !== undefined && !atWork) {
    if (collection.song.status === 'interrupted')
      setInterruptedUvrSession(sessionId)
    else
      setErrorUvrSession(
        sessionId,
        collection.song.error ?? STEMS_NOT_DOWNLOADED_MESSAGE,
      )
  } else if (mode === 'server' && song?.status === 'finalizing') {
    // The server is done, and only the download was on its way.
    setErrorUvrSession(sessionId, STEMS_NOT_DOWNLOADED_MESSAGE)
  } else {
    cancelUvrPipeline(mode, job)
    cancelUvrSession(sessionId, focus)
  }
}

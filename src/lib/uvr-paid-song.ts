// ============================================================
// Paid song: a try to collect one never costs it
// ============================================================
//
// MONEY. A song that our server has split is paid for, and the server keeps it
// for about a day. So whatever ends a try to collect it, a cancel or a server
// out of reach, leaves the song as it was, with the job it is collected from.

import { getProcessStatus } from '@/lib/uvr-api'
import { cancelUvrPipeline, isServerJobUnfinished, isServerPollActive, STEMS_NOT_DOWNLOADED_MESSAGE, } from '@/lib/uvr-processing-pipeline'
import type { UvrProcessingMode, UvrSession } from '@/stores/uvr-store'
import { cancelUvrSession, getUvrSession, setErrorUvrSession, setInterruptedUvrSession, } from '@/stores/uvr-store'

interface Collection {
  /** How the song stood before this try. */
  song: UvrSession
  stop: AbortController
  /** Somebody asked for it. The other kind starts when a page opens, comes
   *  back to the front or is online again. */
  byHand: boolean
}
const collections = new Map<string, Collection>()

/** Call before the song is marked as in work. The signal ends with a cancel. */
export function startCollecting(song: UvrSession, byHand = true): AbortSignal {
  const stop = new AbortController()
  collections.set(song.sessionId, { song, stop, byHand })
  return stop.signal
}

/**
 * The try is over. One that got no answer puts an interrupted song back to
 * `interrupted`, and so a song that the page went for by itself: as an error,
 * it would no longer be collected when the connection is back
 * (resumableServerSessions). After a cancel there is nothing left to do.
 */
export function stopCollecting(sessionId: string, answered: boolean): void {
  const before = collections.get(sessionId)
  collections.delete(sessionId)
  if (
    !answered &&
    (before?.byHand === false || before?.song.status === 'interrupted') &&
    (getUvrSession(sessionId)?.apiSessionId ?? '') !== ''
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
    // One that the page went for by itself would be back in a moment.
    if (collection.byHand && collection.song.status === 'interrupted')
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

/**
 * The job of a cancelled song that our server still has, or null. A call-off
 * can get lost on the way, and it can come when the server is done, on a page
 * whose last answer is old: the song is paid for then, and there to be had. So
 * the server is asked before the same song costs a second credit.
 */
export async function jobLeftByCancel(
  song: UvrSession | undefined,
): Promise<string | null> {
  const job = song?.apiSessionId ?? ''
  if (
    song?.status !== 'cancelled' ||
    song.processingMode !== 'server' ||
    job === '' ||
    isServerPollActive(job)
  )
    return null
  try {
    const { status } = await getProcessStatus(job)
    return status === 'completed' || status === 'processing' ? job : null
  } catch {
    // Gone, or nobody answers: a new job would find that out as well.
    return null
  }
}

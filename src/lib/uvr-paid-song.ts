// ============================================================
// Paid song: a try to collect one never costs it
// ============================================================
//
// MONEY. A song that our server has split is paid for, and the server keeps it
// for about a day. So whatever ends a try to collect it, a cancel or a server
// out of reach, leaves the song as it was, with the job it is collected from.

import { getProcessStatus, JobStatusError, TerminalPollError, } from '@/lib/uvr-api'
import { cancelUvrPipeline, isServerJobUnfinished, serverJobCalledOff, STEMS_NOT_DOWNLOADED_MESSAGE, } from '@/lib/uvr-processing-pipeline'
import type { UvrProcessingMode, UvrSession } from '@/stores/uvr-store'
import { cancelUvrSession, collectableJob, getUvrSession, setErrorUvrSession, setInterruptedUvrSession, } from '@/stores/uvr-store'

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

/** Puts a song back as it stood before the try, where it can be collected. */
function putBack(sessionId: string, before?: Collection): void {
  // One that the page went for by itself would be back in a moment.
  if (before?.byHand === true && before.song.status === 'interrupted')
    setInterruptedUvrSession(sessionId)
  else
    setErrorUvrSession(
      sessionId,
      before?.song.error ?? STEMS_NOT_DOWNLOADED_MESSAGE,
    )
}

const NOT_CALLED_OFF_MESSAGE =
  "Our server didn't answer, so the song may still be on its way. Try again: it uses no second credit."

const NOT_ASKED_MESSAGE =
  "Our server didn't say whether it still has this song. Try again in a moment: separating it now could cost a second credit."

/** Cancels that have yet to hear how the job stands. */
const undecided = new Map<string, Promise<void>>()

/**
 * A cancel before the first answer, as after a reload: nobody here knows
 * whether the song still waits, and gets its credit back when it is called
 * off, or is done and paid for.
 */
async function decideCancel(
  sessionId: string,
  job: string,
  before: Collection,
): Promise<void> {
  const state = await askForJob(job)
  const song = getUvrSession(sessionId)
  // Deleted meanwhile: nobody wants it, and its credit can still come back.
  if (song === undefined && state === 'at work')
    cancelUvrPipeline('server', job)
  if (song?.status !== 'cancelled' || song.apiSessionId !== job) return
  if (state === 'at work') cancelUvrPipeline('server', job)
  else if (state === 'done') putBack(sessionId, before)
  else if (state === 'no answer')
    setErrorUvrSession(sessionId, before.song.error ?? NOT_CALLED_OFF_MESSAGE)
}

/** Cancels a song, and its job with it, unless that is paid for and done. */
export function cancelSong(
  sessionId: string,
  mode: UvrProcessingMode,
  focus = true,
): void {
  const collection = collections.get(sessionId)
  const song = getUvrSession(sessionId)
  // At rest: the run that this cancel ends was cancelled from another place.
  if (collection === undefined && collectableJob(song) !== null) return
  const job = song?.apiSessionId
  // One that still waits there gets its credit back when it is called off.
  const atWork = job !== undefined && isServerJobUnfinished(job)
  collections.delete(sessionId)
  collection?.stop.abort()
  if (mode === 'server' && song?.status === 'finalizing') {
    // The server is done, and only the download was on its way.
    putBack(sessionId, collection)
  } else if (collection !== undefined && !atWork && (job ?? '') !== '') {
    cancelUvrSession(sessionId, focus)
    const decided = decideCancel(sessionId, job!, collection).finally(() =>
      undecided.delete(job!),
    )
    undecided.set(job!, decided)
  } else {
    cancelUvrPipeline(mode, job)
    cancelUvrSession(sessionId, focus)
  }
}

/** How our server says that a job stands. */
async function askForJob(
  job: string,
): Promise<'done' | 'at work' | 'gone' | 'no answer'> {
  // From before our servers ran on RunPod: nobody there knows it.
  if (!job.startsWith('rp_')) return 'gone'
  try {
    const { status } = await getProcessStatus(job)
    return status === 'completed'
      ? 'done'
      : status === 'processing'
        ? 'at work'
        : 'gone'
  } catch (error) {
    const unknown = error instanceof JobStatusError && error.status === 404
    return unknown || error instanceof TerminalPollError ? 'gone' : 'no answer'
  }
}

/** One of the list, or a row of the database, whose status is plain text. */
type Song = Pick<UvrSession, 'sessionId' | 'apiSessionId'> & {
  status: string
  processingMode?: string
}

/**
 * The first of these songs that was cancelled and that our server still has,
 * with its job, or null. A call-off can get lost on the way, and it can come
 * when the server is done, on a page whose last answer is old: the song is
 * paid for then, and there to be had. So the server is asked before the same
 * song costs a second credit. Throws when it doesn't answer: the first request
 * after a phone wakes often gets lost, and the next one would start a new job.
 */
export async function songLeftByCancel(
  songs: readonly Song[],
): Promise<{ sessionId: string; job: string } | null> {
  for (const song of songs) {
    const job = song.apiSessionId ?? ''
    const { sessionId } = song
    if (
      song.status !== 'cancelled' ||
      song.processingMode !== 'server' ||
      job === ''
    )
      continue
    // Before the call-off has landed, the answer would be an old one.
    await undecided.get(job)
    await serverJobCalledOff(job)
    if (collectableJob(getUvrSession(sessionId)) === job)
      return { sessionId, job }
    const state = await askForJob(job)
    if (state === 'no answer') throw new Error(NOT_ASKED_MESSAGE)
    if (state === 'done' || state === 'at work') return { sessionId, job }
  }
  return null
}

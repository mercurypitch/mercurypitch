// ============================================================
// Own song upload: one song of the visitor's own, from the file to the stage
// ============================================================
//
// Module scope on purpose: collapsing the rail unmounts every card that shows
// this song, and component-local signals would drop a running separation's
// progress (the pipeline itself lives in the store and keeps going). Hoisted,
// a card re-attaches to the song in work when it comes back.

import { createSignal } from 'solid-js'
import { getOriginalFileBlob } from '@/db/services/uvr-service'
import { audioDurationSecs } from '@/lib/audio-duration'
import { splitIsRunning } from '@/lib/broken-off-song'
import { failureText } from '@/lib/no-answer-copy'
import { songInWork } from '@/lib/song-in-work'
import { splitsHere } from '@/lib/splits-here'
import { SPLITTER_NOT_LOADED_MESSAGE, SPLITTER_NOT_STARTED_MESSAGE, SPLITTER_UNAVAILABLE_MESSAGE, } from '@/lib/splitter-messages'
import { credits, refreshCredits, signedIn } from '@/lib/standalone-account'
import type { UvrSongPreparationOptions, UvrSongPreparationResult, } from '@/lib/uvr-song-preparation'
import { showNotification } from '@/stores/notifications-store'
import type { UvrProcessingMode, UvrSession } from '@/stores/uvr-store'
import { cancelUvrSession, getAllUvrSessionsReactive, uvrProcessingMode, } from '@/stores/uvr-store'
import { isDemoSessionId } from './demo-song'
import { trackKaraoke } from './funnel'
import { keptForServer } from './KaraokePickedSong'
import { OWN_SONG } from './own-song.messages'

const [sessionId, setSessionId] = createSignal<string | null>(null)
const [uploadError, setUploadError] = createSignal('')
// True while a picked file is hashed and checked against the library, before
// its session exists; the card shows it as busy from the moment of the pick.
const [checking, setChecking] = createSignal(false)
/** The song just picked: its name before there is a session, and its length. */
const [picked, setPicked] = createSignal<{
  name: string
  durationSec: number | null
} | null>(null)
let abort: AbortController | null = null

// True while it is asked what a song costs on our servers, which an iPhone does
// before it starts one. Nothing is in work yet, and a second pick starts nothing.
const [asking, setAsking] = createSignal(false)

export { asking, picked, uploadError }

/** Server mode is only usable with a signed-in account and credits. */
const serverReady = (): boolean => signedIn() && (credits() ?? 0) > 0

/** Where the next song is split: the choice, as far as the account allows. */
export const effectiveMode = (): UvrProcessingMode =>
  !splitsHere() || (uvrProcessingMode() === 'server' && serverReady())
    ? 'server'
    : 'local'

/** The song in work, or the last one this page worked on. */
export function uploadSession(): UvrSession | null {
  const id = sessionId()
  const sessions = getAllUvrSessionsReactive()
  if (id !== null) return sessions.find((s) => s.sessionId === id) ?? null
  // After a reload / full-page nav our in-memory id is gone, but a server job
  // the auto-resume re-attached to may still be in flight. Surface the most
  // recent one so the rail shows its progress instead of looking idle while a
  // separation is quietly finishing in the background.
  return (
    sessions
      .filter(
        (s) =>
          !isDemoSessionId(s.sessionId) &&
          s.processingMode === 'server' &&
          (s.status === 'processing' || s.status === 'finalizing'),
      )
      .sort((a, b) => b.createdAt - a.createdAt)[0] ?? null
  )
}

export function uploadBusy(): boolean {
  if (checking()) return true
  const session = uploadSession()
  return session !== null && songInWork(session)
}

/** Where the song in work is being split. */
export const workMode = (): UvrProcessingMode =>
  uploadSession()?.processingMode ?? effectiveMode()

type Open = (sessionId: string) => void

/** The workflow, loaded with the first song: never on page load. */
const loadWorkflow = () =>
  import('@/lib/uvr-song-preparation').catch(() => {
    throw new Error(OWN_SONG.pageIncomplete)
  })

/** The splitter's own reasons, in the page's language. */
function inPageWords(message: string): string {
  switch (message) {
    case SPLITTER_NOT_LOADED_MESSAGE:
      return OWN_SONG.downloadStopped
    case SPLITTER_UNAVAILABLE_MESSAGE:
      return OWN_SONG.downloadUnavailable
    case SPLITTER_NOT_STARTED_MESSAGE:
      return OWN_SONG.notSplitHere
    default:
      return message
  }
}

/** One run of the shared workflow, with its counts and its way to the stage. */
async function run(
  mode: UvrProcessingMode,
  open: Open,
  start: (
    options: UvrSongPreparationOptions,
  ) => Promise<UvrSongPreparationResult>,
): Promise<void> {
  setUploadError('')
  trackKaraoke(
    mode === 'server' ? 'karaoke_upload_on_server' : 'karaoke_upload_on_device',
  )
  const control = new AbortController()
  abort = control
  setChecking(true)
  const failed = (message: string): void => {
    trackKaraoke('karaoke_upload_error')
    setUploadError(inPageWords(message))
    if (mode === 'server') void refreshCredits()
  }
  try {
    const result = await start({
      mode,
      signal: control.signal,
      onSessionCreated: (id) => {
        if (control.signal.aborted) return
        setSessionId(id)
        setChecking(false)
      },
      onCompleted: () => {
        trackKaraoke('karaoke_upload_done')
        // Server separations debit credits server-side: refresh the balance.
        if (mode === 'server') void refreshCredits()
      },
    })
    if (result.status === 'error') failed(result.message)
    else if (result.status === 'in-flight') setSessionId(result.sessionId)
    else if (result.status === 'existing') {
      trackKaraoke('karaoke_upload_already_there')
      showNotification('That song is already in your library.', 'info')
      open(result.sessionId)
    } else if (result.status === 'completed') open(result.sessionId)
  } catch (err) {
    if (import.meta.env.DEV)
      console.warn('[KaraokeNight] separation failed:', err)
    failed(failureText(err, 'Separation failed. Try again.'))
  } finally {
    // After Cancel another song may be in work already.
    if (abort === control) {
      setChecking(false)
      abort = null
    }
  }
}

/** The length of the song in work, which its expected time comes from. */
async function measure(name: string, file: Blob | null): Promise<void> {
  const durationSec = file === null ? null : await audioDurationSecs(file)
  setPicked((now) => (now?.name === name ? { name, durationSec } : now))
}

/** True where a song has to wait for an account or credits, or wasn't judged. */
async function mustWait(file: File): Promise<boolean> {
  setUploadError('')
  setAsking(true)
  try {
    return await keptForServer(file)
  } catch (err) {
    trackKaraoke('karaoke_upload_error')
    setUploadError(failureText(err, 'Separation failed. Try again.'))
    return true
  } finally {
    setAsking(false)
  }
}

/**
 * Brings a file to the stage through the shared file-to-session workflow
 * (uvr-song-preparation.ts), like every other upload surface: it hashes the
 * file, so the song can be sent to another device and backed up, reuses a song
 * already separated, and keeps the original for a retry. Loaded on the first
 * upload, as the pipeline it carries always was: never on page load.
 *
 * @param agreed the visitor has seen what it costs on our servers, and said yes
 */
export async function bringSong(
  file: File | undefined,
  open: Open,
  agreed = false,
): Promise<void> {
  if (file === undefined || uploadBusy() || asking()) return
  if (!splitsHere() && !agreed && (await mustWait(file))) return
  trackKaraoke('karaoke_upload_start')
  setPicked({ name: file.name, durationSec: null })
  void measure(file.name, file)
  await run(effectiveMode(), open, async (options) => {
    const { prepareUvrSong } = await loadWorkflow()
    return prepareUvrSong(file, options)
  })
}

/** Starts a broken-off song again, from the file the browser kept. */
export async function startAgain(song: UvrSession, open: Open): Promise<void> {
  if (uploadBusy() || asking() || (await splitIsRunning(song.sessionId))) return
  const name = song.originalFile?.name ?? ''
  if (!splitsHere()) {
    // Begun on this device, perhaps: now our servers take it, for a price.
    const kept = await getOriginalFileBlob(song.sessionId)
    if (kept !== null && (await mustWait(new File([kept], name)))) return
  }
  trackKaraoke('karaoke_upload_again')
  setPicked({ name, durationSec: null })
  void getOriginalFileBlob(song.sessionId)
    .then((file) => measure(name, file))
    .catch(() => {}) // Without the file the run itself says so.
  await run(effectiveMode(), open, async (options) => {
    const { runUvrSessionPreparation } = await loadWorkflow()
    options.onSessionCreated?.(song.sessionId)
    return runUvrSessionPreparation(song.sessionId, options)
  })
}

/** The time our server takes to call a job off and book its credit back. */
const REFUND_MS = 3_000

/** Ends the song in work, also one that an earlier page sent off. */
export async function cancelUpload(): Promise<void> {
  if (!uploadBusy()) return
  trackKaraoke('karaoke_upload_cancel')
  const session = uploadSession()
  const mode = workMode()
  if (abort !== null) {
    // The workflow of this page cancels the right pipeline by itself and
    // marks the song cancelled.
    abort.abort()
    abort = null
    setChecking(false)
  } else if (session !== null) {
    cancelUvrSession(session.sessionId, false)
    const pipeline = await import('@/lib/uvr-processing-pipeline')
    pipeline.cancelUvrPipeline(mode, session.apiSessionId)
  }
  setSessionId(null)
  if (mode === 'server') setTimeout(() => void refreshCredits(), REFUND_MS)
}

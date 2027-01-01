// One separated part of a song, from our server to this device.

import { getOutputFile } from './uvr-api'

/** Pauses before a stem's second and third download. */
const STEM_RETRY_MS = [1_000, 3_000]
/** A download that brought nothing for this long has stalled. */
const STEM_SILENCE_MS = 120_000
/** A stem is up to 85 MB. What has come is handed to the browser in parts of
 *  this size, which it can keep outside a phone's small memory. */
const STEM_PART_BYTES = 8_000_000

/** A file's bytes as they come, with a word about each piece. */
async function readStem(resp: Response, onPiece: () => void): Promise<Blob> {
  // Where the answer can't be read in pieces, it is read whole.
  if (!resp.body) return resp.blob()
  const reader = resp.body.getReader()
  const parts: Blob[] = []
  let pieces: BlobPart[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    pieces.push(value)
    size += value.byteLength
    if (size >= STEM_PART_BYTES) {
      parts.push(new Blob(pieces))
      pieces = []
      size = 0
    }
    onPiece()
  }
  return new Blob([...parts, ...pieces], {
    type: resp.headers.get('content-type') ?? '',
  })
}

/**
 * One stem from the server. The connection is often only just back when the
 * song is ready, and the song is paid for, so one that breaks off is asked
 * for again. A slow line may take as long as it needs; only silence ends a
 * download, which would otherwise hold the song at "saving" until a reload.
 *
 * MONEY. No answer here ends the paid job, a 404 included: our server also
 * sends one while its storage is away for a moment. Whether a song has expired
 * is for its status to say, which the next try asks first.
 */
export async function downloadStem(
  apiSessionId: string,
  path: string,
  /** Called with every piece and every new try: the download goes on. */
  alive: () => void,
  /** Ends with a cancel: the song is free for the next try at once. */
  cancel?: AbortSignal,
): Promise<Blob> {
  for (let attempt = 0; ; attempt += 1) {
    cancel?.throwIfAborted()
    const ctrl = new AbortController()
    const giveUp = () => ctrl.abort()
    cancel?.addEventListener('abort', giveUp)
    let silence = setTimeout(giveUp, STEM_SILENCE_MS)
    try {
      const resp = await getOutputFile(apiSessionId, path, ctrl.signal)
      if (!resp.ok) throw new Error(`stem download: ${resp.status}`)
      return await readStem(resp, () => {
        clearTimeout(silence)
        silence = setTimeout(giveUp, STEM_SILENCE_MS)
        alive()
      })
    } catch (err) {
      // One that stalled for two minutes is not worth two more.
      if (ctrl.signal.aborted || attempt >= STEM_RETRY_MS.length) throw err
      alive()
      await new Promise((again) => setTimeout(again, STEM_RETRY_MS[attempt]))
    } finally {
      clearTimeout(silence)
      cancel?.removeEventListener('abort', giveUp)
    }
  }
}

// ============================================================
// Model download: the splitter's model, with its progress and an end
// ============================================================
//
// 67 MB on a phone's connection take minutes. A download that is moving may
// take as long as it needs; one that has stopped is given up, since a page
// that waits for it without a word looks the same as one that works.

import { fetchArrayBufferWithProgress } from './fetch-progress'
import { SPLITTER_NOT_LOADED_MESSAGE } from './splitter-messages'

/** How long not a single byte may come. */
export const MODEL_STALL_MS = 60_000

/** Loads the model and reports how much of it has come, from 0 to 1. */
export async function downloadModel(
  url: string,
  onPart: (part: number) => void,
): Promise<ArrayBuffer> {
  const control = new AbortController()
  const giveUp = (): void => control.abort()
  let timer = setTimeout(giveUp, MODEL_STALL_MS)
  try {
    return await fetchArrayBufferWithProgress(url, {
      signal: control.signal,
      onProgress: ({ fraction }) => {
        clearTimeout(timer)
        timer = setTimeout(giveUp, MODEL_STALL_MS)
        if (fraction !== null) onPart(fraction)
      },
    })
  } catch (error) {
    if (control.signal.aborted) throw new Error(SPLITTER_NOT_LOADED_MESSAGE)
    throw error
  } finally {
    clearTimeout(timer)
  }
}

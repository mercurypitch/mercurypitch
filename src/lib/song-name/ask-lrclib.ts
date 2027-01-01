// ============================================================
// One question to LRCLIB's search
// ============================================================
//
// Which questions, and what an answer is worth, is find-song.ts's. Here one
// is asked. An answer with no records is an empty list; no answer at all
// (offline, a timeout, an error) is null, so the next question is not asked
// of a service that did not answer the last.
//
// Tests: ask-lrclib.test.ts.

import { IS_DEV } from '../defaults'
import type { LyricsSearchMatch } from '../lrclib-record'
import { createTimeoutSignal } from '../lrclib-record'

const TIMEOUT_MS = 25000

const textOr = (value: unknown, other: unknown): string =>
  typeof value === 'string'
    ? value
    : typeof other === 'string'
      ? other
      : 'Unknown'

function recordOf(item: Record<string, unknown>): LyricsSearchMatch {
  return {
    id: item.id as number,
    artist: textOr(item.artistName, item.artist),
    title: textOr(item.trackName, item.name),
    plainLyrics:
      typeof item.plainLyrics === 'string' ? item.plainLyrics : undefined,
    syncedLyrics:
      typeof item.syncedLyrics === 'string' ? item.syncedLyrics : undefined,
    duration:
      typeof item.duration === 'number' && item.duration > 0
        ? item.duration
        : undefined,
  }
}

export async function askLrclib(
  question: string,
  externalSignal?: AbortSignal,
): Promise<LyricsSearchMatch[] | null> {
  const { signal, clear } = createTimeoutSignal(TIMEOUT_MS, externalSignal)
  try {
    const params = new URLSearchParams({ q: question })
    // Cleared however the request ends: a fetch that rejects needs it too.
    const answer = await fetch(
      `https://lrclib.net/api/search?${params.toString()}`,
      { signal, headers: { 'LrcLib-Client': 'MercuryPitch/1.0.0' } },
    )
    if (!answer.ok) {
      console.warn(`[lyrics] LRCLIB search answered ${answer.status}`)
      return null
    }
    const records: unknown = await answer.json()
    if (!Array.isArray(records)) return null
    if (IS_DEV) {
      console.log(`[lyrics] LRCLIB "${question}": ${records.length} records`)
    }
    return records
      .filter(
        (item): item is Record<string, unknown> =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as { id?: unknown }).id === 'number',
      )
      .map(recordOf)
  } catch (error) {
    if (externalSignal?.aborted !== true) {
      console.error('[lyrics] LRCLIB search failed:', error)
    }
    return null
  } finally {
    clear()
  }
}

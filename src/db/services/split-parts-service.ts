// ============================================================
// Split parts: whose song is gone
// ============================================================
//
// A split of a song into drums, bass and the rest takes minutes, and the song
// can be deleted while it runs. Its parts then have no song: no screen lists
// them, and each is as large as a recording. The split asks here before it
// keeps one, and what earlier versions left behind is cleared here.
//
// Everything here reads strictly. A database that cannot say is not a song
// that is gone, and then nothing is deleted.

import type { UvrSessionRecord, UvrStemBlob, UvrStemType } from '@/db/entities'
import { getLocalDatabase } from '@/db/local-database'

const SESSIONS = 'uvrSessions'
const BLOBS = 'uvrStemBlobs'

/** A song's own audio, which a split only reads. */
const NOT_FROM_A_SPLIT: readonly UvrStemType[] = [
  'vocal',
  'instrumental',
  'original',
]

/** Whether this device's library holds the song, or undefined when the
 *  database cannot say. */
export async function songIsStored(
  sessionId: string,
): Promise<boolean | undefined> {
  try {
    const rows = await getLocalDatabase().readByIndexStrict<UvrSessionRecord>(
      SESSIONS,
      'appSessionId',
      sessionId,
    )
    return rows.length > 0
  } catch {
    return undefined
  }
}

/**
 * Whether nothing of a song is left but what a split may have written: no row
 * in the library and none of the song's own audio. Deleting a song takes both
 * at once, and a song whose row could not be written still has its audio.
 * Throws when the database cannot say.
 */
async function songIsGoneStrict(sessionId: string): Promise<boolean> {
  const db = getLocalDatabase()
  const rows = await db.readByIndexStrict<UvrSessionRecord>(
    SESSIONS,
    'appSessionId',
    sessionId,
  )
  if (rows.length > 0) return false
  for (const type of NOT_FROM_A_SPLIT) {
    const own = await db.countByCompoundIndexStrict(
      BLOBS,
      '[sessionId+stemType]',
      [sessionId, type],
    )
    if (own > 0) return false
  }
  return true
}

/** The same, for a caller that then does nothing for the song: false when
 *  the database cannot say. */
export async function songIsGone(sessionId: string): Promise<boolean> {
  try {
    return await songIsGoneStrict(sessionId)
  } catch {
    return false
  }
}

/**
 * Delete the parts of songs that were deleted while they were being split,
 * and say how many rows went.
 *
 * Three things have to hold for a song's id, or nothing of it is touched: the
 * library has no such song, none of the song's own audio is stored under it
 * (an import keeps its audio before the song's row), and every row says that
 * a split wrote it, which no other writer does. Read and deleted in one
 * transaction, so a song that arrives meanwhile is either seen or waits.
 */
export async function clearPartsOfDeletedSongs(): Promise<number> {
  const db = getLocalDatabase()
  try {
    // The songs' ids alone: a row can hold a whole recording, and only rows
    // of a song that is gone are read, further down.
    const withAudio = await db.uniqueIndexKeysStrict(BLOBS, 'sessionId')
    if (withAudio.length === 0) return 0
    const songs = new Set(
      (await db.readAllStrict<UvrSessionRecord>(SESSIONS)).map(
        (song) => song.appSessionId,
      ),
    )
    let cleared = 0
    for (const id of withAudio) {
      if (songs.has(id)) continue
      cleared += await db.transaction(async () => {
        if (!(await songIsGoneStrict(id))) return 0
        const parts = await db.readByIndexStrict<UvrStemBlob>(
          BLOBS,
          'sessionId',
          id,
        )
        const fromASplit = (part: UvrStemBlob): boolean =>
          part.derivedFrom === 'instrumental' && part.producedBy !== undefined
        if (!parts.every(fromASplit)) return 0
        for (const part of parts) await db.deleteByIdStrict(BLOBS, part.id)
        return parts.length
      })
    }
    return cleared
  } catch (error) {
    // Nothing is owed to anybody here: the next visit tries again.
    console.warn('[split-parts] leftovers stay for now:', error)
    return 0
  }
}

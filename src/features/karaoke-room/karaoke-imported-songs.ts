// ============================================================
// The singer's own songs on this phone, counted and removed together
// ============================================================
//
// Settings, Karaoke ("Songs on this phone") and Storage ("Imported songs")
// both say how many there are and how much of the phone they take, and both
// remove them all (plan S8 §9, §10). A song here is what the room's library
// lists as the singer's own. The examples are part of the app and stay.
//
// A native build without Import keeps both for the songs a phone holds from
// a build with it: the owner decided that such songs keep their count,
// their size and their Remove there. It removes them through the session
// store alone, so the import's queue stays out of that build.
//
// The size is the voice and the music, as each was recorded when it was
// saved (session-size.ts reads no audio). The original a song was separated
// from is not counted: it leaves the phone once the song is ready
// (karaoke-import-queue.ts), and the singer still has it in Files.

import { KARAOKE_IMPORT } from '@/lib/native-build'
import { sessionSize } from '@/lib/session-size'
import { deleteUvrSession, getAllUvrSessionsReactive } from '@/stores/uvr-store'
import { removeImportedSong } from './karaoke-import-queue'
import { roomLibrary } from './karaoke-room-library'

export interface ImportedSongs {
  readonly count: number
  /** Their voice and music, in bytes. Null when a song's size was never
   *  recorded: a smaller total would read as the true one. */
  readonly bytes: number | null
}

const ownIds = (): string[] =>
  roomLibrary()
    .filter((song) => song.kind === 'yours')
    .map((song) => song.sessionId)

/** The singer's own songs on this phone. Reactive. */
export function importedSongs(): ImportedSongs {
  const ids = new Set(ownIds())
  let bytes: number | null = 0
  for (const session of getAllUvrSessionsReactive()) {
    if (!ids.has(session.sessionId)) continue
    const size = sessionSize(session)
    bytes = bytes === null || !size.complete ? null : bytes + size.stemBytes
  }
  return { count: ids.size, bytes }
}

/**
 * Remove one of them from this phone: its voice, its music and its row.
 * Through the import's queue where songs can be imported, which takes its
 * New dot with it; else through the session store alone, a plain
 * conditional on the constant, so the queue stays out of that build.
 * Resolves to whether it went.
 */
export async function removeOwnSong(sessionId: string): Promise<boolean> {
  return KARAOKE_IMPORT
    ? removeImportedSong(sessionId)
    : deleteUvrSession(sessionId)
}

/**
 * Remove every one of them: its voice, its music and its row. One at a time,
 * as the studio removes one. Resolves to how many could not be removed,
 * which are still here.
 */
export async function removeAllImportedSongs(): Promise<number> {
  let stuck = 0
  for (const id of ownIds()) {
    if (!(await removeOwnSong(id))) stuck += 1
  }
  return stuck
}

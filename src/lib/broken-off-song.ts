// ============================================================
// Broken-off song: a first own song that a reload ended
// ============================================================
//
// A song split on the device lives in its page: reload it, close it or walk
// away, and the work is gone. The file is still there, kept as the split
// began, so the song can be started again without picking it again.
//
// A page that opens marks every running on-device song as broken off
// (cleanupStaleUvrSessions), and cannot tell one that a reload ended from one
// that another tab is working on. The tab at work therefore holds a lock in
// the song's name, which the browser lets go of with the tab.

import { isExampleSession } from '@/lib/example-session'
import type { UvrSession } from '@/stores/uvr-store'

/** The reason the session store gives such a song. */
export const BROKEN_OFF_MESSAGE =
  'Session interrupted by page reload or closure.'

/**
 * The newest song a reload broke off, or null. Only for somebody without a
 * song of their own here: whoever has one finds the rest in the library.
 */
export function brokenOffSong(
  sessions: readonly UvrSession[],
): UvrSession | null {
  const own = sessions.filter((session) => !isExampleSession(session))
  if (own.some((session) => session.status === 'completed')) return null
  return own
    .filter(
      (session) =>
        (session.status === 'error' && session.error === BROKEN_OFF_MESSAGE) ||
        // Ended while its parts were being saved.
        (session.status === 'interrupted' &&
          session.processingMode === 'local'),
    )
    .reduce<UvrSession | null>(
      (newest, session) =>
        newest === null || session.createdAt > newest.createdAt
          ? session
          : newest,
      null,
    )
}

const lockName = (sessionId: string): string => `mp:split:${sessionId}`

/** The browser's locks; none outside a secure page, or in an older browser. */
const pageLocks = (): LockManager | undefined =>
  typeof navigator === 'undefined'
    ? undefined
    : (navigator as { locks?: LockManager }).locks

/**
 * Runs `split` while holding the song's lock, so that other tabs see it. The
 * lock only tells: where another tab has it, the split runs all the same and
 * never waits for it.
 */
export async function holdSplitLock<T>(
  sessionId: string,
  split: () => Promise<T>,
  locks: LockManager | undefined = pageLocks(),
): Promise<T> {
  if (locks === undefined) return split()
  return (await locks.request(
    lockName(sessionId),
    { ifAvailable: true },
    split,
  )) as T
}

/** Whether a tab, this one included, is splitting the song right now. */
export async function splitIsRunning(
  sessionId: string,
  locks: LockManager | undefined = pageLocks(),
): Promise<boolean> {
  if (locks === undefined) return false
  const { held } = await locks.query()
  return held?.some((lock) => lock.name === lockName(sessionId)) ?? false
}

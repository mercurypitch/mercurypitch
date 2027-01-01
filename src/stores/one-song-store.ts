// ============================================================
// One song: whether this device has been through it
// ============================================================
//
// The last part of the first visit (features/onboarding/one-song) is shown by
// itself once, ever. What is kept is how it ended and in which room, because
// "Not now" leaves one small way back on Home, the chip that says "Play one
// song", until it is taken or closed. Nothing else asks again.
//
// On this device alone (`mp.`, which settings sync leaves out): another
// device of the same person has an account by then, and an account never gets
// One song by itself.

import { createPersistedSignal } from '@/lib/storage'

export const ONE_SONG_KEY = 'mp.one_song.v1'

/**
 * - `shown`: it came up, and the page was closed on it.
 * - `later`: "Not now". Home keeps the way back.
 * - `over`: played to the end, or the way back was closed.
 */
export type OneSongEnd = 'shown' | 'later' | 'over'

export interface OneSongRecord {
  end: OneSongEnd
  /** The room it was left in, by its name there. */
  room?: string
}

const isRecord = (value: unknown): value is OneSongRecord | null => {
  if (value === null) return true
  if (typeof value !== 'object') return false
  const { end, room } = value as Partial<OneSongRecord>
  return (
    (end === 'shown' || end === 'later' || end === 'over') &&
    (room === undefined || typeof room === 'string')
  )
}

const [oneSongRecord, setOneSongRecord] =
  createPersistedSignal<OneSongRecord | null>(ONE_SONG_KEY, null, {
    validator: isRecord,
  })

export { oneSongRecord }

/** Keep how One song ended, and where. */
export function keepOneSong(end: OneSongEnd, room?: string): void {
  setOneSongRecord(room === undefined ? { end } : { end, room })
}

/** The visitor said "Not now", and the way back is still there. */
export const oneSongWaits = (): boolean => oneSongRecord()?.end === 'later'

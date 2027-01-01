// ============================================================
// Song in work: whether a song is still being split, and what ending it costs
// ============================================================

import { IS_NATIVE_BUILD } from '@/lib/native-build'
import type { UvrSession } from '@/stores/uvr-store'

// A session is 'idle' between its creation and the splitter taking it, so
// "in work" means that it has not reached an end.
const ENDED: readonly string[] = [
  'completed',
  'error',
  'cancelled',
  'interrupted',
]

export const songInWork = (song: UvrSession): boolean =>
  !ENDED.includes(song.status)

/**
 * Whether ending the song now would lose its credit: our server gives it back
 * while the song waits for its turn, and keeps it once the work has begun
 * (runpod-bridge.ts). The app has songs of a subscription, and no credits.
 */
export const creditAtStake = (song: UvrSession | null | undefined): boolean =>
  !IS_NATIVE_BUILD &&
  song != null &&
  songInWork(song) &&
  song.processingMode === 'server' &&
  (song.apiSessionId ?? '') !== '' &&
  song.phase !== 'queued'

import { getOriginalFileBlob } from '@/db/services/uvr-service'
import { KARAOKE_SONG_CARD } from '@/lib/karaoke-song-card.messages'
import { KARAOKE_STUDIO_CLOUD } from '@/lib/karaoke-studio.cloud.messages'
import { IS_NATIVE_BUILD, KARAOKE_IMPORT } from '@/lib/native-build'
import type { UvrStatus } from '@/types/uvr'

export type RecoveryAvailability = 'checking' | 'available' | 'unavailable'

export interface RecoveryCopy {
  title: string
  description: string
}

/** The web's, where a song is uploaded. The app imports a song and sends it
 *  from there; it uploads nothing. */
const CHECKING_COPY: RecoveryCopy = {
  title: 'Checking original upload',
  description: 'Confirming this song is still available on this device.',
}

/**
 * True in a build with no way to finish a song left unfinished: a native
 * build without Cloud. A retry there goes through the Karaoke room's queue
 * (karaoke-import-queue.ts, retryImport), which sends the song to the
 * server, and that is Cloud's. A phone separates nothing itself. Read at
 * call time, as a plain conditional on the constants, which that build
 * folds.
 */
function finishesNoSong(): boolean {
  return IS_NATIVE_BUILD && !KARAOKE_IMPORT
}

/**
 * What the card of a cancelled or interrupted song says of its original:
 * still looking, kept, or gone. Where no song can be finished the answer is
 * 'unavailable' at once, whether or not the original is kept: there is
 * nothing to look for, and the card's icon, its class and its copy say the
 * same as its missing button.
 */
export function recoveryAvailabilityOf(
  loading: boolean,
  retained: boolean,
): RecoveryAvailability {
  if (finishesNoSong()) return 'unavailable'
  if (loading) return 'checking'
  return retained ? 'available' : 'unavailable'
}

/**
 * The status line of an interrupted song with no error of its own. Where no
 * song can be finished it asks for no retry, as its card offers none. The
 * constants are tested here, not through finishesNoSong, and below as well:
 * only a test in the body itself keeps Cloud's messages out of a build
 * without Cloud (CONVENTIONS.md section 9).
 */
export function interruptedLine(): string {
  return IS_NATIVE_BUILD && !KARAOKE_IMPORT
    ? KARAOKE_SONG_CARD.interrupted
    : KARAOKE_STUDIO_CLOUD.interrupted
}

export function getRecoveryCopy(
  availability: RecoveryAvailability,
): RecoveryCopy {
  // The card of a song an earlier build left unfinished, in a native build
  // without Cloud: it has no way to process the song again or to send it
  // again, so it offers only the delete, looks for no original, and its
  // bundle carries none of the lines below.
  if (IS_NATIVE_BUILD && !KARAOKE_IMPORT) {
    return {
      title: KARAOKE_SONG_CARD.notFinished,
      description: KARAOKE_SONG_CARD.deleteCard,
    }
  }
  if (availability === 'checking') {
    return IS_NATIVE_BUILD
      ? {
          title: KARAOKE_STUDIO_CLOUD.looking,
          description: KARAOKE_STUDIO_CLOUD.lookingText,
        }
      : CHECKING_COPY
  }
  if (availability === 'available') {
    return {
      title: KARAOKE_STUDIO_CLOUD.kept,
      description: KARAOKE_STUDIO_CLOUD.keptText,
    }
  }
  return IS_NATIVE_BUILD
    ? {
        title: KARAOKE_STUDIO_CLOUD.gone,
        description: KARAOKE_STUDIO_CLOUD.goneText,
      }
    : {
        title: 'Original upload unavailable',
        description: 'Delete this card or upload the song again.',
      }
}

export async function loadRetainedOriginalSong(
  sessionId: string,
  loadOriginal: typeof getOriginalFileBlob = getOriginalFileBlob,
): Promise<boolean> {
  return (await loadOriginal(sessionId)) !== null
}

// MONEY. What trying a server song again does on the web: fetching a paid one
// is free, and separating it again costs, longer songs more.
export const FETCH_STEMS_LABEL = 'Fetch my stems (free)'
export function separateAgainLabel(cost: number | undefined): string {
  if (cost === undefined) return 'Separate again'
  return `Separate again (from ${cost} credit${cost === 1 ? '' : 's'})`
}

export function canRetryUvrSession(
  status: UvrStatus | undefined,
  hasOriginalMetadata: boolean,
  recoveryAvailability: RecoveryAvailability,
  hasRetryHandler: boolean,
): boolean {
  if (!hasRetryHandler) return false
  if (finishesNoSong()) return false
  if (status === 'error') return hasOriginalMetadata
  return (
    (status === 'cancelled' || status === 'interrupted') &&
    recoveryAvailability === 'available'
  )
}

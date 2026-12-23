// The one way UI code deletes a UVR session. The store cannot show UI,
// so the warning REQ-DRV-021 requires lives here — in one place, not
// copy-pasted into every component with a delete button.

import { KARAOKE_SONG_CARD } from '@/lib/karaoke-song-card.messages'
import { showNotification } from '@/stores/notifications-store'
import { deleteUvrSession } from '@/stores/uvr-store'

/**
 * Warn when a delete did not land whole: the song it was can come back. For
 * a screen that removes a song through its own queue as well (the Karaoke
 * room's list), which the store's answer reaches by another way.
 */
export function warnUnlessDeleted(gone: boolean): void {
  if (!gone) showNotification(KARAOKE_SONG_CARD.notFullyDeleted, 'error')
}

/**
 * Delete a session and warn when the durable cascade did not land — a
 * delete the person watched succeed must not silently un-happen on the
 * next reload. Resolves with the store's answer for callers that care.
 */
export function deleteUvrSessionWithWarning(
  sessionId: string,
): Promise<boolean> {
  return deleteUvrSession(sessionId).then((gone) => {
    warnUnlessDeleted(gone)
    return gone
  })
}

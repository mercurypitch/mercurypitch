// ============================================================
// Whether a new best reached this device's storage, and the notice if not
// ============================================================
//
// A best lives in a persisted signal: with the storage full the room shows
// it and the next start has lost it. The stores that keep bests ask here
// right after they write one, so that no exercise calls a best new that was
// not kept, and every one says so in the same words.

import { untrack } from 'solid-js'
import { APP_NOTICES } from '@/lib/app-notices.messages'
import { persistedWriteRefused } from '@/lib/storage'
import { showNotification } from './notifications-store'

/** True when the best just written under `key` was kept; says so if not. */
export function bestWasKept(key: string): boolean {
  if (!untrack(() => persistedWriteRefused(key))) return true
  showNotification(APP_NOTICES.bestNotSaved, 'warning', {
    channel: 'best-not-saved',
  })
  return false
}

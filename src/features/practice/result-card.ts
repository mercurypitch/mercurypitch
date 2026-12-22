// ============================================================
// A run's result as its card shows it
// ============================================================
//
// A run leaves its result whether or not a card draws it: the setting for the
// card is off until a singer turns it on, and the app draws none, for its
// rooms say how a take went in a sheet of their own. So whoever asks whether a
// card is up (Escape, voice control's "close this", a prompt that waits behind
// one) asks here and not for the result: with the setting off, the first
// Escape after a run closed a result nobody saw, and "close this" said it had
// closed something.

import type { Accessor } from 'solid-js'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { showPracticeResultPopup } from '@/stores/settings-store'

/** The result while its card is on screen, and null while none can be. */
export function shownOnCard<T>(result: Accessor<T | null>): Accessor<T | null> {
  return () => (!IS_NATIVE_BUILD && showPracticeResultPopup() ? result() : null)
}

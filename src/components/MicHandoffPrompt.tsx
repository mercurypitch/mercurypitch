// ============================================================
// MicHandoffPrompt — "your mic is open in another tab"
// ============================================================
//
// The one thing a blocked singer needs is not an error, it is a button. When
// the cross-tab lock (@/lib/mic-lock) refuses an acquire because another
// MercuryPitch tab holds the device, this offers to move it here: the other
// tab is asked to let go, and this one takes over.
//
// Mounted once, near the app root. It is invisible until a mic start is
// actually blocked, so there is nothing to gate it on.

import type { Component } from 'solid-js'
import { createSignal, Show } from 'solid-js'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { micManager } from '@/lib/mic-manager'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import { micBlockedBy, setMicBlockedBy } from '@/stores/mic-store'
import { showNotification } from '@/stores/notifications-store'
import { ConfirmDialog } from './ConfirmDialog'
import { Mic } from './icons'
import { MIC_HANDOFF, MIC_HANDOFF_ENGLISH } from './mic-handoff.messages'

/** The words, or the phone app's, which are in English still. */
const words = (): Pick<
  typeof MIC_HANDOFF_ENGLISH,
  'title' | 'held' | 'useHere' | 'moved' | 'noAnswer'
> => (IS_NATIVE_BUILD ? MIC_HANDOFF_ENGLISH : MIC_HANDOFF)
const heldByTab = (): string =>
  IS_NATIVE_BUILD
    ? MIC_HANDOFF_ENGLISH.heldByTab
    : MIC_HANDOFF.heldByTab(slots('tab'))

export const MicHandoffPrompt: Component = () => {
  const [busy, setBusy] = createSignal(false)

  const takeOver = async (): Promise<void> => {
    setBusy(true)
    try {
      const won = await micManager.takeOverFromOtherTab()
      if (won) {
        setMicBlockedBy(null)
        showNotification(words().moved, 'success')
      } else {
        // The holder never answered — frozen rather than closed. Opening the
        // device anyway would put two live handles on it, which is the exact
        // thing the lock exists to prevent.
        showNotification(words().noAnswer, 'error')
      }
    } finally {
      setBusy(false)
    }
  }

  /**
   * The holder's document title, when it says something this tab's title does
   * not. Two tabs sitting on the default title would just repeat it back, and
   * a name that matches nothing in the tab strip is worse than no name.
   */
  const holderName = (label: string): string | null => {
    if (label === '' || label === document.title) return null
    return label
  }

  return (
    <Show when={micBlockedBy()}>
      {(holder) => (
        <ConfirmDialog
          open
          title={words().title}
          message={
            <Show when={holderName(holder().label)} fallback={words().held}>
              {(name) => (
                <>
                  {withSlots(heldByTab(), {
                    tab: () => <strong>{name()}</strong>,
                  })}
                </>
              )}
            </Show>
          }
          confirmLabel={words().useHere}
          confirmIcon={<Mic />}
          busy={busy()}
          onConfirm={() => void takeOver()}
          onCancel={() => setMicBlockedBy(null)}
        />
      )}
    </Show>
  )
}

export default MicHandoffPrompt

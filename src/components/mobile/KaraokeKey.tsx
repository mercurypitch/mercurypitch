// ============================================================
// KaraokeKey: the song's key, as the stage's sheets draw it
// ============================================================
//
// The stepper, "Find my key", and what it last said. An upright phone has it
// in More, since the plus stands where the key's button was; a phone on its
// side, a computer and a television open it from that button, in a sheet of
// its own.

import { Show } from 'solid-js'
import type { KeyShiftBinding } from '@/components/key-shift/KeyShiftControl'
import { KeyShiftControl } from '@/components/key-shift/KeyShiftControl'
import styles from './KaraokeKey.module.css'

interface KaraokeKeyProps {
  binding: KeyShiftBinding
  /** A line under it, while the key can change. */
  note?: string
}

export function KaraokeKey(props: KaraokeKeyProps) {
  return (
    <div class={styles.body}>
      <KeyShiftControl
        value={props.binding.value()}
        onChange={props.binding.onChange}
        keyLabel={props.binding.keyLabel()}
        suggestion={props.binding.suggestion()}
        onFindKey={props.binding.onFindKey}
        disabledReason={props.binding.disabledReason()}
        size="touch"
      />
      <p
        class={styles.status}
        role="status"
        data-tone={props.binding.notice?.()?.tone}
      >
        {props.binding.notice?.()?.message ?? ''}
      </p>
      <Show when={props.binding.disabledReason() ?? props.note}>
        {(note) => <p class={styles.note}>{note()}</p>}
      </Show>
    </div>
  )
}

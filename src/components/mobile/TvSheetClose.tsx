// ============================================================
// TvSheetClose: a sheet's Close, on a television alone
// ============================================================
//
// A sheet closes by its grabber, by a tap beside it or with Escape, and a TV's
// remote has none of the three. Its Back key leaves the whole stage. So a sheet
// that a TV can open starts with this; everywhere else it draws nothing.

import type { Component } from 'solid-js'
import { Show } from 'solid-js'
import { isTvDevice } from '@/lib/device-tier'
import { KARAOKE_SCORE } from '@/lib/karaoke-score.messages'
import styles from './TvSheetClose.module.css'

export const TvSheetClose: Component<{ close: () => void }> = (props) => (
  <Show when={isTvDevice()}>
    <div class={styles.bar}>
      <button type="button" class={styles.close} onClick={() => props.close()}>
        {KARAOKE_SCORE.close}
      </button>
    </div>
  </Show>
)

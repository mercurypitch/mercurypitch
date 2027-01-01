// ============================================================
// NoticeSlot: the box under a screen's name that a message goes into
// ============================================================
//
// Empty and of no height until the native shell draws a message in it
// (notice-slots.ts says which screen's slot is asked). It is the live region
// too: it stands there before the message does, so a screen reader hears
// the message arrive.
//
// Only the native app draws it: on the website it is nothing. The stylesheet
// is the app's (notice-line.css); a screen whose own sheet is a module passes
// its class.

import type { Component } from 'solid-js'
import { createEffect, onCleanup } from 'solid-js'
import { IS_NATIVE_BUILD } from '@/lib/native-build'
import type { NoticeLevel } from '@/stores/notice-slots'
import { registerNoticeSlot } from '@/stores/notice-slots'

export interface NoticeSlotProps {
  /** The layer the screen is drawn in. */
  level: NoticeLevel
  class?: string
  /** Whether it takes messages now. Absent means yes. */
  open?: boolean
}

export const NoticeSlot: Component<NoticeSlotProps> = (props) => {
  let slot: HTMLDivElement | undefined
  createEffect(() => {
    if (props.open === false || slot === undefined) return
    onCleanup(registerNoticeSlot(slot, props.level))
  })
  return IS_NATIVE_BUILD ? (
    <div
      ref={slot}
      class={`mp-notice-slot ${props.class ?? ''}`.trimEnd()}
      role="status"
      aria-atomic="true"
      data-notice-slot={props.level}
    />
  ) : null
}

// ============================================================
// Notice slots: where the app's messages go on the screen now showing
// ============================================================
//
// In the native app a message is a line of text under the page's name
// (owner, 1 January 2027: D-127, B). Every page, room and sheet that can be
// on top keeps a slot there (NoticeSlot.tsx), a box of no height until a
// message stands in it, and registers it here. The shell draws the message
// into the slot of whatever is on top (the app's NoticeHost.tsx), in the
// flow of that screen, so it takes its own room and lies over nothing.
//
// Which one is on top is the order the screens are stacked in: a tab's page,
// a room over that tab, a screen the shell pushed, the onboarding, a sheet.
// Among slots of one level the one that came last is on top, as the sheet
// opened last is. One that leaves hands the message to the one under it.
//
// The web draws its messages as toasts and mounts no slot.

import { createMemo, createRoot, createSignal } from 'solid-js'

/** The layers a screen can be drawn in, from the bottom up. */
const LEVELS = ['tab', 'over-tab', 'pushed', 'onboarding', 'sheet'] as const

export type NoticeLevel = (typeof LEVELS)[number]

export interface NoticePlace {
  readonly element: HTMLElement
  readonly level: NoticeLevel
}

const [slots, setSlots] = createSignal<readonly NoticePlace[]>([])

/** The slot of the screen on top, or null where no screen has one. */
export const noticeSlot = createRoot(() => {
  const onTop = createMemo<NoticePlace | null>(() => {
    let top: NoticePlace | null = null
    for (const slot of slots()) {
      if (
        top === null ||
        LEVELS.indexOf(slot.level) >= LEVELS.indexOf(top.level)
      )
        top = slot
    }
    return top
  })
  return onTop
})

/** Offer `element` for the app's messages until the returned release. */
export function registerNoticeSlot(
  element: HTMLElement,
  level: NoticeLevel,
): () => void {
  const slot: NoticePlace = { element, level }
  setSlots((list) => [...list, slot])
  return () => {
    setSlots((list) => list.filter((other) => other !== slot))
  }
}

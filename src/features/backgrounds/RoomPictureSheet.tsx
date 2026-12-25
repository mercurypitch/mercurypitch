// ============================================================
// A room's picture, chosen from the chip in its header (S8 §2, R5)
// ============================================================
//
// The room header's chip names the room; tapping it opens this: the rooms'
// own picker, embedded, over the surface the room draws. In the app the free
// rooms are packaged and a supporter's come from the server. What the sheet
// is called and says is the room's.

import type { Component } from 'solid-js'
import { createSignal, onCleanup } from 'solid-js'
import { Sheet } from '@/components/mobile/Sheet'
import sheet from '@/components/room-stage/room-sheet.module.css'
import { RoomSheetHead } from '@/components/room-stage/RoomSheet'
import type { BackgroundSurfaceController } from '@/lib/backgrounds/background-surface'
import { PremiumBackgroundPicker } from './PremiumBackgroundPicker'

export interface RoomPictureSheetProps {
  isOpen: boolean
  close: () => void
  background: BackgroundSurfaceController
  /** The sheet's accessible name. */
  label: string
  title: string
  caption: string
  /** What a screen reader is told once a picture is chosen. */
  picked: (room: string) => string
  testId?: string
}

/** How long a chosen-picture announcement stays in the live region. */
const ANNOUNCE_MS = 1800

export const RoomPictureSheet: Component<RoomPictureSheetProps> = (props) => {
  // A card changes a picture and nothing else on screen moves, so a screen
  // reader is told what was chosen, as the Sing room's picker says it.
  const [announcement, setAnnouncement] = createSignal('')
  let timer: number | null = null
  const announce = (message: string): void => {
    if (timer !== null) window.clearTimeout(timer)
    setAnnouncement(message)
    timer = window.setTimeout(() => {
      setAnnouncement('')
      timer = null
    }, ANNOUNCE_MS)
  }
  onCleanup(() => {
    if (timer !== null) window.clearTimeout(timer)
  })

  return (
    <Sheet
      isOpen={props.isOpen}
      close={() => props.close()}
      ariaLabel={props.label}
      snap="tall"
    >
      <div class={sheet.sheet} data-testid={props.testId}>
        <RoomSheetHead title={props.title} />
        <p class={sheet.groupNote}>{props.caption}</p>

        <PremiumBackgroundPicker
          controller={props.background}
          embedded
          onSelect={(option) => {
            const accepted = props.background.select(option.id)
            if (accepted) announce(props.picked(option.label))
            return accepted
          }}
        />

        <p class={sheet.srOnly} role="status" aria-live="polite">
          {announcement()}
        </p>
      </div>
    </Sheet>
  )
}

// ============================================================
// RoomTop: what a room that registered its controls has over its stage
// ============================================================
//
// Its header, and the place a message has there.

import type { Component } from 'solid-js'
import { NoticeSlot } from '@/components/notice-pill/NoticeSlot'
import type { NativeRunControls } from '@/stores/native-shell-store'
import { controlsHidden } from './controls-hider'
import { RoomHeader } from './RoomHeader'
import { roomHeaderVisible } from './run-shell-store'
import { performBack, shellBackHost } from './shell-navigation'

interface RoomTopProps {
  readonly controls: NativeRunControls
}

export const RoomTop: Component<RoomTopProps> = (props) => (
  <>
    <RoomHeader
      title={() => props.controls.roomLabel}
      chipIcon={props.controls.chipIcon}
      chipLabel={props.controls.chipLabel}
      visible={roomHeaderVisible}
      controlsHidden={controlsHidden}
      onBack={() => {
        performBack(shellBackHost())
      }}
      onGear={props.controls.openOptions}
      gearLabel={props.controls.optionsLabel}
      pinned={props.controls.pinnedToggle}
      // The chip is a button only where the room answers for one: the shell
      // owns no picker of its own (R5).
      onChip={props.controls.openRoomPicker}
    />
    {/* Beside the header, not in it: the header is gone while a take runs,
        and a message still has its place. */}
    <NoticeSlot
      level="tab"
      class="mp-notice-slot--room mp-notice-slot--art mp-dark-stage"
    />
  </>
)

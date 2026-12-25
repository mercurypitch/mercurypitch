// ============================================================
// The Karaoke room's picture, chosen from the chip (plan S8 §2, R5)
// ============================================================
//
// Every room's picture sheet (RoomPictureSheet.tsx) over the karaoke
// surface's own controller, in the Karaoke room's words. In the app the free
// rooms are the Broadway Theater (the room's default), the Mercury Theatre
// and Tokyo Cyber, all packaged; a supporter's rooms come from the server.

import type { Component } from 'solid-js'
import { RoomPictureSheet } from '@/features/backgrounds/RoomPictureSheet'
import type { BackgroundSurfaceController } from '@/lib/backgrounds/background-surface'
import { deviceNoun } from '@/lib/device-noun'
import { KARAOKE_ROOM } from './karaoke-room.messages'

interface KaraokeRoomPickerProps {
  isOpen: boolean
  close: () => void
  background: BackgroundSurfaceController
}

export const KaraokeRoomPicker: Component<KaraokeRoomPickerProps> = (props) => (
  <RoomPictureSheet
    isOpen={props.isOpen}
    close={() => props.close()}
    background={props.background}
    label={KARAOKE_ROOM.pickerSheet}
    title={KARAOKE_ROOM.yourRoom}
    caption={KARAOKE_ROOM.pickerCaption(deviceNoun())}
    picked={(room) => KARAOKE_ROOM.picked({ room })}
    testId="karaoke-room-picker"
  />
)

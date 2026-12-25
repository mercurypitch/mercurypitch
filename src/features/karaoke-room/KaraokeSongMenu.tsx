// ============================================================
// A song of the singer's own, its menu: Remove from this phone
// ============================================================
//
// Plan S8 §3, §6.4: each of the singer's own songs in the library sheet has
// one menu item, which removes it from this phone. Every build that lists
// such a song keeps it, a build without Cloud among them: a phone can hold
// songs a build with Cloud made, and the owner decided that they keep their
// Remove there. So the menu lives outside the Stage 2 modules, and the
// sheet asks first and says how a song is removed (KaraokeLibrarySheet.tsx).

import type { Component } from 'solid-js'
import { RoomSongMenu } from '@/components/room-stage/RoomSongMenu'
import { deviceNoun } from '@/lib/device-noun'
import { KARAOKE_ROOM } from './karaoke-room.messages'
import type { RoomSong } from './karaoke-room-library'

export interface OwnSongMenuProps {
  song: RoomSong
  open: boolean
  onToggle: () => void
  onClose: () => void
  /** Remove was pressed. */
  onRemove: () => void
}

/** A song of the singer's own, its menu: one item, which removes it. */
export const OwnSongMenu: Component<OwnSongMenuProps> = (props) => (
  <RoomSongMenu
    name={props.song.title}
    moreLabel={KARAOKE_ROOM.moreFor({ title: props.song.title })}
    removeLabel={KARAOKE_ROOM.removeFrom(deviceNoun())}
    open={props.open}
    onToggle={() => props.onToggle()}
    onClose={() => props.onClose()}
    onRemove={() => props.onRemove()}
  />
)

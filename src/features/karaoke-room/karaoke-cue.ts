// One song on the Karaoke room's stage (KaraokeRoomStage.tsx).

import type { GuideLevel } from '@/components/stem-mixer-hosting'
import type { RoomSong, RoomStems } from './karaoke-room-library'

/** One song put on the stage. A new cue is a new mixer. */
export interface Cue {
  readonly key: number
  readonly song: RoomSong
  readonly stems: RoomStems
  readonly autoPlay: boolean
  readonly seekSec: number | undefined
  /** The guide vocal to put back once the mixer is up, or null. */
  readonly guide: GuideLevel | null
  /** The song the room opened with; see `KaraokeStageHosting.arriving`. */
  readonly arriving: boolean
}

/** How a song is put there. */
export interface CueOptions {
  readonly autoPlay: boolean
  readonly seekSec?: number
  readonly guide?: GuideLevel | null
  readonly arriving?: boolean
}

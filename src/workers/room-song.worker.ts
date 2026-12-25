// ============================================================
// Room song Worker: one file read for the Piano or Guitar room
// ============================================================
//
// The file crosses into the Worker unread, so neither its bytes nor the tab
// reader ever weigh on the thread that draws (song-file.ts).

import type { SongFile, SongFileProblem, } from '@/features/instrument-rooms/reading/song-file'
import { readSongFile, SongFileError, } from '@/features/instrument-rooms/reading/song-file'
import type { SongRoom } from '@/lib/room-songs/room-song'

export interface RoomSongRequest {
  readonly room: SongRoom
  readonly file: File
}

export type RoomSongAnswer =
  | { readonly read: SongFile }
  | { readonly problem: SongFileProblem }

self.onmessage = (event: MessageEvent<RoomSongRequest>) => {
  const { room, file } = event.data
  void readSongFile(room, file).then(
    (read) => {
      self.postMessage({ read } satisfies RoomSongAnswer)
    },
    (error: unknown) => {
      const problem: SongFileProblem =
        error instanceof SongFileError ? error.problem : { why: 'damaged' }
      self.postMessage({ problem } satisfies RoomSongAnswer)
    },
  )
}

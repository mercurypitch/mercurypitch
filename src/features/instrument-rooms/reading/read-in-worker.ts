// ============================================================
// Reading a song file off the thread that draws
// ============================================================
//
// One Worker for one file. However it ends, by an answer, a crash, a stop or
// the clock, the promise settles once and the Worker is gone.

import type { SongRoom } from '@/lib/room-songs/room-song'
import type { RoomSongAnswer, RoomSongRequest, } from '@/workers/room-song.worker'
import type { SongFile, SongFileProblem } from './song-file'
import { refusal, SongFileError } from './song-file'

/** Sixty times what the largest tab tried took on a desktop. */
export const READ_TIMEOUT_MS = 12_000

export interface ReadOptions {
  readonly signal?: AbortSignal
  readonly createWorker?: () => Worker
}

const createRoomSongWorker = (): Worker =>
  new Worker(new URL('../../../workers/room-song.worker.ts', import.meta.url), {
    type: 'module',
  })

/** Rejects with a SongFileError, or with an AbortError when stopped. */
export function readInWorker(
  room: SongRoom,
  file: File,
  options: ReadOptions = {},
): Promise<SongFile> {
  const refused = refusal(room, file)
  if (refused !== null) return Promise.reject(new SongFileError(refused))
  const { signal, createWorker = createRoomSongWorker } = options

  return new Promise((resolve, reject) => {
    const stopped = (): void => {
      end(() => reject(new DOMException('Stopped', 'AbortError')))
    }
    if (signal?.aborted === true) {
      reject(new DOMException('Stopped', 'AbortError'))
      return
    }
    const worker = createWorker()
    const fail = (problem: SongFileProblem): void => {
      end(() => reject(new SongFileError(problem)))
    }
    const timer = setTimeout(() => fail({ why: 'too-slow' }), READ_TIMEOUT_MS)
    let ended = false
    const end = (settle: () => void): void => {
      if (ended) return
      ended = true
      clearTimeout(timer)
      signal?.removeEventListener('abort', stopped)
      worker.terminate()
      settle()
    }
    signal?.addEventListener('abort', stopped)
    worker.onmessage = (event: MessageEvent<RoomSongAnswer>) => {
      const answer = event.data
      if ('read' in answer) end(() => resolve(answer.read))
      else fail(answer.problem)
    }
    worker.onerror = () => fail({ why: 'damaged' })
    worker.postMessage({ room, file } satisfies RoomSongRequest)
  })
}

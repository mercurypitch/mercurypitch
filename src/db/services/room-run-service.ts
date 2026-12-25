// ============================================================
// The Piano and Guitar rooms' finished runs, on this phone
// ============================================================
//
// They go with their song (room-song-service.ts deletes them) and with the
// phone's data; nothing sends them anywhere. A run that cannot be kept is
// still shown: only the next one has nothing to be held against.

import type { DexieAdapter } from '@/db/adapters/dexie-adapter'
import { durableWrite } from '@/db/durable-write'
import type { RoomRunRecord } from '@/db/entities'
import { getLocalDatabase } from '@/db/local-database'
import type { RoomRunFacts } from '@/lib/room-songs/room-run'
import { readRoomRun } from '@/lib/room-songs/room-run'

const RUNS = 'roomRuns'

export interface RoomRunService {
  /** The song's runs in this lane; none where they cannot be read. */
  earlier(songId: string, lane: string): Promise<RoomRunFacts[]>
  /** Whether the run was kept. */
  keep(songId: string, run: RoomRunFacts): Promise<boolean>
}

export interface RoomRunServiceDependencies {
  readonly database: () => DexieAdapter
  readonly newId: () => string
}

export function createRoomRunService(
  dependencies: RoomRunServiceDependencies = {
    database: getLocalDatabase,
    newId: () => globalThis.crypto.randomUUID(),
  },
): RoomRunService {
  const { database, newId } = dependencies
  return {
    async earlier(songId, lane) {
      try {
        const rows = await database().readByIndexStrict<RoomRunRecord>(
          RUNS,
          'songId',
          songId,
        )
        return rows
          .filter((row) => row.lane === lane)
          .map((row) => readRoomRun(row.run))
          .filter((run): run is RoomRunFacts => run !== null)
      } catch {
        return []
      }
    },
    async keep(songId, run) {
      const db = database()
      const done = await durableWrite('keep a room run', () =>
        db.addStrict(RUNS, {
          id: newId(),
          createdAt: run.endedAt,
          updatedAt: run.endedAt,
          songId,
          lane: run.lane,
          endedAt: run.endedAt,
          run,
        } satisfies RoomRunRecord<RoomRunFacts>),
      )
      return done.ok
    },
  }
}

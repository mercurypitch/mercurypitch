// ============================================================
// Dexie (IndexedDB) Adapter
// ============================================================

import type { Table, UpdateSpec } from 'dexie'
import DexieDB from 'dexie'
import type { DatabaseAdapter, DbEntity, QueryOptions, Repository, } from '@/db/types'
import { installDatabaseLifecycle } from '../database-lifecycle'

// ── Schema definitions ──────────────────────────────────────────
// Store schema format: primaryKey, index1, index2, ...
// Primary key is always 'id' (string UUID, not auto-incremented).

const STORE_SCHEMAS: Record<string, string> = {
  userProfiles: 'id',
  sessionRecords: 'id, userId, endedAt',
  challengeDefinitions: 'id, category, sortOrder',
  challengeProgress: 'id, userId, challengeId',
  badgeDefinitions: 'id, category, tier, sortOrder',
  userBadges: 'id, userId, badgeId',
  achievements: 'id, sortOrder',
  userAchievements: 'id, userId, achievementId',
  leaderboardEntries: 'id, userId, category, period',
  sharedMelodies: 'id, userId, melodyId',
  sharedSessions: 'id, userId, sessionId',
  featureFlags: 'id, &key',
  userSettings: 'id, userId, key',
  uvrSessions: 'id, appSessionId, userId, status, fileHash, createdAt',
  uvrStemBlobs: 'id, sessionId, stemType, createdAt',
  uvrStemFingerprints: 'id, sessionId, createdAt',
  uvrSessionLyrics: 'id, sessionId',
  offlinePitchAnalysis: 'id, fileHash',
  whisperTranscriptions: 'id, sessionId',
  sessionGroups: 'id',
}

// ── DexieDatabase class ─────────────────────────────────────────

/** The one on-device database name — shared with the factory reset, which
 *  deletes it by name after closing every connection. */
export const MERCURY_PITCH_DB_NAME = 'MercuryPitchDB'

class DexieDatabase extends DexieDB {
  // Dynamic table access — tables are created via schema definition
  // and accessed through the base Dexie.table() method.

  constructor() {
    super(MERCURY_PITCH_DB_NAME)
    this.version(1).stores(STORE_SCHEMAS)
    // v2: follows (Friends leaderboard). Incremental — existing local
    // DBs upgrade in place.
    this.version(2).stores({ follows: 'id, userId, followedUserId' })
    // v3: karaokePlaylists (Karaoke playlist mode). Incremental.
    this.version(3).stores({ karaokePlaylists: 'id' })
    // v4: userSurveyResponses (onboarding survey). Incremental.
    this.version(4).stores({ userSurveyResponses: 'id, userId' })
    // v5: local Zen singing takes. Pitch traces stay in IndexedDB and are
    // intentionally absent from the cloud entity allowlist.
    this.version(5).stores({
      zenTakes:
        'id, mode, takeNumber, exerciseId, exerciseVersion, completedAt',
    })
    // v6 reconciles two histories that both shipped in preview builds: main's
    // exact session-and-stem index and Hear Yourself's metadata/audio stores.
    // Keep this union registered so a v6 voice preview does not lose its rows
    // while passing through the v7 upgrade below.
    this.version(6).stores({
      uvrStemBlobs: 'id, sessionId, stemType, createdAt, [sessionId+stemType]',
      voiceTakes: 'id, createdAt, capturedAt, source, comparisonKey',
      voiceTakeAudio: 'id, &takeId',
    })
    // v7 likewise preserves main's local Piano stores and the voice-preview
    // contour store. All remain local-only and absent from CLOUD_ENTITIES.
    this.version(7).stores({
      pianoProjects: 'id, updatedAt, sourceKind, sourceHash',
      pianoProjectMigrations: 'id, &migrationKey, completedAt',
      voiceTakeContours: 'id, &takeId',
    })
    // v8: song manifests — the library list, without any audio.
    //
    // A CLOUD entity, so the hybrid adapter never routes it here. The
    // store exists for the local-only configuration (no VITE_API_BASE_URL,
    // i.e. `pnpm dev` on its own), where this adapter answers every
    // entity and the absence of a table is a thrown query rather than an
    // empty list. See docs/plans/device-sync.md.
    this.version(8).stores({
      songManifests: 'id, userId, fileHash, [userId+fileHash], updatedAt',
    })
    // v9 reconciles both schemas that reached browsers at v8: main's synced
    // song manifest and the Hear Yourself preview's local voice stores. The
    // complete union preserves either history while adding whichever stores
    // that browser has not seen yet.
    this.version(9).stores({
      uvrStemBlobs: 'id, sessionId, stemType, createdAt, [sessionId+stemType]',
      pianoProjects: 'id, updatedAt, sourceKind, sourceHash',
      pianoProjectMigrations: 'id, &migrationKey, completedAt',
      songManifests: 'id, userId, fileHash, [userId+fileHash], updatedAt',
      voiceTakes: 'id, createdAt, capturedAt, source, comparisonKey',
      voiceTakeAudio: 'id, &takeId',
      voiceTakeContours: 'id, &takeId',
    })
    // v10: selecting the newest durable UVR stem must not materialize every
    // historical duplicate blob first. The trailing timestamp keeps the
    // lookup cursor-ordered while preserving the existing exact-kind index.
    this.version(10).stores({
      uvrStemBlobs:
        'id, sessionId, stemType, createdAt, [sessionId+stemType], [sessionId+stemType+createdAt]',
    })
    // v11: portable Drum Night projects and scalar-only completed take
    // summaries. Both remain device-local and absent from CLOUD_ENTITIES.
    this.version(11).stores({
      drumProjects: 'id, updatedAt, sourceKind, sourceRef',
      drumTakeSummaries: 'id, projectId, completedAt, [projectId+completedAt]',
    })
    // v12: explicit guitar recording drafts, complete evidence and immutable
    // accepted practice revisions. Device-only; never cloud entities.
    this.version(12).stores({
      guitarRecordings: 'id, updatedAt, state, takeId',
      guitarRecordingChunks: 'id, recordingId, &[recordingId+sequence]',
      guitarPracticeScores: 'id, recordingId, updatedAt',
      guitarScoreAttachments: 'id, scoreId, backingId',
    })
    // v13: Studio owns its project documents and immutable source audio.
    // Summaries and metadata never materialize blobs. All stores stay local.
    this.version(13).stores({
      studioProjects: 'id, updatedAt',
      studioProjectSummaries: 'id, updatedAt',
      studioAssets: 'id, projectId, [projectId+sha256]',
      studioAssetBlobs: 'id, projectId, assetId, &[assetId+kind]',
      studioEditorLeases: 'id, ownerId, expiresAt',
    })
    // v14: a Studio take journaled in one-second rows while it records and
    // removed once the take is stored, so a closed tab leaves it to be kept
    // on the next visit. Device-only; never cloud entities.
    this.version(14).stores({
      studioTakeJournals: 'id, projectId',
      studioTakeChunks: 'id, takeId, projectId',
    })
    // v15: the notes a Studio MIDI lane's player played into a take, kept
    // by the take's id beside its audio for a later notes viewer, and gone
    // with it. Device-only; never cloud entities, never in the song.
    this.version(15).stores({
      studioTakeNotes: 'id, projectId',
    })
    // v16: a Studio MIDI take's notes live in its song now, so the v15 store
    // goes, rows and all. A song stepped up from an older schema version
    // keeps its stored record here first, by song and version, so a bad
    // migration can be undone. Device-only; never cloud entities.
    this.version(16).stores({
      studioTakeNotes: null,
      studioProjectSnapshots: 'id, projectId',
    })
    // v17: the songs of the phone's Piano and Guitar rooms in one store, the
    // songs already taken over from the Guitar page's list, and the finished
    // runs. Device-only; never cloud entities.
    this.version(17).stores({
      roomSongs: 'id, room, &[room+sourceKey]',
      roomSongsTaken: 'id',
      roomRuns: 'id, songId, [songId+lane+endedAt]',
    })
    // Two tabs on one origin disagree about the schema after every deploy that
    // raises it. Dexie's own defaults yield and then let this tab reopen at the
    // old version, which deadlocks the upgrading tab rather than delaying it.
    // See database-lifecycle.ts for the measurement that showed it.
    installDatabaseLifecycle(this)
  }
}

// ── DexieRepository implementation ──────────────────────────────

class DexieRepository<T extends DbEntity> implements Repository<T> {
  constructor(private table: Table<T, string>) {}

  async findById(id: string): Promise<T | null> {
    return (await this.table.get(id)) ?? null
  }

  async findAll(opts?: QueryOptions<T>): Promise<T[]> {
    try {
      // 1. Determine if we can use an index for the WHERE clause
      let collection: DexieDB.Collection<T, string> | null = null
      let usedWhereIndex = false
      const whereEntries = opts?.where
        ? Object.entries(opts.where).filter(
            ([_, v]) => v !== undefined && v !== null,
          )
        : []

      if (whereEntries.length > 0) {
        // Find an indexed key to use for the initial query
        const indexes = this.table.schema.indexes.map((idx) => idx.name)
        const primKey = this.table.schema.primKey.name
        const bestEntry = whereEntries.find(
          ([k]) => indexes.includes(k) || k === primKey,
        )

        if (bestEntry) {
          usedWhereIndex = true
          const [indexedKey, indexedValue] = bestEntry
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          collection = this.table.where(indexedKey).equals(indexedValue as any)

          // Apply remaining filters in-memory (JS filter)
          const remaining = whereEntries.filter(([k]) => k !== indexedKey)
          if (remaining.length > 0) {
            collection = collection.filter((item: T) => {
              return remaining.every(
                ([k, v]) => (item as Record<string, unknown>)[k] === v,
              )
            })
          }
        }
      }

      // 2. If no indexed WHERE clause, try to use orderBy index, or fallback to full table
      if (!collection) {
        const orderField = opts?.orderBy as string | undefined
        const indexes = this.table.schema.indexes.map((idx) => idx.name)
        const primKey = this.table.schema.primKey.name
        const orderByIsIndexed =
          orderField !== undefined &&
          (indexes.includes(orderField) || orderField === primKey)

        if (orderByIsIndexed) {
          // Use orderBy index to avoid in-memory sorting later
          const orderCol = this.table.orderBy(orderField)
          collection = opts?.orderDir === 'desc' ? orderCol.reverse() : orderCol

          // Apply all filters in-memory
          if (whereEntries.length > 0) {
            collection = collection.filter((item: T) => {
              return whereEntries.every(
                ([k, v]) => (item as Record<string, unknown>)[k] === v,
              )
            })
          }
        } else {
          // Full table scan — sort in-memory later (step 4)
          collection = this.table.toCollection()
          if (whereEntries.length > 0) {
            collection = collection.filter((item: T) => {
              return whereEntries.every(
                ([k, v]) => (item as Record<string, unknown>)[k] === v,
              )
            })
          }
        }
      }

      // 3. Fetch results
      let result = await collection.toArray()

      // 4. In-memory sorting (needed when orderBy field is not indexed,
      //    or when we used a WHERE index so results aren't ordered yet)
      if (opts?.orderBy !== undefined && !usedWhereIndex) {
        // Check if orderBy was handled by Dexie (indexed orderBy without WHERE index)
        const orderField = opts.orderBy as string
        const indexes = this.table.schema.indexes.map((idx) => idx.name)
        const primKey = this.table.schema.primKey.name
        const wasHandledByIndex =
          indexes.includes(orderField) || orderField === primKey
        if (!wasHandledByIndex) {
          const orderCol = opts.orderBy as keyof T
          const dir = opts.orderDir === 'desc' ? -1 : 1
          result.sort((a, b) => {
            const valA = a[orderCol]
            const valB = b[orderCol]
            if (valA < valB) return -1 * dir
            if (valA > valB) return 1 * dir
            return 0
          })
        }
      }
      if (opts?.orderBy !== undefined && usedWhereIndex) {
        // We used a WHERE index, so results are NOT ordered by opts.orderBy yet.
        const orderCol = opts.orderBy as keyof T
        const dir = opts.orderDir === 'desc' ? -1 : 1
        result.sort((a, b) => {
          const valA = a[orderCol]
          const valB = b[orderCol]
          if (valA < valB) return -1 * dir
          if (valA > valB) return 1 * dir
          return 0
        })
      }

      // 5. Apply offset and limit in-memory
      if (opts?.offset !== undefined) {
        result = result.slice(opts.offset)
      }
      if (opts?.limit !== undefined) {
        result = result.slice(0, opts.limit)
      }

      return result
    } catch (err) {
      console.warn(
        `[DexieAdapter] findAll failed for "${this.table.name}":`,
        err,
      )
      if (opts?.throwOnError === true) throw err
      return []
    }
  }

  async create(entity: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T> {
    const now = new Date().toISOString()
    const full = {
      ...entity,
      id: window.crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    } as unknown as T
    await this.table.add(full)
    return full
  }

  async update(
    id: string,
    patch: Partial<Omit<T, 'id' | 'createdAt'>>,
  ): Promise<T> {
    const now = new Date().toISOString()
    // Dexie's field-level update is atomic. A read-merge-put sequence can lose
    // a concurrent patch to a different field on the same local record.
    const changed = await this.table.update(id, {
      ...patch,
      updatedAt: now,
    } as UpdateSpec<T>)
    if (changed === 0) {
      throw new Error(`Entity not found in ${this.table.name}: ${id}`)
    }
    const updated = await this.table.get(id)
    if (updated === undefined) {
      throw new Error(`Entity disappeared from ${this.table.name}: ${id}`)
    }
    return updated
  }

  async delete(id: string): Promise<void> {
    await this.table.delete(id)
  }

  async count(opts?: QueryOptions<T>): Promise<number> {
    if (opts?.where) {
      const results = await this.findAll(opts)
      return results.length
    }
    return this.table.count()
  }
}

// ── DexieAdapter ────────────────────────────────────────────────

export class DexieAdapter implements DatabaseAdapter {
  readonly schemaVersion = 1
  private db: DexieDatabase
  private repositories = new Map<string, Repository<DbEntity>>()

  constructor() {
    this.db = new DexieDatabase()
    // Pre-warm all repositories
    for (const name of Object.keys(STORE_SCHEMAS)) {
      this.getRepository(name)
    }
  }

  getRepository<T extends DbEntity>(entityName: string): Repository<T> {
    const existing = this.repositories.get(entityName)
    if (existing) return existing as Repository<T>

    // Access the table dynamically — Dexie tables are available
    // on the instance by name after the schema is defined.
    const table = this.db.table<T, string>(entityName)
    const repo = new DexieRepository<T>(table)
    this.repositories.set(entityName, repo as Repository<DbEntity>)
    return repo
  }

  /**
   * Failure-bearing local read for lightweight standalone consumers. The
   * generic repository intentionally degrades failed reads to an empty list;
   * this strict path lets a room distinguish "empty" from "unavailable".
   */
  readAllStrict<T extends DbEntity>(entityName: string): Promise<T[]> {
    return this.db.table<T, string>(entityName).toArray()
  }

  /** Strict primary-key read that distinguishes missing rows from DB errors. */
  readByIdStrict<T extends DbEntity>(
    entityName: string,
    id: string,
  ): Promise<T | undefined> {
    return this.db.table<T, string>(entityName).get(id)
  }

  /** Strict indexed read that preserves IndexedDB failures for the caller. */
  readByIndexStrict<T extends DbEntity>(
    entityName: string,
    indexName: string,
    value: string | number,
  ): Promise<T[]> {
    return this.db
      .table<T, string>(entityName)
      .where(indexName)
      .equals(value)
      .toArray()
  }

  /** Every value an index holds, once each, read from its keys alone. */
  async uniqueIndexKeysStrict(
    entityName: string,
    indexName: string,
  ): Promise<string[]> {
    return (await this.db
      .table(entityName)
      .orderBy(indexName)
      .uniqueKeys()) as string[]
  }

  /** Count an exact compound-index match without materializing blob values. */
  countByCompoundIndexStrict(
    entityName: string,
    indexName: string,
    value: readonly (string | number)[],
  ): Promise<number> {
    return this.db
      .table(entityName)
      .where(indexName)
      .equals([...value])
      .count()
  }

  /** Read exact compound-index matches while preserving IndexedDB failures. */
  readByCompoundIndexStrict<T extends DbEntity>(
    entityName: string,
    indexName: string,
    value: readonly (string | number)[],
  ): Promise<T[]> {
    return this.db
      .table<T, string>(entityName)
      .where(indexName)
      .equals([...value])
      .toArray()
  }

  /** Read only the newest value under a compound prefix. */
  readLatestByCompoundPrefixStrict<T extends DbEntity>(
    entityName: string,
    indexName: string,
    prefix: readonly (string | number)[],
  ): Promise<T | undefined> {
    return this.db
      .table<T, string>(entityName)
      .where(indexName)
      .between(
        [...prefix, DexieDB.minKey],
        [...prefix, DexieDB.maxKey],
        true,
        true,
      )
      .reverse()
      .first()
  }

  /** Add a caller-owned local row and preserve uniqueness failures. */
  async addStrict<T extends DbEntity>(
    entityName: string,
    entity: T,
  ): Promise<T> {
    await this.db.table<T, string>(entityName).add(entity)
    return entity
  }

  /** Insert or replace a caller-owned local row without rewriting identity. */
  async putStrict<T extends DbEntity>(
    entityName: string,
    entity: T,
  ): Promise<T> {
    await this.db.table<T, string>(entityName).put(entity)
    return entity
  }

  /** Delete one local row while preserving IndexedDB failures for the caller. */
  deleteByIdStrict(entityName: string, id: string): Promise<void> {
    return this.db.table(entityName).delete(id)
  }

  /** Delete every row matching an index value by key alone. The rows'
   *  values are never read, which is the point for stores whose rows are
   *  whole recordings. */
  async deleteByIndexStrict(
    entityName: string,
    indexName: string,
    value: string | number,
  ): Promise<void> {
    await this.db.table(entityName).where(indexName).equals(value).delete()
  }

  /** Clear one local store while preserving transaction and failure semantics. */
  clearStrict(entityName: string): Promise<void> {
    return this.db.table(entityName).clear()
  }

  async transaction<R>(fn: (db: DatabaseAdapter) => Promise<R>): Promise<R> {
    // Dexie.transaction()'s scope-callback type (TXWithTables<this>) maps
    // over every member of whatever class it's called on, and — a known
    // Dexie+TypeScript limitation with subclassed databases — resolving
    // that across its 1-5-table-plus-array overload set can blow TS's
    // instantiation-depth limit depending incidentally on exactly which
    // other methods exist on the subclass. The callback below ignores its
    // argument, so none of that per-table typing is actually needed; the
    // `any` here is a narrow, deliberate escape from that overload
    // resolution, not a loss of real type safety (the outer generic still
    // types the return value).
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = this.db as any
    return db.transaction('rw', db.tables, async () => {
      return fn(this)
    }) as Promise<R>
  }

  async destroy(): Promise<void> {
    this.repositories.clear()
    await this.db.delete()
  }

  close(): void {
    this.repositories.clear()
    // Dexie's close is synchronous and idempotent; the connection reopens
    // lazily if the adapter is used again.
    this.db.close()
  }
}

// Type re-exports for convenience
export type { DexieDatabase, DexieRepository }

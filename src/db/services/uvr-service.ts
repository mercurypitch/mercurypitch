// ============================================================
// UVR Service — DB-backed UVR session & stem blob operations
// ============================================================

import { getDb } from '@/db'
import type { DurableWriteResult } from '@/db/durable-write'
import { durableWrite, isQuotaError } from '@/db/durable-write'
import type { OfflinePitchAnalysisRecord, SessionGroupRecord, UvrSessionLyrics, UvrSessionRecord, UvrStemBlob, UvrStemFingerprint, UvrStemType, WhisperTranscriptionRecord, } from '@/db/entities'
import { getUserId } from '@/db/seed'
import { queueStemRowBlobMigration } from '@/db/services/uvr-stem-migration'
import { stemDataBlob, stemDataBytes, stemDataFile, stemHeaderBytes, } from '@/db/stem-blob-data'
import type { DatabaseAdapter } from '@/db/types'
import { IS_DEV } from '@/lib/defaults'
import { wavDurationSeconds } from '@/lib/wav-meta'

interface LocalTransactionAdapter extends DatabaseAdapter {
  transactionLocal: DatabaseAdapter['transaction']
}

function supportsLocalTransactions(
  db: DatabaseAdapter,
): db is LocalTransactionAdapter {
  return (
    typeof (db as Partial<LocalTransactionAdapter>).transactionLocal ===
    'function'
  )
}

interface IndexCountAdapter extends DatabaseAdapter {
  countByCompoundIndexStrict: (
    entityName: string,
    indexName: string,
    value: readonly (string | number)[],
  ) => Promise<number>
}

function supportsIndexCounts(db: DatabaseAdapter): db is IndexCountAdapter {
  return (
    typeof (db as Partial<IndexCountAdapter>).countByCompoundIndexStrict ===
    'function'
  )
}

// ── Stem Blob Operations ─────────────────────────────────────────

/** Raw write — throws on failure. Callers pick the wrapper that fits:
 *  saveStemBlob (never throws) for non-critical paths, or saveStemBlobDurable
 *  (retries + reports) for the paid stem/original data that must not be lost. */
async function writeStemBlob(
  sessionId: string,
  stemType: UvrStemType,
  blob: Blob,
  fileName: string,
  meta?: StemBlobMeta,
): Promise<string> {
  const db = await getDb()
  const repo = db.getRepository<UvrStemBlob>('uvrStemBlobs')
  const row = {
    sessionId,
    stemType,
    mimeType:
      blob.type || (fileName.endsWith('.mp3') ? 'audio/mpeg' : 'audio/wav'),
    size: blob.size,
    fileName,
    ...meta,
  }
  // Store the Blob itself: IndexedDB keeps the bytes in blob storage and
  // later reads hand back a lazy handle instead of a payload-sized copy.
  try {
    return (await repo.create({ ...row, data: blob })).id
  } catch (err) {
    if (isQuotaError(err)) throw err
    // A private window in Safari stores no Blob. It does store plain bytes,
    // the shape every row had before, which all readers still know
    // (stem-blob-data.ts). A song somebody paid for must not end here.
    const data = await stemDataBytes(blob)
    return (await repo.create({ ...row, data })).id
  }
}

/** Provenance for derived stems (the drums/bass/guitar/other parts). */
export interface StemBlobMeta {
  derivedFrom?: UvrStemType
  producedBy?: string
}

/** Best-effort save — logs and returns null on failure (never throws). */
export async function saveStemBlob(
  sessionId: string,
  stemType: UvrStemType,
  blob: Blob,
  fileName: string,
): Promise<string | null> {
  try {
    return await writeStemBlob(sessionId, stemType, blob, fileName)
  } catch (err) {
    // console.error (not dev-gated): a lost stem is a real, paid-for defect.
    console.error('[UvrService] saveStemBlob failed:', stemType, err)
    return null
  }
}

/** Durable save — awaited, retried once, returns a result the caller must act
 *  on (surface an error, fail the session) rather than silently losing audio. */
export function saveStemBlobDurable(
  sessionId: string,
  stemType: UvrStemType,
  blob: Blob,
  fileName: string,
  meta?: StemBlobMeta,
): Promise<DurableWriteResult<string>> {
  return durableWrite(`save ${stemType} stem`, () =>
    writeStemBlob(sessionId, stemType, blob, fileName, meta),
  )
}

/** Best-effort rollback of a partially saved stem row when a sibling stem fails. */
export async function deleteStemBlobById(id: string): Promise<void> {
  try {
    const db = await getDb()
    await db.getRepository<UvrStemBlob>('uvrStemBlobs').delete(id)
  } catch (err) {
    if (IS_DEV) console.warn('[UvrService] deleteStemBlobById failed:', err)
  }
}

/** Delete older stem blobs of the same stemType after a replacement row is durable. */
export async function deleteOtherStemBlobs(
  sessionId: string,
  stemType: UvrStemType,
  keepId: string,
): Promise<void> {
  const db = await getDb()
  const repo = db.getRepository<UvrStemBlob>('uvrStemBlobs')
  const existing = await repo.findAll({
    where: { sessionId, stemType },
    throwOnError: true,
  })
  for (const row of existing) {
    if (row.id !== keepId) await repo.delete(row.id)
  }
}

/** How many stem blobs exist for a session — used to reconcile a session whose
 *  completion persist may have failed, and to prune orphaned "completed" rows. */
export async function countStemBlobs(sessionId: string): Promise<number> {
  try {
    const db = await getDb()
    const repo = db.getRepository<UvrStemBlob>('uvrStemBlobs')
    const blobs = await repo.findAll({
      where: { sessionId },
      throwOnError: true,
    })
    return blobs.length
  } catch (err) {
    if (IS_DEV) console.warn('[UvrService] countStemBlobs failed:', err)
    return 0
  }
}

/**
 * Which stem types this session actually has on this device. The blob
 * table is the TRUTH for part stems: a full-band split writes its
 * drums/bass/guitar/piano blobs here and never touches the session's
 * stemMeta (which only ever describes the original separation) — so
 * anything asking "what else could we load?" must ask here.
 */
/** Strict stem inventory for archive/data-integrity work. Unlike the UI-safe
 * wrapper below, storage failures reject so callers cannot mistake an unread
 * database for a session with no stems. */
export async function listStemTypesStrict(
  sessionId: string,
): Promise<UvrStemType[]> {
  const db = await getDb()
  const repo = db.getRepository<UvrStemBlob>('uvrStemBlobs')
  const blobs = await repo.findAll({
    where: { sessionId },
    throwOnError: true,
  })
  return [...new Set(blobs.map((blob) => blob.stemType))]
}

export async function listStemTypes(sessionId: string): Promise<UvrStemType[]> {
  try {
    return await listStemTypesStrict(sessionId)
  } catch (err) {
    if (IS_DEV) console.warn('[UvrService] listStemTypes failed:', err)
    return []
  }
}

/** Whether a session has at least one playable stem (vocal or instrumental)
 *  persisted locally. The original blob alone doesn't make a session openable. */
export async function sessionHasPlayableStems(
  sessionId: string,
): Promise<boolean> {
  return (await sessionStemPresence(sessionId)) === 'present'
}

/** Present, absent, or "the read failed so we do not know". */
export type StemPresence = 'present' | 'absent' | 'unknown'

/**
 * Whether a session's separated stems are on disk.
 *
 * Three states, not two, and the third one matters: `unknown` means the read
 * itself failed (IndexedDB blocked or evicted, a stalled upgrade, Safari in
 * private mode), which is NOT the same answer as "this session has no stems".
 *
 * `sessionHasPlayableStems` collapses `unknown` to false, which is the safe
 * reading for callers that only decide whether to offer a resume. It is the
 * catastrophic reading for a caller that deletes on false — see
 * pruneOrphanedCompletedSessions, which would otherwise erase every paid,
 * completed separation in the library on one transient read error at startup.
 * Deleters must call this function and skip on `unknown`.
 */
export async function sessionStemPresence(
  sessionId: string,
): Promise<StemPresence> {
  try {
    const db = await getDb()
    // Existence is an index question. Reading the rows to answer it
    // materializes the session's multi-MB stem audio — and the boot
    // prune asks about every completed session in the library.
    if (supportsIndexCounts(db)) {
      const [vocals, instrumentals] = await Promise.all([
        db.countByCompoundIndexStrict('uvrStemBlobs', '[sessionId+stemType]', [
          sessionId,
          'vocal',
        ]),
        db.countByCompoundIndexStrict('uvrStemBlobs', '[sessionId+stemType]', [
          sessionId,
          'instrumental',
        ]),
      ])
      return vocals + instrumentals > 0 ? 'present' : 'absent'
    }
    // throwOnError matters: the generic findAll degrades a failed read to
    // an empty list, and to this check an empty list IS 'absent' — the
    // answer that authorises the boot prune to delete. A failure must
    // surface here so it can be reported as 'unknown' instead.
    const blobs = await db
      .getRepository<UvrStemBlob>('uvrStemBlobs')
      .findAll({ where: { sessionId }, throwOnError: true })
    return blobs.some(
      (b) => b.stemType === 'vocal' || b.stemType === 'instrumental',
    )
      ? 'present'
      : 'absent'
  } catch (err) {
    if (IS_DEV) console.warn('[UvrService] sessionStemPresence failed:', err)
    return 'unknown'
  }
}

export async function getStemBlobUrl(
  sessionId: string,
  stemType: UvrStemType,
): Promise<string | null> {
  try {
    const db = await getDb()
    const repo = db.getRepository<UvrStemBlob>('uvrStemBlobs')
    const results = await repo.findAll({
      where: { sessionId, stemType },
      orderBy: 'createdAt',
      orderDir: 'desc',
      limit: 1,
    })
    if (results.length === 0) return null
    const entry = results[0]
    queueStemRowBlobMigration(entry)
    return URL.createObjectURL(stemDataBlob(entry.data, entry.mimeType))
  } catch (err) {
    if (IS_DEV) console.warn('[UvrService] getStemBlobUrl failed:', err)
    return null
  }
}

/** A hydrated stem: playable object URL plus the display metadata the
 *  results cards show, from one IndexedDB read. Duration comes off the
 *  WAV header — no decode of the multi-MB payload. */
export interface StemBlobEntry {
  url: string
  size: number
  duration?: number
}

export async function getStemBlobEntry(
  sessionId: string,
  stemType: UvrStemType,
): Promise<StemBlobEntry | null> {
  try {
    const db = await getDb()
    const repo = db.getRepository<UvrStemBlob>('uvrStemBlobs')
    const results = await repo.findAll({
      where: { sessionId, stemType },
      orderBy: 'createdAt',
      orderDir: 'desc',
      limit: 1,
    })
    if (results.length === 0) return null
    const entry = results[0]
    queueStemRowBlobMigration(entry)
    return {
      url: URL.createObjectURL(stemDataBlob(entry.data, entry.mimeType)),
      size: entry.size,
      duration: wavDurationSeconds(
        await stemHeaderBytes(entry.data, 4096),
        entry.size,
      ),
    }
  } catch (err) {
    if (IS_DEV) console.warn('[UvrService] getStemBlobEntry failed:', err)
    return null
  }
}

/** Delete all stored blobs for a session's stem (used when replacing a stem). */
export async function deleteStemBlobs(
  sessionId: string,
  stemType: UvrStemType,
): Promise<void> {
  try {
    const db = await getDb()
    const repo = db.getRepository<UvrStemBlob>('uvrStemBlobs')
    const rows = await repo.findAll({ where: { sessionId, stemType } })
    for (const row of rows) await repo.delete(row.id)
  } catch (err) {
    if (IS_DEV) console.warn('[UvrService] deleteStemBlobs failed:', err)
  }
}

/** Read one stored stem while preserving storage failures for archive work. */
export async function getStemBlobStrict(
  sessionId: string,
  stemType: UvrStemType,
): Promise<Blob | null> {
  const db = await getDb()
  const repo = db.getRepository<UvrStemBlob>('uvrStemBlobs')
  const results = await repo.findAll({
    where: { sessionId, stemType } as Record<string, unknown>,
    orderBy: 'createdAt',
    orderDir: 'desc',
    limit: 1,
    throwOnError: true,
  })
  if (results.length === 0) return null
  const entry = results[0]
  queueStemRowBlobMigration(entry)
  return stemDataBlob(entry.data, entry.mimeType)
}

export async function getStemBlob(
  sessionId: string,
  stemType: UvrStemType,
): Promise<Blob | null> {
  try {
    return await getStemBlobStrict(sessionId, stemType)
  } catch (err) {
    if (IS_DEV) console.warn('[UvrService] getStemBlob failed:', err)
    return null
  }
}

/** Read the retained original while preserving storage failures for archives. */
export async function getOriginalFileBlobStrict(
  sessionId: string,
): Promise<File | null> {
  const db = await getDb()
  const repo = db.getRepository<UvrStemBlob>('uvrStemBlobs')

  const results = await repo.findAll({
    where: { sessionId, stemType: 'original' },
    orderBy: 'createdAt',
    orderDir: 'desc',
    limit: 1,
    throwOnError: true,
  })
  if (results.length === 0) return null
  const entry = results[0]
  queueStemRowBlobMigration(entry)
  return stemDataFile(entry.data, entry.fileName, entry.mimeType)
}

export async function getOriginalFileBlob(
  sessionId: string,
): Promise<File | null> {
  try {
    return await getOriginalFileBlobStrict(sessionId)
  } catch (err) {
    if (IS_DEV) console.warn('[UvrService] getOriginalFileBlob failed:', err)
    return null
  }
}

export async function hydrateStemUrls(
  sessionId: string,
): Promise<{ vocal?: string; instrumental?: string } | null> {
  try {
    const [vocalUrl, instrUrl] = await Promise.all([
      getStemBlobUrl(sessionId, 'vocal'),
      getStemBlobUrl(sessionId, 'instrumental'),
    ])
    if (vocalUrl === null && instrUrl === null) {
      return null
    }
    const result: { vocal?: string; instrumental?: string } = {}
    if (vocalUrl !== null) result.vocal = vocalUrl
    if (instrUrl !== null) result.instrumental = instrUrl
    return result
  } catch (err) {
    if (IS_DEV) console.warn('[UvrService] hydrateStemUrls failed:', err)
    return null
  }
}

// ── Stem Fingerprint Operations ─────────────────────────────────

import type { MelodyFingerprint } from '@/lib/shazam/types'

export async function saveStemFingerprintData(
  sessionId: string,
  fingerprint: MelodyFingerprint,
): Promise<boolean> {
  try {
    await saveStemFingerprintDataStrict(sessionId, fingerprint)
    return true
  } catch (err) {
    if (IS_DEV)
      console.warn('[UvrService] saveStemFingerprintData failed:', err)
    return false
  }
}

/** Persist a fingerprint while preserving failures for restorable archives. */
export async function saveStemFingerprintDataStrict(
  sessionId: string,
  fingerprint: MelodyFingerprint,
): Promise<void> {
  const db = await getDb()
  const repo = db.getRepository<UvrStemFingerprint>('uvrStemFingerprints')

  // Upsert as create-then-delete: write the new row first, and only prune the
  // old ones once it succeeds. Delete-then-create would wipe the existing
  // fingerprint if the create threw (quota, lock), losing recoverable data.
  const existing = await repo.findAll({
    where: { sessionId },
    throwOnError: true,
  })
  const created = await repo.create({
    sessionId,
    fingerprintJson: JSON.stringify(fingerprint),
  })
  for (const entry of existing) {
    if (entry.id !== created.id) await repo.delete(entry.id)
  }
}

export async function getStemFingerprintData(
  sessionId: string,
): Promise<MelodyFingerprint | null> {
  try {
    return await getStemFingerprintDataStrict(sessionId)
  } catch (err) {
    if (IS_DEV) console.warn('[UvrService] getStemFingerprintData failed:', err)
    return null
  }
}

/** Read a fingerprint while preserving storage and JSON failures for export. */
export async function getStemFingerprintDataStrict(
  sessionId: string,
): Promise<MelodyFingerprint | null> {
  const db = await getDb()
  const repo = db.getRepository<UvrStemFingerprint>('uvrStemFingerprints')
  const results = await repo.findAll({
    where: { sessionId },
    orderBy: 'createdAt',
    orderDir: 'desc',
    limit: 1,
    throwOnError: true,
  })
  if (results.length === 0) return null
  return JSON.parse(results[0].fingerprintJson) as MelodyFingerprint
}

export async function getAllStemFingerprintData(): Promise<
  MelodyFingerprint[]
> {
  try {
    const db = await getDb()
    const repo = db.getRepository<UvrStemFingerprint>('uvrStemFingerprints')
    const results = await repo.findAll({})
    return results.map((entry) =>
      JSON.parse(entry.fingerprintJson),
    ) as MelodyFingerprint[]
  } catch (err) {
    if (IS_DEV)
      console.warn('[UvrService] getAllStemFingerprintData failed:', err)
    return []
  }
}

export async function deleteStemFingerprintData(
  sessionId: string,
): Promise<void> {
  try {
    const db = await getDb()
    const repo = db.getRepository<UvrStemFingerprint>('uvrStemFingerprints')
    const existing = await repo.findAll({
      where: { sessionId },
    })
    for (const entry of existing) {
      await repo.delete(entry.id)
    }
  } catch (err) {
    if (IS_DEV)
      console.warn('[UvrService] deleteStemFingerprintData failed:', err)
  }
}

// ── Session Record Operations ────────────────────────────────────

export async function saveUvrSession(session: {
  sessionId: string
  status: string
  progress: number
  originalFileName: string
  originalFileSize: number
  originalFileType: string
  processingMode: string
  provider?: string
  numChunks?: number
  processingTime?: number
  error?: string
  fileHash?: string
  vocalStemId?: string
  instrumentalStemId?: string
  originalFileBlobId?: string
}): Promise<string | null> {
  try {
    const db = await getDb()
    const repo = db.getRepository<UvrSessionRecord>('uvrSessions')

    // Upsert: delete existing record for this session if present
    const existing = await repo.findAll({
      where: { appSessionId: session.sessionId },
      limit: 1,
    })
    if (existing.length > 0) {
      await repo.delete(existing[0].id)
    }

    const created = await repo.create({
      appSessionId: session.sessionId,
      userId: getUserId(),
      status: session.status,
      progress: session.progress,
      fileHash: session.fileHash,
      originalFileName: session.originalFileName,
      originalFileSize: session.originalFileSize,
      originalFileType: session.originalFileType,
      processingMode: session.processingMode,
      provider: session.provider,
      numChunks: session.numChunks,
      processingTime: session.processingTime,
      error: session.error,
      vocalStemId: session.vocalStemId,
      instrumentalStemId: session.instrumentalStemId,
      originalFileBlobId: session.originalFileBlobId,
    })
    return created.id
  } catch (err) {
    if (IS_DEV) console.warn('[UvrService] saveUvrSession failed:', err)
    return null
  }
}

export interface UvrSessionHashMatch {
  sessionId: string
  status: string
  processingMode: string
  apiSessionId?: string
}

export async function findSessionByFileHash(
  fileHash: string,
): Promise<UvrSessionHashMatch | null> {
  try {
    const db = await getDb()
    const repo = db.getRepository<UvrSessionRecord>('uvrSessions')
    const results = await repo.findAll({
      where: { fileHash },
    })
    if (results.length === 0) return null
    const newestFirst = [...results].sort((left, right) =>
      right.updatedAt.localeCompare(left.updatedAt),
    )
    const selected =
      newestFirst.find((record) => record.status === 'completed') ??
      newestFirst.find(
        (record) =>
          record.processingMode === 'server' &&
          record.apiSessionId !== undefined &&
          record.apiSessionId !== '' &&
          (record.status === 'processing' || record.status === 'finalizing'),
      ) ??
      // Paid for, and still to be collected (collectableJob in uvr-store).
      newestFirst.find(
        (record) =>
          record.processingMode === 'server' &&
          (record.apiSessionId ?? '') !== '' &&
          (record.status === 'error' || record.status === 'interrupted'),
      ) ??
      newestFirst[0]
    return {
      sessionId: selected.appSessionId,
      status: selected.status,
      processingMode: selected.processingMode,
      ...(selected.apiSessionId !== undefined
        ? { apiSessionId: selected.apiSessionId }
        : {}),
    }
  } catch (err) {
    if (IS_DEV) console.warn('[UvrService] findSessionByFileHash failed:', err)
    return null
  }
}

/**
 * Strict, transaction-backed deletion for an archive import that must be
 * rolled back completely. Every local row created or restored for the session
 * is removed in one transaction; unlike the ordinary UI deletion helpers,
 * failures reject so the importer cannot claim a rollback that did not land.
 */
export async function deleteImportedUvrSessionDataStrict(
  sessionId: string,
): Promise<void> {
  const db = await getDb()
  const deleteRecords = async (
    transactionDb: DatabaseAdapter,
  ): Promise<void> => {
    const blobRepo = transactionDb.getRepository<UvrStemBlob>('uvrStemBlobs')
    const fingerprintRepo = transactionDb.getRepository<UvrStemFingerprint>(
      'uvrStemFingerprints',
    )
    const lyricsRepo =
      transactionDb.getRepository<UvrSessionLyrics>('uvrSessionLyrics')
    const transcriptionRepo =
      transactionDb.getRepository<WhisperTranscriptionRecord>(
        'whisperTranscriptions',
      )
    const pitchRepo = transactionDb.getRepository<OfflinePitchAnalysisRecord>(
      'offlinePitchAnalysis',
    )
    const sessionRepo =
      transactionDb.getRepository<UvrSessionRecord>('uvrSessions')
    const groupRepo =
      transactionDb.getRepository<SessionGroupRecord>('sessionGroups')

    const blobs = await blobRepo.findAll({
      where: { sessionId },
      throwOnError: true,
    })
    for (const blob of blobs) await blobRepo.delete(blob.id)

    const fingerprints = await fingerprintRepo.findAll({
      where: { sessionId },
      throwOnError: true,
    })
    for (const fingerprint of fingerprints) {
      await fingerprintRepo.delete(fingerprint.id)
    }

    const lyrics = await lyricsRepo.findAll({
      where: { sessionId },
      throwOnError: true,
    })
    for (const entry of lyrics) await lyricsRepo.delete(entry.id)

    const transcriptions = await transcriptionRepo.findAll({
      where: { sessionId },
      throwOnError: true,
    })
    for (const transcription of transcriptions) {
      await transcriptionRepo.delete(transcription.id)
    }

    const pitchRecords = await pitchRepo.findAll({
      where: { fileHash: `session:${sessionId}` },
      throwOnError: true,
    })
    for (const pitch of pitchRecords) await pitchRepo.delete(pitch.id)

    const groups = await groupRepo.findAll({ throwOnError: true })
    for (const group of groups) {
      if (!group.sessionIds.includes(sessionId)) continue
      await groupRepo.update(group.id, {
        sessionIds: group.sessionIds.filter((id) => id !== sessionId),
      })
    }

    // Keep the canonical session row until every dependent row is gone. On an
    // adapter without transactions, a failure still leaves a visible record
    // that can be retried instead of an invisible orphaned payload.
    const sessions = await sessionRepo.findAll({
      where: { appSessionId: sessionId },
      throwOnError: true,
    })
    for (const session of sessions) await sessionRepo.delete(session.id)
  }

  if (supportsLocalTransactions(db)) {
    await db.transactionLocal(deleteRecords)
  } else {
    await db.transaction(deleteRecords)
  }
}

/**
 * Delete a session group and, optionally, every canonical member in one local
 * database transaction. Keeping the group record, sessions, blobs,
 * fingerprints, and lyrics in the same boundary prevents a reload from
 * exposing a partially deleted group after a storage failure.
 * Returns the ids of the songs it deleted, or null when nothing was.
 */
export async function deleteSessionGroupFromDb(
  groupId: string,
  sessionIds: string[],
  deleteSessions: boolean,
): Promise<string[] | null> {
  try {
    const db = await getDb()
    const deleteRecords = async (
      transactionDb: DatabaseAdapter,
    ): Promise<string[]> => {
      const groupRepo =
        transactionDb.getRepository<SessionGroupRecord>('sessionGroups')
      const sessionRepo =
        transactionDb.getRepository<UvrSessionRecord>('uvrSessions')

      if (!deleteSessions) {
        const records = await sessionRepo.findAll({
          where: { groupId } as Record<string, unknown>,
        })
        for (const record of records) {
          await sessionRepo.update(record.id, { groupId: undefined })
        }
        await groupRepo.delete(groupId)
        return []
      }

      const blobRepo = transactionDb.getRepository<UvrStemBlob>('uvrStemBlobs')
      const fingerprintRepo = transactionDb.getRepository<UvrStemFingerprint>(
        'uvrStemFingerprints',
      )
      const lyricsRepo =
        transactionDb.getRepository<UvrSessionLyrics>('uvrSessionLyrics')

      const canonicalSessionIds = new Set(sessionIds)
      const persistedMembers = await sessionRepo.findAll({
        where: { groupId } as Record<string, unknown>,
      })
      for (const member of persistedMembers) {
        canonicalSessionIds.add(member.appSessionId)
      }

      for (const sessionId of canonicalSessionIds) {
        const blobs = await blobRepo.findAll({
          where: { sessionId },
          throwOnError: true,
        })
        for (const blob of blobs) await blobRepo.delete(blob.id)

        const fingerprints = await fingerprintRepo.findAll({
          where: { sessionId },
        })
        for (const fingerprint of fingerprints) {
          await fingerprintRepo.delete(fingerprint.id)
        }

        const lyrics = await lyricsRepo.findAll({
          where: { sessionId },
          throwOnError: true,
        })
        for (const entry of lyrics) await lyricsRepo.delete(entry.id)

        const sessions = await sessionRepo.findAll({
          where: { appSessionId: sessionId },
        })
        for (const session of sessions) await sessionRepo.delete(session.id)
      }

      await groupRepo.delete(groupId)
      return [...canonicalSessionIds]
    }

    return supportsLocalTransactions(db)
      ? await db.transactionLocal(deleteRecords)
      : await db.transaction(deleteRecords)
  } catch (err) {
    console.error('[UvrService] deleteSessionGroupFromDb failed:', err)
    return null
  }
}

/**
 * Delete every song of the library with what belongs to it, and empty the
 * groups, in one transaction: a split that saves a part meanwhile is either
 * seen or waits. Returns the ids of the songs that are gone, none when the
 * database refused.
 */
export async function deleteAllUvrSessionsFromDb(): Promise<string[]> {
  try {
    const db = await getDb()
    const wipeAll = async (
      transactionDb: DatabaseAdapter,
    ): Promise<string[]> => {
      // Delete all stem blobs
      const blobRepo = transactionDb.getRepository<UvrStemBlob>('uvrStemBlobs')
      const blobs = await blobRepo.findAll({})
      for (const blob of blobs) {
        await blobRepo.delete(blob.id)
      }

      // Delete all stem fingerprints
      const fpRepo = transactionDb.getRepository<UvrStemFingerprint>(
        'uvrStemFingerprints',
      )
      const fpEntries = await fpRepo.findAll({})
      for (const entry of fpEntries) {
        await fpRepo.delete(entry.id)
      }

      // Delete each song's notes, with the edits made to them. A file analyzed
      // on its own keeps its rows in the same table (pitch-analysis-service.ts).
      const pitchRepo = transactionDb.getRepository<OfflinePitchAnalysisRecord>(
        'offlinePitchAnalysis',
      )
      const analyses = await pitchRepo.findAll({})
      for (const entry of analyses) {
        if (entry.fileHash.startsWith('session:')) {
          await pitchRepo.delete(entry.id)
        }
      }

      // Delete all session records
      const repo = transactionDb.getRepository<UvrSessionRecord>('uvrSessions')
      const existing = await repo.findAll({})
      for (const rec of existing) {
        await repo.delete(rec.id)
      }

      // Clear sessionIds from all groups
      const groupRepo =
        transactionDb.getRepository<SessionGroupRecord>('sessionGroups')
      const groups = await groupRepo.findAll({})
      for (const g of groups) {
        await groupRepo.update(g.id, {
          sessionIds: [],
        } as Partial<SessionGroupRecord>)
      }
      return [...new Set(existing.map((session) => session.appSessionId))]
    }

    return supportsLocalTransactions(db)
      ? await db.transactionLocal(wipeAll)
      : await db.transaction(wipeAll)
  } catch (err) {
    if (IS_DEV)
      console.warn('[UvrService] deleteAllUvrSessionsFromDb failed:', err)
    return []
  }
}

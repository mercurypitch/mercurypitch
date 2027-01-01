// ============================================================
// Stem-split deletion races: parts and rows cannot slip past a delete
// ============================================================
//
// Commit 0f7d5a9a4 added the main delete checks during stem split. These
// tests pin five remaining races where a song deleted while being split
// could still leave part blobs behind or resurrect its session row:
//   1. Delete racing with recordUvrSplitJobStarted after upload.
//   2. Delete right after attach finishes, before recordUvrSplitTime persists.
//   3. Delete between autoResumeStemSplits's check and attachToStemSplitJob's.
//   4. Download failure after some parts were already saved and song deleted.
//   5. Active poll stopped immediately when the song is deleted via uvr-store.

import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import 'fake-indexeddb/auto'
import type { UvrSessionRecord, UvrStemType } from '@/db/entities'
import { closeLocalDatabase, getLocalDatabase } from '@/db/local-database'
import { deleteImportedUvrSessionDataStrict, saveStemBlobDurable, } from '@/db/services/uvr-service'
import type { OutputFile } from '@/lib/uvr-api'

const api = vi.hoisted(() => ({
  processAudio: vi.fn(),
  pollForCompletion: vi.fn(),
  getOutputFile: vi.fn(),
  deleteSession: vi.fn(),
}))
vi.mock('@/lib/uvr-api', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...api,
}))

import { autoResumeStemSplits, startManagedStemSplit, } from '@/lib/uvr-auto-resume'
import { attachToStemSplitJob, isStemSplitActive, runStemSplit, StemSplitError, } from '@/lib/uvr-stem-split'
import { deleteAllUvrSessions, deleteUvrSession, getUvrSession, importUvrSessionDurable, initSessionStore, recordUvrSplitJobStarted, recordUvrSplitTime, uvrSessionsWipeSettled, } from '@/stores/uvr-store'

const PARTS = ['drums', 'bass', 'guitar', 'piano', 'other'] as const
const audio = (): Blob => new Blob(['audio'], { type: 'audio/wav' })

const stem = (id: string, type: UvrStemType) =>
  saveStemBlobDurable(id, type, audio(), `${type}.wav`)

async function kept(id: string): Promise<string[]> {
  const rows = await getLocalDatabase().readByIndexStrict<{
    id: string
    createdAt: string
    updatedAt: string
    stemType: string
  }>('uvrStemBlobs', 'sessionId', id)
  return rows.map((row) => row.stemType).sort()
}

const songRows = () =>
  getLocalDatabase().readAllStrict<UvrSessionRecord>('uvrSessions')

async function seedListedSong(id: string, name: string): Promise<void> {
  await initSessionStore()
  await stem(id, 'vocal')
  await stem(id, 'instrumental')
  await importUvrSessionDurable({
    sessionId: id,
    status: 'completed',
    progress: 100,
    createdAt: Date.now(),
    originalFile: { name, size: 64, mimeType: 'audio/wav' },
    processingMode: 'server',
  })
}

const settle = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 60))

beforeEach(async () => {
  vi.clearAllMocks()
  vi.restoreAllMocks()
  for (const store of ['uvrStemBlobs', 'uvrSessions']) {
    await getLocalDatabase().clearStrict(store)
  }
  api.processAudio.mockResolvedValue({ session_id: 'srv-1' })
  api.deleteSession.mockResolvedValue({ status: 'success', message: '' })
  api.getOutputFile.mockImplementation(() =>
    Promise.resolve({ ok: true, blob: () => Promise.resolve(audio()) }),
  )
  api.pollForCompletion.mockImplementation(
    async (
      _id: string,
      _onProgress: unknown,
      onComplete: (files: OutputFile[]) => Promise<void>,
    ) =>
      onComplete(
        PARTS.map((name) => ({ stem: name, filename: name, path: name })),
      ),
  )
})

afterAll(() => closeLocalDatabase())

describe('stem-split deletion races', () => {
  it('does not resurrect a deleted song when recordUvrSplitJobStarted lands after a cross-tab delete', async () => {
    await seedListedSong('race-start', 'Amber Tide.wav')
    // Another tab deletes the song before this tab persists splitApiSessionId.
    await deleteImportedUvrSessionDataStrict('race-start')

    await recordUvrSplitJobStarted('race-start', 'srv-late')

    expect(await songRows()).toEqual([])
    expect(await kept('race-start')).toEqual([])
  })

  it('does not resurrect a deleted song when recordUvrSplitTime lands after a cross-tab delete', async () => {
    await seedListedSong('race-time', 'Silver Harbor.wav')
    await deleteImportedUvrSessionDataStrict('race-time')

    await recordUvrSplitTime('race-time', 4200)

    expect(await songRows()).toEqual([])
    expect(await kept('race-time')).toEqual([])
  })

  it('keeps no parts if a song is deleted between autoResumeStemSplits and attachToStemSplitJob', async () => {
    await seedListedSong('race-resume', 'Cloud Echo.wav')
    await recordUvrSplitJobStarted('race-resume', 'srv-resume')

    // Intercept the first read inside autoResumeStemSplits so the song looks
    // present there, then delete it right before attachToStemSplitJob reads.
    const db = getLocalDatabase()
    const origRead = db.readByIndexStrict.bind(db)
    let readCount = 0
    vi.spyOn(db, 'readByIndexStrict').mockImplementation(
      async (entity, index, value) => {
        const result = await origRead(entity, index, value)
        if (entity === 'uvrSessions' && value === 'race-resume') {
          readCount++
          if (readCount === 1) {
            await deleteImportedUvrSessionDataStrict('race-resume')
          }
        }
        return result
      },
    )

    await autoResumeStemSplits()
    await settle()

    expect(await songRows()).toEqual([])
    expect(await kept('race-resume')).toEqual([])
    expect(api.getOutputFile).not.toHaveBeenCalled()
  })

  it('rolls back already-saved parts when a later part download fails after the song was deleted', async () => {
    await seedListedSong('race-partial', 'Velvet Dusk.wav')
    api.getOutputFile.mockImplementation(async (_id: string, name: string) => {
      if (name === 'guitar') {
        await deleteImportedUvrSessionDataStrict('race-partial')
        throw new DOMException('aborted', 'AbortError')
      }
      return { ok: true, blob: () => Promise.resolve(audio()) }
    })

    const ended = await runStemSplit('race-partial').catch((e: unknown) => e)

    expect(ended).toBeInstanceOf(StemSplitError)
    expect((ended as StemSplitError).songDeleted).toBe(true)
    expect((ended as StemSplitError).recoverable).toBe(false)
    expect(await kept('race-partial')).toEqual([])
    expect(api.deleteSession).toHaveBeenCalledWith('srv-1')
  })

  it('stops polling right away when the song is deleted while the server is still working', async () => {
    await seedListedSong('race-poll', 'Glass Lantern.wav')
    let aborted = false
    let markPollStarted!: () => void
    const pollStarted = new Promise<void>((resolve) => {
      markPollStarted = resolve
    })
    api.pollForCompletion.mockImplementation(
      (
        _id: string,
        _onProgress: unknown,
        _onComplete: unknown,
        _onError: unknown,
        _interval: number,
        signal?: AbortSignal,
      ) =>
        new Promise<void>((_resolve, reject) => {
          markPollStarted()
          signal?.addEventListener(
            'abort',
            () => {
              aborted = true
              reject(new DOMException('aborted', 'AbortError'))
            },
            { once: true },
          )
        }),
    )

    const splitting = startManagedStemSplit('race-poll').catch(
      (e: unknown) => e,
    )
    await pollStarted
    expect(isStemSplitActive('race-poll')).toBe(true)

    expect(await deleteUvrSession('race-poll')).toBe(true)

    const ended = await splitting
    expect(aborted).toBe(true)
    expect(ended).toBeInstanceOf(StemSplitError)
    expect((ended as StemSplitError).songDeleted).toBe(true)
    expect(isStemSplitActive('race-poll')).toBe(false)
    expect(getUvrSession('race-poll')).toBeUndefined()
    expect(await songRows()).toEqual([])
    expect(await kept('race-poll')).toEqual([])
    expect(api.deleteSession).toHaveBeenCalledWith('srv-1')
  })

  it('keeps no parts when attachToStemSplitJob encounters a non-abort download error after the song was deleted', async () => {
    await seedListedSong('race-http', 'Cedar Mist.wav')
    api.getOutputFile.mockImplementation(async (_id: string, name: string) => {
      if (name === 'bass') {
        await deleteImportedUvrSessionDataStrict('race-http')
        return { ok: false, status: 502 }
      }
      return { ok: true, blob: () => Promise.resolve(audio()) }
    })

    const ended = await attachToStemSplitJob('race-http', 'srv-http').catch(
      (e: unknown) => e,
    )

    expect(ended).toBeInstanceOf(StemSplitError)
    expect((ended as StemSplitError).songDeleted).toBe(true)
    expect(await kept('race-http')).toEqual([])
  })

  it('starts no job for a song that another tab deleted while its results stood open', async () => {
    await seedListedSong('race-open', 'Copper Bay.wav')
    await deleteImportedUvrSessionDataStrict('race-open')

    const ended = await startManagedStemSplit('race-open').catch(
      (e: unknown) => e,
    )

    expect((ended as StemSplitError).songDeleted).toBe(true)
    expect(api.processAudio).not.toHaveBeenCalled()
    expect(await kept('race-open')).toEqual([])
  })

  it('leaves no parts behind when deleteAllUvrSessions runs mid-download', async () => {
    await seedListedSong('race-all', 'Quiet Pier.wav')
    api.getOutputFile.mockImplementation(async (_id: string, name: string) => {
      if (name === 'bass') {
        deleteAllUvrSessions()
        await uvrSessionsWipeSettled()
      }
      return { ok: true, blob: () => Promise.resolve(audio()) }
    })

    const ended = await runStemSplit('race-all').catch((e: unknown) => e)

    expect(ended).toBeInstanceOf(StemSplitError)
    expect((ended as StemSplitError).songDeleted).toBe(true)
    expect(await songRows()).toEqual([])
    expect(await kept('race-all')).toEqual([])
  })
})

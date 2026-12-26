// ============================================================
// A song deleted while it is being split leaves nothing behind
// ============================================================
//
// The split ran on after its song was deleted, fetched every part and kept
// them: drums, bass and the rest under a song no list has, each as large as
// a recording. The database here is a real one, so what is counted is what
// the browser would still hold.

import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import 'fake-indexeddb/auto'
import type { UvrSessionRecord, UvrStemType } from '@/db/entities'
import { closeLocalDatabase, getLocalDatabase } from '@/db/local-database'
import { clearPartsOfDeletedSongs } from '@/db/services/split-parts-service'
import { deleteImportedUvrSessionDataStrict, saveStemBlobDurable, saveUvrSession, } from '@/db/services/uvr-service'
import type { OutputFile } from '@/lib/uvr-api'
import { TerminalPollError } from '@/lib/uvr-api'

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
import { clearUvrSplitJob, getUvrSession, importUvrSessionDurable, initSessionStore, recordUvrSplitJobStarted, renameUvrSessionFile, } from '@/stores/uvr-store'

const PARTS = ['drums', 'bass', 'guitar', 'piano', 'other'] as const
const audio = (): Blob => new Blob(['audio'], { type: 'audio/wav' })

/** A separated song in the library, with its own audio. */
async function song(id: string): Promise<void> {
  await saveUvrSession({
    sessionId: id,
    status: 'completed',
    progress: 100,
    originalFileName: `${id}.wav`,
    originalFileSize: 1,
    originalFileType: 'audio/wav',
    processingMode: 'server',
  })
  await stem(id, 'vocal')
  await stem(id, 'instrumental')
}

const stem = (id: string, type: UvrStemType, meta?: object) =>
  saveStemBlobDurable(id, type, audio(), `${type}.wav`, meta)

/** A part as a split writes it. */
const part = (id: string, type: UvrStemType) =>
  stem(id, type, { derivedFrom: 'instrumental', producedBy: 'demucs-6s' })

/** What the browser holds of a song. */
async function kept(id: string): Promise<string[]> {
  const rows = await getLocalDatabase().readByIndexStrict<{
    id: string
    createdAt: string
    updatedAt: string
    stemType: string
  }>('uvrStemBlobs', 'sessionId', id)
  return rows.map((row) => row.stemType).sort()
}

const deleteSong = deleteImportedUvrSessionDataStrict

beforeEach(async () => {
  vi.clearAllMocks()
  vi.restoreAllMocks()
  for (const store of ['uvrStemBlobs', 'uvrSessions'])
    await getLocalDatabase().clearStrict(store)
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

describe('a split whose song is deleted', () => {
  it('fetches nothing for a song that went while the server worked', async () => {
    await song('gone')
    await song('stays')
    const { getMockImplementation } = api.pollForCompletion
    const finish = getMockImplementation.call(api.pollForCompletion)!
    api.pollForCompletion.mockImplementation(async (...args: unknown[]) => {
      await deleteSong('gone')
      return finish(...args)
    })

    await expect(runStemSplit('gone')).rejects.toThrow(
      'This song was deleted, so its parts were not saved.',
    )

    expect(api.getOutputFile).not.toHaveBeenCalled()
    expect(await kept('gone')).toEqual([])
    expect(await kept('stays')).toEqual(['instrumental', 'vocal'])
  })

  it.each(PARTS)(
    'takes back what it kept when the song goes while the %s come down',
    async (during) => {
      await song('gone')
      api.getOutputFile.mockImplementation(async (_id, name: string) => {
        if (name === during) await deleteSong('gone')
        return { ok: true, blob: () => Promise.resolve(audio()) }
      })

      const ended = await runStemSplit('gone').catch((e: unknown) => e)

      expect(ended).toBeInstanceOf(StemSplitError)
      // Nobody can collect the parts any more, so the job is over.
      expect((ended as StemSplitError).recoverable).toBe(false)
      expect(await kept('gone')).toEqual([])
      expect(api.deleteSession).toHaveBeenCalledWith('srv-1')
    },
  )

  it('does the same for a split it picked up again after a reload', async () => {
    await song('gone')
    api.getOutputFile.mockImplementation(async (_id, name: string) => {
      if (name === 'guitar') await deleteSong('gone')
      return { ok: true, blob: () => Promise.resolve(audio()) }
    })

    await expect(attachToStemSplitJob('gone', 'srv-1')).rejects.toThrow(
      'This song was deleted',
    )
    expect(await kept('gone')).toEqual([])
  })

  it('keeps every part of a song that is still there', async () => {
    await song('stays')
    await runStemSplit('stays')
    expect(await kept('stays')).toEqual(
      [...PARTS, 'instrumental', 'vocal'].sort(),
    )
  })

  it('keeps every part of a song that never had a row', async () => {
    // Its row could not be written when it was separated. It was not deleted.
    await stem('no-row', 'instrumental')
    await runStemSplit('no-row')
    expect(await kept('no-row')).toEqual([...PARTS, 'instrumental'].sort())
  })

  it('keeps every part when the database cannot say whether it is', async () => {
    await song('stays')
    const read = vi.spyOn(getLocalDatabase(), 'readByIndexStrict')
    let asked = 0
    read.mockImplementation(() => {
      asked++
      // The first answer: the song is there. Then the database is out.
      return asked === 1
        ? Promise.resolve([{}] as never)
        : Promise.reject(new Error('closed'))
    })
    await runStemSplit('stays')
    read.mockRestore()
    expect(asked).toBeGreaterThan(1)
    expect(await kept('stays')).toEqual(
      [...PARTS, 'instrumental', 'vocal'].sort(),
    )
  })
})

// This tab still lists the song, and storing its session would bring it back.
const songRows = () =>
  getLocalDatabase().readAllStrict<UvrSessionRecord>('uvrSessions')

async function listed(id: string): Promise<void> {
  await initSessionStore()
  await stem(id, 'vocal')
  await stem(id, 'instrumental')
  await importUvrSessionDurable({
    sessionId: id,
    status: 'completed',
    progress: 100,
    createdAt: Date.now(),
    originalFile: { name: `${id}.wav`, size: 1, mimeType: 'audio/wav' },
    processingMode: 'server',
  })
  expect(getUvrSession(id)).toBeDefined()
  expect(await songRows()).toHaveLength(1)
}

describe('a song that another tab deletes while this one splits it', () => {
  it('stays deleted when it goes while the parts come down', async () => {
    await listed('gone')
    api.getOutputFile.mockImplementation(async (_id, name: string) => {
      if (name === 'bass') await deleteSong('gone')
      return { ok: true, blob: () => Promise.resolve(audio()) }
    })
    await expect(startManagedStemSplit('gone')).rejects.toThrow('was deleted')
    await new Promise((done) => setTimeout(done, 100))
    expect(await songRows()).toEqual([])
    expect(await kept('gone')).toEqual([])
    expect(getUvrSession('gone')).toBeUndefined()
  })

  it('stays deleted when it goes during the upload, and asks no more', async () => {
    await listed('gone')
    api.processAudio.mockImplementation(async () => {
      await deleteSong('gone')
      return { session_id: 'srv-2' }
    })
    await expect(startManagedStemSplit('gone')).rejects.toThrow('was deleted')
    await new Promise((done) => setTimeout(done, 100))
    expect(await songRows()).toEqual([])
    expect(await kept('gone')).toEqual([])
    expect(getUvrSession('gone')).toBeUndefined()
    expect(isStemSplitActive('gone')).toBe(false)
    expect(api.pollForCompletion).not.toHaveBeenCalled()
    expect(api.deleteSession).toHaveBeenCalledWith('srv-2')
  })
})

// A job this tab left open: it failed, or its connection dropped.
describe('a song that another tab deletes, and the job this tab still has', () => {
  const dropped = () => Promise.reject(new Error('network'))
  const dead = () => Promise.reject(new TerminalPollError('Processing failed'))
  const settled = () => new Promise((done) => setTimeout(done, 150))

  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  })

  it('stays deleted when the job fails', async () => {
    await listed('failed')
    api.pollForCompletion.mockImplementation(async () => {
      // Once the job's id is stored, as it is long before a poll answers.
      await settled()
      await deleteSong('failed')
      return dead()
    })
    await expect(startManagedStemSplit('failed')).rejects.toThrow()
    await settled()
    expect(await songRows()).toEqual([])
  })

  it('stays deleted when this tab comes back to it, and fetches nothing', async () => {
    await listed('back')
    const finish = api.pollForCompletion.getMockImplementation()!
    api.pollForCompletion.mockImplementation(dropped)
    await expect(startManagedStemSplit('back')).rejects.toThrow()
    await settled()
    expect(getUvrSession('back')?.splitApiSessionId).toBe('srv-1')

    await deleteSong('back')
    api.pollForCompletion.mockImplementation(finish)
    await autoResumeStemSplits()
    await settled()
    expect(api.getOutputFile).not.toHaveBeenCalled()
    expect(await songRows()).toEqual([])
    expect(await kept('back')).toEqual([])
  })

  it('a song the database cannot speak for is picked up all the same', async () => {
    await listed('unsure')
    const finish = api.pollForCompletion.getMockImplementation()!
    api.pollForCompletion.mockImplementation(dropped)
    await expect(startManagedStemSplit('unsure')).rejects.toThrow()
    await settled()

    api.pollForCompletion.mockImplementation(finish)
    const read = vi
      .spyOn(getLocalDatabase(), 'readByIndexStrict')
      .mockRejectedValue(new Error('closed'))
    await autoResumeStemSplits()
    await settled()
    read.mockRestore()
    expect(await kept('unsure')).toEqual(
      [...PARTS, 'instrumental', 'vocal'].sort(),
    )
  })

  it('a song that is still there keeps its row and gets its parts', async () => {
    await listed('stays')
    const finish = api.pollForCompletion.getMockImplementation()!
    api.pollForCompletion.mockImplementation(dropped)
    await expect(startManagedStemSplit('stays')).rejects.toThrow()
    await settled()

    api.pollForCompletion.mockImplementation(finish)
    await autoResumeStemSplits()
    await settled()
    expect(await kept('stays')).toEqual(
      [...PARTS, 'instrumental', 'vocal'].sort(),
    )
    expect(await songRows()).toHaveLength(1)
    expect(getUvrSession('stays')?.splitApiSessionId).toBeUndefined()
  })

  it('a song changed while its marker is cleared keeps the change', async () => {
    // Clearing the marker asks the database first. What is stored meanwhile
    // is newer, and must not be written over by the copy without the marker.
    await listed('changed')
    await recordUvrSplitJobStarted('changed', 'srv-1')
    const clearing = clearUvrSplitJob('changed')
    renameUvrSessionFile('changed', 'changed.wav', 'My name.wav')
    const starting = recordUvrSplitJobStarted('changed', 'srv-2')
    await Promise.all([clearing, starting])
    await settled()
    expect(await songRows()).toMatchObject([
      { originalFileName: 'My name.wav', splitApiSessionId: 'srv-2' },
    ])
  })

  it('a song whose row was never written gets one from its audio', async () => {
    await listed('no-row')
    api.pollForCompletion.mockImplementation(async () => {
      await settled()
      await getLocalDatabase().clearStrict('uvrSessions')
      return dead()
    })
    await expect(startManagedStemSplit('no-row')).rejects.toThrow()
    await settled()
    expect(await songRows()).toHaveLength(1)
    expect(await kept('no-row')).toEqual(['instrumental', 'vocal'])
  })
})

describe('the parts earlier versions left behind', () => {
  it('go, and nothing of a song does', async () => {
    await song('stays')
    for (const name of PARTS) await part('stays', name)
    await part('left', 'drums')
    await part('left', 'bass')

    expect(await clearPartsOfDeletedSongs()).toBe(2)

    expect(await kept('left')).toEqual([])
    expect(await kept('stays')).toEqual(
      [...PARTS, 'instrumental', 'vocal'].sort(),
    )
    expect(await clearPartsOfDeletedSongs()).toBe(0)
  })

  it('stay where the song’s own audio is, with or without its row', async () => {
    // A song whose row could not be written, or is still to be.
    await stem('no-row', 'vocal')
    await part('no-row', 'drums')
    await stem('original', 'original')
    await part('original', 'drums')

    expect(await clearPartsOfDeletedSongs()).toBe(0)
    expect(await kept('no-row')).toEqual(['drums', 'vocal'])
    expect(await kept('original')).toEqual(['drums', 'original'])
  })

  it('stay where the song’s own audio is, whatever its rows say', async () => {
    await part('marked', 'instrumental')
    await part('marked', 'drums')
    expect(await clearPartsOfDeletedSongs()).toBe(0)
    expect(await kept('marked')).toEqual(['drums', 'instrumental'])
  })

  it('stay when no split wrote them: an import on its way in', async () => {
    // A ZIP and a synced song bring their parts before the song's row, and
    // neither says that a split made them.
    await stem('import', 'drums')
    await part('mixed', 'drums')
    await stem('mixed', 'bass')

    expect(await clearPartsOfDeletedSongs()).toBe(0)
    expect(await kept('import')).toEqual(['drums'])
    expect(await kept('mixed')).toEqual(['bass', 'drums'])
  })

  it('stay when the songs cannot be read', async () => {
    await part('left', 'drums')
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    vi.spyOn(getLocalDatabase(), 'readAllStrict').mockRejectedValue(
      new Error('closed'),
    )
    expect(await clearPartsOfDeletedSongs()).toBe(0)
    vi.restoreAllMocks()
    expect(await kept('left')).toEqual(['drums'])
  })

  it('stay when the song arrives before its turn', async () => {
    await part('late', 'drums')
    const db = getLocalDatabase()
    const songs = vi.spyOn(db, 'readAllStrict').mockResolvedValue([])
    await saveUvrSession({
      sessionId: 'late',
      status: 'completed',
      progress: 100,
      originalFileName: 'late.wav',
      originalFileSize: 1,
      originalFileType: 'audio/wav',
      processingMode: 'server',
    })
    expect(await clearPartsOfDeletedSongs()).toBe(0)
    songs.mockRestore()
    expect(await kept('late')).toEqual(['drums'])
  })
})

afterAll(() => closeLocalDatabase())

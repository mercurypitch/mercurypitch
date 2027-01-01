// UVR read-service tests protect strict failure propagation and one-snapshot deduplication.
// ============================================================

import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { UvrStemBlob } from '@/db/entities'

const localReads = vi.hoisted(() => ({
  readAllStrict: vi.fn(),
  readByIndexStrict: vi.fn(),
  countByCompoundIndexStrict: vi.fn(),
  readByCompoundIndexStrict: vi.fn(),
  readLatestByCompoundPrefixStrict: vi.fn(),
}))

vi.mock('@/db/local-database', () => ({
  getLocalDatabase: () => localReads,
}))

import { readUvrSessionRecords, readUvrStemManifest, readUvrStemSelection, readUvrStemSelectionWithinBudget, readUvrStemSnapshot, } from '@/db/services/uvr-read-service'

function stemRow(
  stemType: UvrStemBlob['stemType'],
  createdAt: string,
  size: number,
  data: UvrStemBlob['data'] = new ArrayBuffer(size),
): UvrStemBlob {
  return {
    id: `${stemType}-${createdAt}`,
    createdAt,
    updatedAt: createdAt,
    sessionId: 'session-1',
    stemType,
    mimeType: 'audio/wav',
    data,
    size,
    fileName: `${stemType}.wav`,
  }
}

describe('UVR strict read service', () => {
  beforeEach(() => {
    localReads.readAllStrict.mockReset()
    localReads.readByIndexStrict.mockReset()
    localReads.countByCompoundIndexStrict.mockReset()
    localReads.readByCompoundIndexStrict.mockReset()
    localReads.readLatestByCompoundPrefixStrict.mockReset()
  })

  it('propagates a session-catalog read failure instead of reporting an empty library', async () => {
    const failure = new Error('IndexedDB unavailable')
    localReads.readAllStrict.mockRejectedValue(failure)

    await expect(readUvrSessionRecords()).rejects.toBe(failure)
    expect(localReads.readAllStrict).toHaveBeenCalledWith('uvrSessions')
  })

  it('keeps the newest row per playable kind and drops the uploaded original', async () => {
    localReads.readByIndexStrict.mockResolvedValue([
      stemRow('guitar', '2026-08-06T10:00:00.000Z', 10),
      stemRow('guitar', '2026-08-06T11:00:00.000Z', 20),
      stemRow('bass', '2026-08-06T10:30:00.000Z', 30),
      stemRow('original', '2026-08-06T09:00:00.000Z', 100),
    ])

    const snapshot = await readUvrStemSnapshot('session-1')

    expect(localReads.readByIndexStrict).toHaveBeenCalledWith(
      'uvrStemBlobs',
      'sessionId',
      'session-1',
    )
    expect(snapshot).toEqual([
      {
        kind: 'guitar',
        mimeType: 'audio/wav',
        data: expect.any(ArrayBuffer),
        sizeBytes: 20,
      },
      {
        kind: 'bass',
        mimeType: 'audio/wav',
        data: expect.any(ArrayBuffer),
        sizeBytes: 30,
      },
    ])
    expect(Object.isFrozen(snapshot)).toBe(true)
  })

  it('propagates a stem snapshot failure for honest recovery copy', async () => {
    const failure = new Error('stem transaction failed')
    localReads.readByIndexStrict.mockRejectedValue(failure)

    await expect(readUvrStemSnapshot('session-1')).rejects.toBe(failure)
  })

  it('plans with count-only metadata and hydrates only requested kinds', async () => {
    localReads.countByCompoundIndexStrict.mockImplementation(
      (_entity: string, _index: string, value: string[]) =>
        Promise.resolve(value[1] === 'drums' || value[1] === 'guitar' ? 1 : 0),
    )
    localReads.readLatestByCompoundPrefixStrict.mockImplementation(
      (_entity: string, _index: string, value: string[]) =>
        Promise.resolve(
          stemRow(
            value[1] as UvrStemBlob['stemType'],
            '2026-08-06T11:00:00.000Z',
            24,
          ),
        ),
    )

    await expect(readUvrStemManifest('session-1')).resolves.toEqual([
      'drums',
      'guitar',
    ])
    await expect(
      readUvrStemSelection('session-1', ['drums', 'guitar']),
    ).resolves.toMatchObject([
      { kind: 'drums', sizeBytes: 24 },
      { kind: 'guitar', sizeBytes: 24 },
    ])
    expect(localReads.readLatestByCompoundPrefixStrict).toHaveBeenCalledTimes(2)
  })

  it('hydrates explicit-Play rows sequentially and stops at the encoded ceiling', async () => {
    localReads.readLatestByCompoundPrefixStrict.mockImplementation(
      (_entity: string, _index: string, value: string[]) =>
        Promise.resolve(
          stemRow(
            value[1] as UvrStemBlob['stemType'],
            '2026-08-06T11:00:00.000Z',
            40,
          ),
        ),
    )

    await expect(
      readUvrStemSelectionWithinBudget(
        'session-1',
        ['drums', 'guitar', 'bass'],
        { signal: new AbortController().signal, budgetBytes: 64 },
      ),
    ).resolves.toEqual({
      ok: false,
      requiredBytes: 80,
      budgetBytes: 64,
    })
    expect(localReads.readLatestByCompoundPrefixStrict).toHaveBeenCalledTimes(2)
    expect(
      localReads.readLatestByCompoundPrefixStrict,
    ).not.toHaveBeenCalledWith(
      'uvrStemBlobs',
      '[sessionId+stemType+createdAt]',
      ['session-1', 'bass'],
    )
  })

  it('opens stored files of any length: they stay on disk until somebody plays them', async () => {
    // Twelve minutes of uncompressed stereo in each of six parts, 726 MB.
    const partBytes = 12 * 60 * 44_100 * 4
    localReads.readLatestByCompoundPrefixStrict.mockImplementation(
      (_entity: string, _index: string, value: string[]) =>
        Promise.resolve(
          stemRow(
            value[1] as UvrStemBlob['stemType'],
            '2026-08-06T11:00:00.000Z',
            partBytes,
            new Blob(['RIFF'], { type: 'audio/wav' }),
          ),
        ),
    )
    const kinds = [
      'vocal',
      'drums',
      'bass',
      'guitar',
      'piano',
      'other',
    ] as const

    const selection = await readUvrStemSelectionWithinBudget(
      'session-1',
      kinds,
      {
        signal: new AbortController().signal,
        budgetBytes: 256 * 1024 * 1024,
      },
    )

    expect(selection).toMatchObject({
      ok: true,
      snapshot: kinds.map((kind) => ({ kind, sizeBytes: partBytes })),
    })
  })

  it('still counts a row that holds its bytes itself', async () => {
    // Safari's private window keeps no Blob, and rows from before the Blob
    // migration hold plain bytes: reading one puts all of it in memory.
    localReads.readLatestByCompoundPrefixStrict.mockImplementation(
      (_entity: string, _index: string, value: string[]) =>
        Promise.resolve(
          stemRow(
            value[1] as UvrStemBlob['stemType'],
            '2026-08-06T11:00:00.000Z',
            40,
            value[1] === 'drums' ? new Blob(['RIFF']) : undefined,
          ),
        ),
    )

    await expect(
      readUvrStemSelectionWithinBudget(
        'session-1',
        ['drums', 'guitar', 'bass'],
        { signal: new AbortController().signal, budgetBytes: 64 },
      ),
    ).resolves.toEqual({ ok: false, requiredBytes: 80, budgetBytes: 64 })
  })

  it('reads one newest duplicate per kind instead of materializing duplicate blobs', async () => {
    const newestDrums = stemRow('drums', '2026-08-06T12:00:00.000Z', 32)
    localReads.readLatestByCompoundPrefixStrict.mockResolvedValue(newestDrums)

    await expect(
      readUvrStemSelectionWithinBudget('session-1', ['drums'], {
        signal: new AbortController().signal,
        budgetBytes: 64,
      }),
    ).resolves.toMatchObject({
      ok: true,
      totalBytes: 32,
      snapshot: [{ kind: 'drums', sizeBytes: 32 }],
    })
    expect(localReads.readLatestByCompoundPrefixStrict).toHaveBeenCalledWith(
      'uvrStemBlobs',
      '[sessionId+stemType+createdAt]',
      ['session-1', 'drums'],
    )
    expect(localReads.readByCompoundIndexStrict).not.toHaveBeenCalled()
  })
})

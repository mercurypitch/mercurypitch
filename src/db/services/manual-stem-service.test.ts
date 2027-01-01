// ============================================================
// Manual stems — a song made from uploaded stems carries an identity
// ============================================================
//
// A song built from stems has no original file to hash, and until Dec 2026
// it was saved with no `fileHash` at all, so it could not be sent to another
// device or backed up. It is named by its stems now (song-identity-service).

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import 'fake-indexeddb/auto'
import { DexieAdapter } from '@/db/adapters/dexie-adapter'
import { createManualStemSession, setSessionStem, } from '@/db/services/manual-stem-service'
import { loadPitchAnalysisFromDbStrict, savePitchAnalysisToDbStrict, } from '@/db/services/session-pitch-analysis-service'
import { STEMS_IDENTITY_PREFIX, stemsIdentity, } from '@/db/services/song-identity-service'
import { readOutcomes, vocalKeyOf, } from '@/features/karaoke-room/karaoke-notes-outcomes'
import { keepNotesOutcome, notesOutcome, } from '@/features/karaoke-room/karaoke-notes-wanted'
import { getUvrSession, saveAllUvrSessions } from '@/stores/uvr-store'

let adapter: DexieAdapter
vi.mock('@/db', () => ({ getDb: async () => adapter }))

// jsdom's Blob has no arrayBuffer; the hash reads the bytes through it.
if (typeof Blob.prototype.arrayBuffer !== 'function') {
  Blob.prototype.arrayBuffer = function (this: Blob): Promise<ArrayBuffer> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as ArrayBuffer)
      reader.onerror = () => reject(reader.error)
      reader.readAsArrayBuffer(this)
    })
  }
}

beforeEach(() => {
  localStorage.clear()
  saveAllUvrSessions([])
  adapter = new DexieAdapter()
})

afterEach(async () => {
  await adapter.destroy()
})

describe('a song made from uploaded stems', () => {
  it('is named by its stems, as the repair would name it', async () => {
    const vocal = new File(['a vocal'], 'vocal.wav', { type: 'audio/wav' })
    const instrumental = new File(['a backing'], 'backing.wav', {
      type: 'audio/wav',
    })

    const id = await createManualStemSession({
      songName: 'Duet',
      vocal,
      instrumental,
    })

    const fileHash = getUvrSession(id ?? '')?.fileHash ?? ''
    expect(fileHash.startsWith(STEMS_IDENTITY_PREFIX)).toBe(true)
    expect(fileHash).toBe(
      await stemsIdentity([
        { stem: 'vocal', blob: new Blob(['a vocal']) },
        { stem: 'instrumental', blob: new Blob(['a backing']) },
      ]),
    )
  })
})

describe('a stem replaced', () => {
  const NOTE = { midi: 60, noteName: 'C4', startSec: 1, endSec: 2 }
  const sound = (name: string) =>
    new File([`a ${name}`], `${name}.wav`, { type: 'audio/wav' })

  async function songRead(notes: (typeof NOTE)[]): Promise<string> {
    const id = await createManualStemSession({
      songName: 'Duet',
      vocal: sound('silence'),
      instrumental: sound('backing'),
    })
    if (id === null) throw new Error('no song was made')
    await savePitchAnalysisToDbStrict(id, {
      mergedNotes: notes,
      segmentedNotes: notes,
      pitchHistory: [],
    })
    return id
  }

  it('lets go of a read that heard nothing in the vocal that went', async () => {
    const id = await songRead([])
    await setSessionStem(id, 'instrumental', sound('other backing'))
    expect(await loadPitchAnalysisFromDbStrict(id)).not.toBeNull()
    await setSessionStem(id, 'vocal', sound('voice'))
    expect(await loadPitchAnalysisFromDbStrict(id)).toBeNull()
  })

  it('lets go of what the room heard in it, were the new one as long', async () => {
    const id = await songRead([])
    const key = vocalKeyOf(getUvrSession(id)?.stemMeta?.vocal)
    keepNotesOutcome(id, key, 'no-notes')
    await setSessionStem(id, 'instrumental', sound('other backing'))
    expect(notesOutcome(id, key)).toBe('no-notes')
    await setSessionStem(id, 'vocal', sound('singing'))
    expect(vocalKeyOf(getUvrSession(id)?.stemMeta?.vocal)).toBe(key)
    expect(notesOutcome(id, key)).toBeNull()
    expect(readOutcomes()).toEqual({})
  })

  it('keeps a read with notes, which may have been edited by hand', async () => {
    const id = await songRead([NOTE])
    await setSessionStem(id, 'vocal', sound('voice'))
    expect((await loadPitchAnalysisFromDbStrict(id))?.mergedNotes).toEqual([
      NOTE,
    ])
  })
})

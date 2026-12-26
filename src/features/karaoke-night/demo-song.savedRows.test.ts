// An example song's lyrics, once the mixer has written their rests out: still
// the seeded copy, so a corrected text from the studio still replaces it.

import { beforeEach, describe, expect, it } from 'vitest'
import { loadLyricsFromDb, saveLyricsToDb, } from '@/db/services/lyrics-db-service'
import { withRowsWrittenOut } from '@/lib/lrc-saved-rows'
import type { DemoSongManifest } from './demo-song'
import { demoSessionId, seedDemoLyrics } from './demo-song'

const manifest = (lyricsRevision: number, lyrics: string): DemoSongManifest =>
  ({
    slug: 'copper-kites',
    title: 'Copper Kites',
    artist: 'The Build',
    attribution: { text: '', url: '', license: '', licenseUrl: '' },
    stems: {
      vocal: 'https://r2.test/v.m4a',
      instrumental: 'https://r2.test/i.m4a',
    },
    lyricsText: lyrics,
    lyricsFormat: 'lrc',
    lyricsRevision,
  }) as DemoSongManifest

const FIRST = '[00:02.00] Copper kites\n[00:05.00]\n[00:08.00] Velvet moth'
const CORRECTED = '[00:02.00] Copper kites\n[00:05.00]\n[00:08.00] Velvet moths'
const id = demoSessionId('copper-kites')

describe('an example song the mixer has opened', () => {
  beforeEach(() => localStorage.clear())

  it('still takes a corrected text', async () => {
    await seedDemoLyrics(manifest(1, FIRST))
    const seeded = await loadLyricsFromDb(id)
    expect(seeded?.text).toBe(FIRST)
    await saveLyricsToDb(id, withRowsWrittenOut(seeded!))
    expect((await loadLyricsFromDb(id))?.text).not.toBe(FIRST)

    await seedDemoLyrics(manifest(2, CORRECTED))
    expect((await loadLyricsFromDb(id))?.text).toBe(CORRECTED)
  })

  it("keeps the visitor's own words", async () => {
    await saveLyricsToDb(id, {
      text: 'My own words',
      format: 'txt',
      filename: 'mine.txt',
    })
    await seedDemoLyrics(manifest(3, CORRECTED))
    expect((await loadLyricsFromDb(id))?.text).toBe('My own words')
  })
})

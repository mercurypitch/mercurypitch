// ============================================================
// file-names — whole file names, against what LRCLIB answered
// ============================================================
//
// The names are made up, in the ways files are really named. The answers were
// recorded once (25 Dec 2026) and cut to a few records each: ids and names,
// never lyrics. Nothing here asks LRCLIB anything.

import { describe, expect, it } from 'vitest'
import type { LyricsSearchMatch } from '../lrclib-record'
import fixture from './file-names.fixture.json'
import { findSong, MOST_QUESTIONS } from './find-song'

type Recorded = [id: number, artist: string, title: string, lyrics: number]

const answers = fixture.answers as unknown as Record<string, Recorded[]>
const names = fixture.names as Array<[file: string, how: string, song: string]>

const record = ([id, artist, title, lyrics]: Recorded): LyricsSearchMatch => ({
  id,
  artist,
  title,
  plainLyrics: lyrics > 0 ? 'words' : undefined,
  syncedLyrics: lyrics > 1 ? '[00:01.00]words' : undefined,
})

describe('the song in a file name', () => {
  it.each(names)('%s: %s %s', async (file, how, song) => {
    const asked: string[] = []
    const found = await findSong([file], (question) => {
      asked.push(question)
      // A question nobody recorded is a change to what LRCLIB is asked.
      expect(Object.keys(answers)).toContain(question)
      return Promise.resolve(answers[question].map(record))
    })
    expect(asked.length).toBeLessThanOrEqual(MOST_QUESTIONS)

    const { matches, sure, closest } = found
    if (how === 'sure') {
      expect(sure).toBe(true)
      expect(`${matches[0].artist} - ${matches[0].title}`).toBe(song)
      return
    }
    expect(sure).toBe(false)
    expect(closest ? `${closest.artist} - ${closest.title}` : '').toBe(song)
    if (how === 'none') expect(matches).toEqual([])
  })
})

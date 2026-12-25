// ============================================================
// find-song — which questions LRCLIB is asked, and what comes of it
// ============================================================

import { describe, expect, it, vi } from 'vitest'
import type { LyricsSearchMatch } from '../lrclib-record'
import type { AskLrclib } from './find-song'
import { findSong, MOST_QUESTIONS } from './find-song'

let ids = 0
const record = (artist: string, title: string): LyricsSearchMatch => ({
  id: ++ids,
  artist,
  title,
  syncedLyrics: '[00:01.00]words',
})

/** LRCLIB with these answers, and nothing for any other question. */
function lrclib(answers: Record<string, LyricsSearchMatch[] | null> = {}) {
  return vi.fn<AskLrclib>((question) =>
    Promise.resolve(question in answers ? answers[question] : []),
  )
}
const asked = (ask: ReturnType<typeof lrclib>): string[] =>
  ask.mock.calls.map(([question]) => question)

describe('finding a song by its names', () => {
  it('asks for the clean words, and stops at a sure answer', async () => {
    const cover = record('Some Choir', 'Like a Stone')
    const song = record('Audioslave', 'Like a Stone')
    const ask = lrclib({ 'Audioslave Like A Stone': [cover, song] })
    const found = await findSong(
      ['Audioslave•LikeAStoneCCKaraokeInstrumental[youaretube.com].mp3'],
      ask,
    )
    expect(asked(ask)).toEqual(['Audioslave Like A Stone'])
    expect(found).toEqual({
      matches: [song, cover],
      sure: true,
      closest: null,
      query: 'Audioslave - Like a Stone',
    })
  })

  it('asks at most four questions', async () => {
    const ask = lrclib()
    await findSong(
      ['Ada Lane - Groenes Land - CamelCase North Road Again.mp3'],
      ask,
    )
    expect(ask).toHaveBeenCalledTimes(MOST_QUESTIONS)
    expect(new Set(asked(ask)).size).toBe(MOST_QUESTIONS)
  })

  it.each([
    // The last word may be the title's, or say what kind of file it is.
    ['Ada Lane - Love Song.mp3', 'Ada Lane Love Song'],
    ['Ada Lane - Come On Karaoke.mp3', 'Ada Lane Come On'],
    ['Ada Lane - Radio.mp3', 'Ada Lane Radio'],
    ['22 - Ada Lane.mp3', 'Ada Lane 22'],
    ['Ada Lane - 7.mp3', 'Ada Lane 7'],
    ['Ada Lane - 03 - North Road.mp3', 'Ada Lane North Road'],
    ['Ada Lane - 12 - North Road.mp3', 'Ada Lane North Road'],
    ['Ada Lane 505 lyrics.mp3', 'Ada Lane 505'],
    ['Ada Lane North Road 2 key lower.mp3', 'Ada Lane North Road'],
    ['Ada Lane North Road 320 karaoke.mp3', 'Ada Lane North Road'],
    ['Ada Lane - North Road (Part 2).mp3', 'Ada Lane North Road Part 2'],
    ['Ada Lane - North Road original key.mp3', 'Ada Lane North Road'],
    ['Ada Lane - North Road - Live.mp3', 'Ada Lane North Road'],
    ['Ada Lane - 03 North Road karaoke.mp3', 'Ada Lane North Road'],
  ])('asks first for the likeliest title in "%s"', async (file, question) => {
    const ask = lrclib()
    await findSong([file], ask)
    expect(asked(ask)[0]).toBe(question)
  })

  it('asks nothing for a name with no song in it', async () => {
    const ask = lrclib()
    const found = await findSong(['Recording (4).m4a'], ask)
    expect(ask).not.toHaveBeenCalled()
    expect(found.matches).toEqual([])
    expect(found.query).toBe('Recording (4).m4a')
  })

  it('asks nothing more of a service that did not answer', async () => {
    const ask = lrclib({ 'Ada Lane North Road': null })
    const found = await findSong(['Ada Lane - North Road.mp3'], ask)
    expect(ask).toHaveBeenCalledTimes(1)
    expect(found.matches).toEqual([])
  })

  it('offers the closest song when none is it for sure', async () => {
    const ask = lrclib({
      'Enter Sandman': [
        record('Karaoke Box', 'Enter Sandman'),
        record('Metallica', 'Enter Sandman'),
      ],
    })
    const found = await findSong(['Metalica - Enter Sandman karaoke.mp3'], ask)
    expect(found).toEqual({
      matches: [],
      sure: false,
      closest: { artist: 'Metallica', title: 'Enter Sandman' },
      query: 'Metalica - Enter Sandman',
    })
  })

  it('is not sure of a lone hit by another band', async () => {
    const cover = record('Karaoke Box', 'Enter Sandman')
    const ask = lrclib({ 'Metalica Enter Sandman': [cover] })
    const found = await findSong(['Metalica - Enter Sandman karaoke.mp3'], ask)
    expect(found.sure).toBe(false)
    expect(found.matches).toEqual([cover])
  })

  it('lists who sings it when the name is a title alone', async () => {
    const songs = [record('Oasis', 'Wonderwall'), record('Ryan', 'Wonderwall')]
    const ask = lrclib({ Wonderwall: songs })
    const found = await findSong(['Wonderwall.mp3'], ask)
    expect(ask).toHaveBeenCalledTimes(1)
    expect(found).toMatchObject({ matches: songs, sure: false, closest: null })
  })

  it('goes by the tags first, and the name after', async () => {
    const song = record('Audioslave', 'Like a Stone')
    const ask = lrclib({ 'Audioslave Like a Stone': [song] })
    const names = ['Audioslave - Like a Stone', 'track01.mp3']
    expect((await findSong(names, ask)).matches).toEqual([song])

    const junk = ['Karaoke Hits - Video 12', 'Audioslave - Like a Stone.mp3']
    ask.mockClear()
    expect((await findSong(junk, ask)).sure).toBe(true)
    expect(ask.mock.calls.length).toBeLessThanOrEqual(2)
  })

  it('asks what was typed as it is, and lists whatever that finds', async () => {
    const songs = [record('Somebody', 'Else')]
    const ask = lrclib({ 'karaoke version': songs })
    const found = await findSong(['karaoke version'], ask, 'karaoke version')
    expect(found).toEqual({
      matches: songs,
      sure: false,
      closest: null,
      query: 'karaoke version',
    })
  })
})

// ============================================================
// Lyrics controller — whose lyrics a song gets, by its file's name
// ============================================================
//
// One record for a search used to be sung at once, whoever's it was: "Metalica
// - Enter Sandman karaoke" has one, by "Karaoke Box". Lyrics are put on
// unasked only when band and title both stand in the file's name or tags.

import { createRoot } from 'solid-js'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { LyricsSearchMatch } from '@/lib/lrclib-record'
import type { AudioTags } from '@/lib/song-name/audio-tags'
import type { StemMixerLyricsController } from './useStemMixerLyricsController'
import { useStemMixerLyricsController } from './useStemMixerLyricsController'

const answers = vi.hoisted(() => ({
  lrclib: {} as Record<string, unknown[]>,
  asked: [] as string[],
  tags: {} as object,
}))

vi.mock('@/lib/song-name/ask-lrclib', () => ({
  askLrclib: (question: string) => {
    answers.asked.push(question)
    return Promise.resolve(answers.lrclib[question] ?? [])
  },
}))
vi.mock('@/db/services/song-tags-service', () => ({
  songTagsOf: () => Promise.resolve(answers.tags),
}))

const record = (
  id: number,
  artist: string,
  title: string,
): LyricsSearchMatch => ({
  id,
  artist,
  title,
  syncedLyrics: '[00:01.00]One line\n[00:05.00]Another line',
})

let songs = 0

async function opened(
  songTitle: string,
  lrclib: Record<string, LyricsSearchMatch[]>,
  check: (controller: StemMixerLyricsController) => void | Promise<void>,
  tags: AudioTags = {},
): Promise<void> {
  Object.assign(answers, { lrclib, tags, asked: [] })
  await createRoot(async (dispose) => {
    const controller = useStemMixerLyricsController({
      sessionId: `find-song-${++songs}`,
      songTitle,
      duration: () => 200,
      playing: () => false,
      elapsed: () => 0,
      seekToWithWindow: () => {},
    })
    await controller.loadLyrics()
    expect(controller.lyricsLoading()).toBe(false)
    await check(controller)
    dispose()
  })
}

beforeEach(() => localStorage.clear())

describe('a song opened for the first time', () => {
  it('gets the lyrics of the one record that is the song', async () => {
    await opened(
      'Audioslave•LikeAStoneCCKaraoke[site.com].mp3',
      { 'Audioslave Like A Stone': [record(1, 'Audioslave', 'Like a Stone')] },
      (controller) => {
        expect(controller.lyricsSource()).toBe('api')
        expect(controller.lrcLines()).toHaveLength(2)
        expect(controller.showSongPicker()).toBe(false)
      },
    )
  })

  it("never gets another band's lyrics unasked", async () => {
    const other = record(2, 'Karaoke Box', 'Enter Sandman')
    await opened(
      'Metalica - Enter Sandman karaoke.mp3',
      { 'Metalica Enter Sandman': [other] },
      (controller) => {
        expect(controller.lrcLines()).toEqual([])
        expect(controller.lyricsSource()).toBe('none')
        expect(controller.showSongPicker()).toBe(true)
        expect(controller.songMatches()).toEqual([other])
      },
    )
  })

  it('never gets another song of its band unasked', async () => {
    await opened(
      'Ada Lane - Love Song.mp3',
      { 'Ada Lane Love': [record(5, 'Ada Lane', 'Love')] },
      (controller) => {
        expect(controller.lrcLines()).toEqual([])
        expect(controller.showSongPicker()).toBe(true)
      },
    )
  })

  it('is offered the closest song, and one search with it', async () => {
    const song = record(3, 'Metallica', 'Enter Sandman')
    await opened(
      'Metalica - Enter Sandman karaoke.mp3',
      { 'Enter Sandman': [song], 'Metallica - Enter Sandman': [song] },
      async (controller) => {
        expect(controller.lrcLines()).toEqual([])
        expect(controller.showSongPicker()).toBe(true)
        expect(controller.songClosest()).toEqual({
          artist: 'Metallica',
          title: 'Enter Sandman',
        })

        controller.setSongPickerQuery('Metallica - Enter Sandman')
        await controller.handleSongPickerRefine()
        expect(controller.songClosest()).toBeNull()
        expect(controller.songMatches()).toEqual([song])
      },
    )
  })

  it('goes by the tags in its file before the name', async () => {
    await opened(
      'track01.mp3',
      { 'Audioslave Like a Stone': [record(4, 'Audioslave', 'Like a Stone')] },
      (controller) => {
        expect(answers.asked).toEqual(['Audioslave Like a Stone'])
        expect(controller.lyricsSource()).toBe('api')
      },
      { artist: 'Audioslave', title: 'Like a Stone' },
    )
  })

  it('shows what was looked for in the field, tidied', async () => {
    await opened('Ada_Lane_-_North_Road_(KARAOKE)_HQ.mp3', {}, (controller) => {
      expect(controller.songPickerQuery()).toBe('Ada Lane - North Road')
      expect(controller.lyricsSource()).toBe('none')
      expect(controller.showSongPicker()).toBe(false)
    })
  })

  it('asks nothing once the song is left', async () => {
    Object.assign(answers, { lrclib: {}, tags: {}, asked: [] })
    await createRoot(async (dispose) => {
      const controller = useStemMixerLyricsController({
        sessionId: `find-song-${++songs}`,
        songTitle: 'Ada Lane - North Road.mp3',
        duration: () => 200,
        playing: () => false,
        elapsed: () => 0,
        seekToWithWindow: () => {},
      })
      const loading = controller.loadLyrics()
      dispose()
      await loading
    })
    expect(answers.asked).toEqual([])
  })
})

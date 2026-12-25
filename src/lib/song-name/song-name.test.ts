// ============================================================
// song-name — which words of a file's name name the song
// ============================================================

import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { foldWord, namesASong, readSongName } from './song-name'

/** The song's own words, part by part; what stands aside in brackets. */
function own(raw: string): string {
  return readSongName(raw)
    .parts.map(({ words, aside }) => {
      const text = words
        .filter((word) => !word.filler)
        .map((word) => word.text)
        .join(' ')
      return aside && text !== '' ? `(${text})` : text
    })
    .filter((text) => text !== '')
    .join(' | ')
}

describe('a file name read as a song', () => {
  it.each([
    // The file maff asked about, 25 Dec 2026.
    [
      'Audioslave•LikeAStoneCCKaraokeInstrumental[youaretube.com].mp3',
      'Audioslave | Like A Stone',
    ],
    ['Artist Name - Song Title.mp3', 'Artist Name | Song Title'],
    ['Artist – Title', 'Artist | Title'],
    ['Artist — Title', 'Artist | Title'],
    // How the app names its own rows; a dash inside the title makes a part.
    ['Josh Woodward · Goodbye to Spring', 'Josh Woodward | Goodbye to Spring'],
    ['Ada Lane · North Road - Part 2', 'Ada Lane | North Road | Part 2'],
    [
      '03 - Ada Lane - North Road (Remastered 2011).flac',
      'Ada Lane | North Road',
    ],
    ['1-04 Ada Lane - North Road.flac', 'Ada Lane | North Road'],
    ['A2. Ada Lane - North Road.wav', 'Ada Lane | North Road'],
    ['Ada_Lane_-_North_Road_(128 kbps)_HQ.mp3', 'Ada Lane | North Road'],
    ['Ada Lane - North Road (-2 key) karaoke.mp3', 'Ada Lane | North Road'],
    ['Ada Lane - North Road-dQw4w9WgXcQ.mp3', 'Ada Lane | North Road'],
    ['y2mate.is - Ada Lane - North Road.mp3', 'Ada Lane | North Road'],
    // Download sites glue their own name to both ends.
    [
      'songsite.cc_ada-lane-north-road-official-video-mp3songsite.org.mp3',
      'ada lane north road',
    ],
    ['ada-lane-north-road-lyrics-songsite.nu.mp3', 'ada lane north road'],
    ['Ada Lane - North Road-songsite.cc.mp3', 'Ada Lane | North Road'],
    ['my-song-site.com_ada-lane-north-road.mp3', 'ada lane north road'],
    [
      'ada-lane-north-road-youtube-to-mp3.org (320kbps).mp3',
      'ada lane north road',
    ],
    ['www.songsite.co_ada_lane_north_road.mp3', 'ada lane north road'],
    ['www.songsite.co-ada-lane-north-road.mp3', 'ada lane north road'],
    ['Ada%20Lane%20-%20North%20Road.mp3', 'Ada Lane | North Road'],
    ['Ada+Lane+-+North+Road.mp3', 'Ada Lane | North Road'],
    ['Ada Lane｜North Road｜Karaoke.mp3', 'Ada Lane | North Road'],
    [
      'North Road (In the Style of Ada Lane) [Karaoke].mp3',
      'North Road | (Ada Lane)',
    ],
    [
      'Ada Lane ft. Bo Reed - North Road.mp3',
      'Ada Lane | (Bo Reed) | North Road',
    ],
    [
      'North Road - Ada Lane - Karaoke Version from Zoom Karaoke.mp3',
      'North Road | Ada Lane',
    ],
    ['Ada Lane - Caminos (Letra).mp3', 'Ada Lane | Caminos'],
    ['Ada Lane - Cesta (matrica s pratećim vokalima).mp3', 'Ada Lane | Cesta'],
    ['Ada Lane - Weg (Offizielles Video, mit Text).mp3', 'Ada Lane | Weg'],
  ])('%s', (raw, words) => {
    expect(own(raw)).toBe(words)
  })

  it.each([
    // Words that are filler elsewhere and belong to these names.
    ['Ada Lane - Live Forever (Karaoke).mp3', 'Ada Lane | Live Forever'],
    [
      'Ada Lane - Video Killed the Radio Star.mp3',
      'Ada Lane | Video Killed the Radio Star',
    ],
    ['4 Non Blondes - North.mp3', '4 Non Blondes | North'],
    ['Ada Lane - 1999.mp3', 'Ada Lane | 1999'],
    ['Mr. Brightside.m4a', 'Mr Brightside'],
  ])('keeps the words of %s', (raw, words) => {
    expect(own(raw)).toBe(words)
  })

  it('reads a Mac file name, whose accents are split, like any other', () => {
    expect(own('Oliver Dragojević - Cesarica.mp3'.normalize('NFD'))).toBe(
      'Oliver Dragojević | Cesarica',
    )
  })

  it.each([
    'Recording (4).m4a',
    'New Recording 12.m4a',
    'voice memo 2026-03-14 18.22.mp3',
    'AUD-20250612-WA0007.mp3',
    'Audio Track 3.wav',
    'track01.mp3',
    'Neue Aufnahme 7.m4a',
    'Grabación 23.m4a',
    'a3f9c2d17e.mp3',
    'videoplayback.mp4',
    'Karaoke.mp3',
    'Unknown Artist - Track 1.mp3',
    '07.mp3',
    'with lyrics.mp3',
    'Karaoke Version HQ.mp3',
    'Demo 505.mp3',
    'Zoom meeting 2024-03-12.m4a',
    'WhatsApp Audio 2023-11-04 at 18.22.51.m4a',
    'Recording 18.22.05.m4a',
    '',
  ])('finds no song in "%s"', (raw) => {
    expect(namesASong(readSongName(raw))).toBe(false)
  })

  it('never throws, and is quick with a name of any length', () => {
    fc.assert(
      fc.property(fc.string({ unit: 'binary', maxLength: 300 }), (raw) => {
        expect(typeof namesASong(readSongName(raw))).toBe('boolean')
      }),
      { numRuns: 300 },
    )
    const started = performance.now()
    for (const piece of ['a.', 'aB1-', '(', '[a', 'Ab', '- ', '%20', '_1']) {
      readSongName(piece.repeat(500))
    }
    expect(performance.now() - started).toBeLessThan(1000)
  })
})

describe('foldWord', () => {
  it.each([
    ['Grönemeyer', 'Groenemeyer'],
    ['Grönemeyer', 'gronemeyer'],
    ['Đorđe', 'Djordje'],
    ['Đorđe', 'dorde'],
    ['Maná', 'MANA'],
    ["Don't", 'dont'],
    ['Straße', 'Strasse'],
  ])('reads %s and %s as one word', (one, other) => {
    expect(foldWord(one)).toBe(foldWord(other))
  })
})

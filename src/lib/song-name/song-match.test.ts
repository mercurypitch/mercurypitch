// ============================================================
// song-match — a record counts when band and title stand in the name
// ============================================================

import { describe, expect, it } from 'vitest'
import type { LyricsSearchMatch } from '../lrclib-record'
import { editsApart, hasTheTitle, matchesIn, matchRecord, plainTitle, } from './song-match'
import { readSongName } from './song-name'

let ids = 0
const record = (
  artist: string,
  title: string,
  over: Partial<LyricsSearchMatch> = {},
): LyricsSearchMatch => ({ id: ++ids, artist, title, ...over })

const judged = (file: string, artist: string, title: string): string => {
  const match = matchRecord(readSongName(file), record(artist, title))
  return match === null ? 'no' : match.sure ? 'sure' : 'close'
}

describe('one record against a file name', () => {
  it.each([
    ['Audioslave•LikeAStoneCCKaraoke.mp3', 'Audioslave', 'Like a Stone'],
    // Either way round, and with an upload's own additions.
    ['Valerie - Amy Winehouse karaoke.mp3', 'Amy Winehouse', 'Valerie'],
    ['Sia - Chandelier.mp3', 'Sia', 'Sia - Chandelier (Official Video)'],
    ['Lorde Royals.mp3', 'SomeChannel', 'Lorde - Royals'],
    // Another spelling of the same letters.
    ['HerbertGroenemeyerMensch.mp3', 'Herbert Grönemeyer', 'Mensch'],
    ['Djordje Balasevic - Ringispil.mp3', 'Đorđe Balašević', 'Ringišpil'],
    // With or without the article, and with one band of two.
    ['Buggles - Elstree.mp3', 'The Buggles', 'Elstree'],
    ['Santana ft. Rob Thomas - Smooth.mp3', 'Santana, Rob Thomas', 'Smooth'],
    // Filler is a name when it is a part of its own.
    ['Drake - Karaoke.mp3', 'Drake', 'Karaoke'],
    ['Live - Lightning Crashes.mp3', 'Live', 'Lightning Crashes'],
    // The words of its brackets are the name's too.
    ['Ada Lane - North Road (Part 2).mp3', 'Ada Lane', 'North Road, Pt. 2'],
    ['Ada Lane - North Road.mp3', 'Ada Lane', 'North Road (2011 Remaster)'],
    ['Ada Lane - Love Song.mp3', 'Ada Lane', 'Love Song'],
    ['Ada Lane - Sea.mp3', 'Ada Lane', 'Sea (feat. Bo Reed)'],
    ['Ada Lane - 12:51.mp3', 'Ada Lane', '12:51'],
    ['Ada Lane - Sea (Karaoke by Bo Reed).mp3', 'Ada Lane', 'Sea'],
    ['Ada Lane - Sea (Sing King Karaoke).mp3', 'Ada Lane', 'Sea'],
    ['Ada Lane - Sea (Duet Karaoke).mp3', 'Ada Lane', 'Sea'],
    ['Ada Lane - Sea (Color Coded Lyrics).mp3', 'Ada Lane', 'Sea'],
    ['Ada Lane - Sea (Karaoke Lower Key -2).mp3', 'Ada Lane', 'Sea'],
    ['Ada Lane - Sea (Karaoke in A minor).mp3', 'Ada Lane', 'Sea'],
    [
      'Ada Lane - Sea (Karaoke in the Style of Ada Lane).mp3',
      'Ada Lane',
      'Sea',
    ],
    ['Ada Lane - The Sea - 03 - No.mp3', 'Ada Lane', 'No'],
    ['Ada Lane - Sea (Official Video 2019).mp3', 'Ada Lane', 'Sea'],
    ['AdaLane-Sea-KaraokeVersionfromZoomKaraoke.mp3', 'Ada Lane', 'Sea'],
    [
      'Ada Lane - Sea (Swedish Version Lyrics).mp3',
      'Ada Lane',
      'Sea - Swedish Version',
    ],
    ['Ada Lane - Sea (Remix).mp3', 'Ada Lane', 'Sea (Remix)'],
    [
      'Ada Lane - Sea (Japanese Version Lyrics).mp3',
      'Ada Lane',
      'Sea (Japanese Version)',
    ],
    ['Ada Lane - The Sea - 01 - North Road.mp3', 'Ada Lane', 'North Road'],
    ['50-ada-in-north-road-lyrics.mp3', '50 Ada', 'In North Road'],
    ['Ada Lane - North Road radio edit.mp3', 'Ada Lane', 'North Road'],
    ['22 - Ada Lane.mp3', 'Ada Lane', '22'],
    ['Ada Lane 505 lyrics.mp3', 'Ada Lane', '505'],
    // No gaps and no capitals: both inside one long word.
    ['audioslavelikeastone.mp3', 'Audioslave', 'Like a Stone'],
  ])('%s is surely %s, %s', (file, artist, title) => {
    expect(judged(file, artist, title)).toBe('sure')
  })

  it.each([
    ['Metalica - Enter Sandman karaoke.mp3', 'Metallica', 'Enter Sandman'],
    ['Audioslav - Like a ston.mp3', 'Audioslave', 'Like a Stone'],
    // Another song by the same band, one word away.
    ['Ada Lane - Love Song.mp3', 'Ada Lane', 'Love'],
    ['Ada Lane - Not Alone.mp3', 'Ada Lane', 'Alone'],
    ['Ada Lane - North Road 2.mp3', 'Ada Lane', 'North Road'],
    // A bit rate or a key after the title makes it no album.
    ['Ada Lane - Love Song - 2 key lower karaoke.mp3', 'Ada Lane', 'Love'],
    ['Ada Lane - North Road 2 - 320 kbps.mp3', 'Ada Lane', 'North Road'],
    ['Ada Lane - Love Song - 01 - 128 kbps.mp3', 'Ada Lane', 'Love'],
    ['Ada Lane - The Sea - 01 - North Road.mp3', 'Ada Lane', 'The Sea'],
    // The maker's words count when the song is one of them.
    ['Ada Lane (Karaoke by North Road Two).mp3', 'Ada Lane', 'North Road'],
    // Another version of it, whatever else its brackets say.
    ...[
      '(Swedish Version Lyrics)',
      "(Ada's Version Lyrics)",
      '(II Official Video)',
      '(Official RMX)',
      '(Slowed Lyrics)',
      '- Official Swedish Version',
      'ft. Bo Reed Remix',
      'ft. Bo Reed Swedish Version',
      'ft. Bo Reed Part 2',
      '(Turkish Cover)',
      '(Bo Reed cover)',
      '(Karaoke by Zoom - Swedish Version)',
      '- 22',
      '- 06 - 22',
      '- 03 - No',
    ].map((aside) => [
      `Ada Lane - North Road ${aside}.mp3`,
      'Ada Lane',
      'North Road',
    ]),
    ['AdaLane - North Road.mp3', 'Ada Lane', "North Road (Adal's Version)"],
    ['Ada Lane - Sea.mp3', 'Ada Lane', 'Sea (feat. Bo Reed Remix)'],
    ['Ada Lane - North Road.mp3', 'Ada Lane', 'North Road (Remix)'],
    ['Ada Lane - North Road (Remix).mp3', 'Ada Lane', 'North Road'],
    ['Ada Lane - North Road (Part 2 lyrics).mp3', 'Ada Lane', 'North Road'],
    [
      'Ada Lane - North Road (Japanese Version Lyrics).mp3',
      'Ada Lane',
      'North Road',
    ],
    [
      'Ada Lane - North Road (Official English Version).mp3',
      'Ada Lane',
      'North Road',
    ],
    ['Ada Lane - North Road (Part 2).mp3', 'Ada Lane', 'North Road (Part 1)'],
    ['Ada Lane - North Road (Part 2).mp3', 'Ada Lane', 'North Road'],
    ['Ada Lane - North Road.mp3', 'Ada Lane', 'North Road (Spanish Version)'],
    // The name says more than the record explains.
    ['Ada Lane - North Road to the Sea.mp3', 'Ada Lane', 'North Road'],
  ])('%s comes close to %s, %s', (file, artist, title) => {
    expect(judged(file, artist, title)).toBe('close')
  })

  it.each([
    // The one hit LRCLIB had, which the stage used to sing unasked.
    ['Metalica - Enter Sandman karaoke.mp3', 'Karaoke Box', 'Enter Sandman'],
    ['Ada Lane - Zombie.mp3', 'The Cranberries', 'Zombie'],
    ['The Cranberries - Zombie.mp3', 'The Cranberries', 'Linger'],
    // "Karaoke" stands in the name as filler, not as a band.
    ['alanis_morissette_ironic_karaoke.mp3', 'Karaoke', 'Ironic'],
    ['U2 - One.mp3', 'One', 'One'],
    ['Queen.mp3', 'Queen', 'Queen'],
  ])('%s is not %s, %s', (file, artist, title) => {
    expect(judged(file, artist, title)).toBe('no')
  })
})

describe('a list of records', () => {
  it('puts the surest first, and timed lyrics before others', () => {
    const name = readSongName('Ada Lane - North Road.mp3')
    const plain = record('Ada Lane', 'North Road', { plainLyrics: 'words' })
    const empty = record('Ada Lane', 'North Road')
    const timed = record('Ada Lane', 'North Road', {
      syncedLyrics: '[00:01.00]words',
    })
    const other = record('Ada Lane', 'South Road')
    expect(
      matchesIn(name, [other, empty, plain, timed]).map((m) => m.record.id),
    ).toEqual([timed.id, plain.id, empty.id])
  })
})

describe('a title alone', () => {
  it('is found when it is a whole part of the name', () => {
    const wonderwall = record('Oasis', 'Wonderwall')
    expect(hasTheTitle(readSongName('Wonderwall.mp3'), wonderwall)).toBe(true)
    expect(
      hasTheTitle(readSongName('Our Choir - Wonderwall.mp3'), wonderwall),
    ).toBe(true)
    expect(
      hasTheTitle(readSongName('Wonderwall of Sound.mp3'), wonderwall),
    ).toBe(false)
  })
})

describe('plainTitle', () => {
  it.each([
    ['Black (Official Audio)', 'Black'],
    ['Smooth (feat. Rob Thomas) [HD]', 'Smooth'],
    ['Alive - Remastered 2011', 'Alive'],
    ['Queen - Somebody to Love', 'Queen - Somebody to Love'],
    ['(Interlude)', '(Interlude)'],
  ])('%s', (title, plain) => {
    expect(plainTitle(title)).toBe(plain)
  })
})

describe('editsApart', () => {
  it('counts a letter more, less, other or swapped, up to a limit', () => {
    expect(editsApart('metallica', 'metallica', 2)).toBe(0)
    expect(editsApart('metalica', 'metallica', 2)).toBe(1)
    expect(editsApart('zepplin', 'zeppelin', 2)).toBe(1)
    expect(editsApart('teh', 'the', 2)).toBe(1)
    expect(editsApart('nirvana', 'metallica', 2)).toBe(3)
  })
})

describe('what may be put on unasked', () => {
  const certain = (file: string, artist: string, title: string): boolean =>
    matchRecord(readSongName(file), { id: 1, artist, title })?.certain ?? false

  it.each([
    'Ada Lane - North Road.mp3',
    '03 Ada Lane - North Road.mp3',
    'Ada Lane - North Road (Official Video) [HD].mp3',
    'Ada Lane - North Road (Official Audio) 320kbps.mp3',
    'Ada Lane - North Road (Karaoke Version).mp3',
    'Ada Lane - North Road with Lyrics.mp3',
    'North Road - Ada Lane - Instrumental.mp3',
    'AdaLane•NorthRoadCCKaraokeInstrumental[songsite.com].mp3',
  ])('%s', (file) => {
    expect(certain(file, 'Ada Lane', 'North Road')).toBe(true)
  })

  // Wherever the name says more, and whatever that was taken for.
  it.each([
    'Ada Lane - North Road ft. Bo Reed Remix.mp3',
    'Ada Lane - North Road ft. Bo Reed Swedish Version.mp3',
    'Ada Lane - North Road ft. Bo Reed Part 2.mp3',
    'Ada Lane - North Road (Turkish Cover).mp3',
    'Ada Lane - North Road (Karaoke by Zoom - Swedish Version).mp3',
    'Ada Lane - North Road - 22.mp3',
    'Ada Lane - North Road - 06 - 22.mp3',
    'Ada Lane - North Road - 03 - No.mp3',
    'Ada Lane - North Road Live.mp3',
    'Ada Lane - North Road Song - 2 key lower karaoke.mp3',
    'Ada Lane - North Road (II Official Video).mp3',
    'Ada Lane - North Road (Slowed).mp3',
    'Ada Lane - North Road 2.mp3',
    'Ada-Lane-North-Road-Part-2-Live.mp3',
    'Ada-Lane-North-Road-Part-2-320k.mp3',
    'Ada Lane - North Road Remix_1080p.mp3',
    'Ada Lane - North Road Pt2_320kbps.mp3',
    'Ada Lane - North Road With.mp3',
    'Ada Lane - The North Road.mp3',
    'Ada Lane - Die North Road.mp3',
    'Ada Lane - North Road By.mp3',
    'Ada Lane - North Road 2.live.mp3',
    'adalanenorthroadpart2.mp3',
  ])('not for %s', (file) => {
    expect(certain(file, 'Ada Lane', 'North Road')).toBe(false)
  })
})

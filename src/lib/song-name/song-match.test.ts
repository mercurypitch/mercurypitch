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
    ['Ada Lane - North Road (Bo Reed cover).mp3', 'Ada Lane', 'North Road'],
    ['Ada Lane - North Road.mp3', 'Ada Lane', 'North Road (2011 Remaster)'],
    ['Ada Lane - Love Song.mp3', 'Ada Lane', 'Love Song'],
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

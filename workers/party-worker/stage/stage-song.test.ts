import { describe, expect, it } from 'vitest'
import { readTvStageValue } from '@/lib/tv-stage/protocol'
import { stageSong } from './stage-song'

const words = (text: string, from: number) => ({
  text,
  startSec: from,
  words: text.split(' '),
  wordStartsSec: text.split(' ').map((_, index) => from + index),
})

const song = stageSong({
  title: 'A song',
  duration: 60,
  lines: [
    { ...words('one two three', 5), endSec: 10 },
    { ...words('four five', 10), endSec: 30, wordEndsSec: [null, 13] },
    words('six', 30),
  ],
  notes: [
    { midi: 60, startSec: 5, endSec: 6 },
    { midi: Number.NaN, startSec: 7, endSec: 8 },
  ],
})

describe('stage song', () => {
  it('is a message the stage takes, with the bad note left out', () => {
    expect(readTvStageValue(JSON.parse(JSON.stringify(song)))).toEqual(song)
    expect(song.notes).toEqual([{ t0: 5, t1: 6, midi: 60 }])
  })

  it('shows the next line through a long wait, not the one that is over', () => {
    const shown = song.lyrics.map((line) => [
      Math.round(line.at),
      line.current.join(' '),
      line.next,
    ])
    expect(shown).toEqual([
      [0, '', 'one two three'],
      [5, 'one two three', 'four five'],
      [10, 'four five', 'six'],
      [13, '', 'six'],
      [30, 'six', null],
    ])
  })

  it('lights the words one after the other', () => {
    const line = song.lyrics[1]
    const starts = line.words.map(([start]) => Math.round(start))
    expect(starts).toEqual([5, 6, 7])
  })
})

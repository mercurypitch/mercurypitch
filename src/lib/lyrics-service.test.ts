// ============================================================
// Lyrics Service: parsing regressions (empty stamps, multi-stamps, stamp rollover)
// ============================================================

import { describe, expect, it } from 'vitest'
import { buildCanonicalEntries } from '@/lib/canonical-lrc'
import { lineAt } from '@/lib/jam/jam-song'
import { lrcTextToSongLines } from '@/lib/jam/jam-song-sources'
import { writeOutRows } from '@/lib/lrc-saved-rows'
import { lyricLineAt } from '@/lib/lyric-line-at'
import { mapLyricsToMelody, parseLrcFile, parseLrcWordTimings, } from '@/lib/lyrics-service'
import type { MelodyItem } from '@/types'

describe('parseLrcFile empty timestamps', () => {
  it('turns a bare timestamp into an explicit rest so a line clears during an instrumental', () => {
    const lrc = [
      '[00:10.00]Lantern under glass',
      '[00:14.00]',
      '[00:28.00]Paper boats drift',
    ].join('\n')

    const parsed = parseLrcFile(lrc)
    expect(parsed).toEqual([
      { time: 10, text: 'Lantern under glass' },
      { time: 14, text: '~Rest~' },
      { time: 28, text: 'Paper boats drift' },
    ])

    // 14s -> 28s is 14s (< 20s synthetic-rest threshold): without the bare
    // stamp, the first line stayed active through the whole instrumental.
    const canonical = buildCanonicalEntries(parsed, 40)
    const duringInstrumental = lyricLineAt(canonical, 0, 18, 40)
    expect(duringInstrumental).not.toBeNull()
    expect(canonical[duringInstrumental!].type).toBe('rest')
    expect(canonical[duringInstrumental!].gapStart).toBe(14)
    expect(canonical[duringInstrumental!].gapEnd).toBe(28)
  })

  it('treats whitespace-only timestamps the same and shifts them with [offset:]', () => {
    const lrc = [
      '[offset:+500]',
      '[00:10.00]Lantern under glass',
      '[00:14.00]   ',
      '[00:28.00]Paper boats drift',
    ].join('\n')

    expect(parseLrcFile(lrc)).toEqual([
      { time: 9.5, text: 'Lantern under glass' },
      { time: 13.5, text: '~Rest~' },
      { time: 27.5, text: 'Paper boats drift' },
    ])
  })

  it('ends the preceding line in Jam without showing ~Rest~ as a sung row', () => {
    const lrc = [
      '[00:10.00]Lantern under glass',
      '[00:14.00]',
      '[00:28.00]Paper boats drift',
    ].join('\n')

    const songLines = lrcTextToSongLines(lrc)
    expect(songLines.map((l) => l.text)).toEqual([
      'Lantern under glass',
      'Paper boats drift',
    ])
    expect(songLines[0]!.endSec).toBe(14)
    expect(lineAt(songLines, 18)).toBeNull()
  })

  it('does not attach ~Rest~ to a melody note in mapLyricsToMelody', () => {
    // At 120 bpm a beat is half a second: 10 s, 14 s and 28 s.
    const notes = [20, 28, 56].map(
      (startBeat, id): MelodyItem => ({
        id,
        note: { midi: 60, name: 'C', octave: 4, freq: 261.63 },
        startBeat,
        duration: 2,
      }),
    )
    const parsed = parseLrcFile(
      [
        '[00:10.00]Lantern under glass',
        '[00:14.00]',
        '[00:28.00]Paper boats drift',
      ].join('\n'),
    )
    mapLyricsToMelody(notes, parsed, 120)
    expect(notes[0].lyricText).toBe('Lantern under glass')
    expect(notes[1].lyricText).toBeUndefined()
    expect(notes[2].lyricText).toBe('Paper boats drift')
  })
})

describe('parseLrcFile shifted inline stamp minute rollover', () => {
  it('writes 01:00.00 instead of 00:60.00 when a shifted stamp rounds up to a full minute', () => {
    const lrc = [
      '[offset:+4]',
      '[00:58.00]Copper [01:00.00]kites <02:00.00>drift',
    ].join('\n')

    const [line] = parseLrcFile(lrc)
    expect(line.text).toBe('Copper [01:00.00]kites <02:00.00>drift')
  })
})

describe('parseLrcFile multi-timestamp lines', () => {
  it('emits an entry for every leading timestamp in sorted order', () => {
    const lrc = [
      '[00:10.00][00:40.00][01:10.00]Copper kites return',
      '[00:25.00]Velvet moth bridge',
    ].join('\n')

    expect(parseLrcFile(lrc)).toEqual([
      { time: 10, text: 'Copper kites return' },
      { time: 25, text: 'Velvet moth bridge' },
      { time: 40, text: 'Copper kites return' },
      { time: 70, text: 'Copper kites return' },
    ])
  })

  it('applies [offset:] to every timestamp on a multi-timestamp line', () => {
    const lrc = [
      '[offset:+500]',
      '[00:10.00][00:40.00]Copper kites return',
    ].join('\n')

    expect(parseLrcFile(lrc)).toEqual([
      { time: 9.5, text: 'Copper kites return' },
      { time: 39.5, text: 'Copper kites return' },
    ])
  })

  it('keeps both timestamps as rests on an empty multi-timestamp line', () => {
    const lrc = [
      '[00:05.00]Opening verse',
      '[00:10.00][00:40.00]',
      '[00:25.00]Second verse',
    ].join('\n')

    expect(parseLrcFile(lrc)).toEqual([
      { time: 5, text: 'Opening verse' },
      { time: 10, text: '~Rest~' },
      { time: 25, text: 'Second verse' },
      { time: 40, text: '~Rest~' },
    ])
  })

  it('times the words of the one row their stamps belong to', () => {
    expect(
      parseLrcFile(
        '[00:02.00][00:40.00]Copper [00:02.60]kites\n[00:50.00][00:20.00]Tin [00:20.60]parade',
      ),
    ).toEqual([
      { time: 2, text: 'Copper [00:02.60]kites' },
      { time: 20, text: 'Tin [00:20.60]parade' },
      { time: 40, text: 'Copper kites' },
      { time: 50, text: 'Tin parade' },
    ])
  })

  it('reads a second stamp before the next word’s as the first word’s own', () => {
    for (const own of ['00:10.00', '00:10.20']) {
      const rows = parseLrcFile(`[00:10.00][${own}]Copper [00:10.60]kites`)
      expect(rows).toHaveLength(1)
      expect(rows[0].time).toBe(10)
      const text = `[00:10.00][${own}]Copper [00:10.60]kites`
      expect(writeOutRows(text)).toBe(text)
    }
  })

  it('reads a stamp within the second as the word’s own in a line of one word', () => {
    const text = '[00:12.00][00:12.20]Yeah'
    const rows = parseLrcFile(text)
    expect(rows.map(({ time }) => time)).toEqual([12])
    expect(parseLrcWordTimings(rows[0].text, 12)?.words).toEqual(['Yeah'])
    expect(writeOutRows(text)).toBe(text)

    const chorus = '[00:12.00][00:14.00]Yeah'
    expect(parseLrcFile(chorus).map(({ time }) => time)).toEqual([12, 14])
  })

  it('reads a stamp written twice once', () => {
    expect(parseLrcFile('[00:10.00][00:10.00]Copper kites')).toEqual([
      { time: 10, text: 'Copper kites' },
    ])
  })

  it('reads the same rows once they are written out', () => {
    for (const text of [
      '[00:02.00][00:40.00]Copper [00:02.60]kites\n[00:12.00]',
      '[00:02.00][00:40.00]<00:02.00>Copper <00:02.60>kites',
      '[offset:500]\n[00:02.00][00:40.00]Copper [00:02.60]kites',
      '[00:02.00]Copper kites\r\n[00:12.00]\r\n[00:14.00][00:40.00]Velvet moth\r\n',
    ])
      expect(parseLrcFile(writeOutRows(text))).toEqual(parseLrcFile(text))
  })
})

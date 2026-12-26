// ============================================================
// Lyrics Service — parsing regressions (empty stamps, multi-stamps, stamp rollover)
// ============================================================

import { describe, expect, it } from 'vitest'
import { buildCanonicalEntries } from '@/lib/canonical-lrc'
import { lineAt } from '@/lib/jam/jam-song'
import { lrcTextToSongLines } from '@/lib/jam/jam-song-sources'
import { lyricLineAt } from '@/lib/lyric-line-at'
import { mapLyricsToMelody, parseLrcFile } from '@/lib/lyrics-service'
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
    const notes: MelodyItem[] = [
      { id: '1', midi: 60, noteName: 'C4', startBeat: 20, duration: 2 }, // 10s..11s at 120bpm
      { id: '2', midi: 62, noteName: 'D4', startBeat: 28, duration: 2 }, // 14s..15s at 120bpm
      { id: '3', midi: 64, noteName: 'E4', startBeat: 56, duration: 2 }, // 28s..29s at 120bpm
    ]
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
})

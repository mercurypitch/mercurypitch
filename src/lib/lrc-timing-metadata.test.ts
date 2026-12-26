// ============================================================
// LRC timing metadata — line re-sorting and [offset:] alignment
// ============================================================

import { createRoot } from 'solid-js'
import { describe, expect, it, vi } from 'vitest'
import { loadLyricsFromDb } from '@/db/services/lyrics-db-service'
import { useStemMixerLyricsController } from '@/features/stem-mixer/useStemMixerLyricsController'
import { lrcTextToSongLines } from '@/lib/jam/jam-song-sources'
import { parseLrcTimingMetadata, withLrcTimingMetadata, } from '@/lib/lrc-timing-metadata'
import { parseLrcFile } from '@/lib/lyrics-service'
import { lyricsfileToStoredLrc, parseLyricsfile, serialiseLyricsfile, } from '@/lib/lyricsfile'

describe('parseLrcTimingMetadata when an import re-sorts lines', () => {
  it('moves word ends and sweeps with their lines when parseLrcFile re-sorts', () => {
    const lrc = withLrcTimingMetadata(
      [
        '[00:20.00] Second [00:20.50] verse',
        '[00:10.00] First [00:10.40] verse',
      ].join('\n'),
      {
        wordEndTimings: {
          0: [20.4, 21.1],
          1: [10.3, 10.9],
        },
        wordSweepTimings: {
          0: { 1: [{ time: 20.8, progress: 0.5 }] },
          1: { 0: [{ time: 10.2, progress: 0.5 }] },
        },
      },
    )

    const lines = parseLrcFile(lrc)
    expect(lines.map((l) => l.time)).toEqual([10, 20])

    const meta = parseLrcTimingMetadata(lrc)
    expect(meta?.wordEndTimings).toEqual({
      0: [10.3, 10.9],
      1: [20.4, 21.1],
    })
    expect(meta?.wordSweepTimings).toEqual({
      0: { 0: [{ time: 10.2, progress: 0.5 }] },
      1: { 1: [{ time: 20.8, progress: 0.5 }] },
    })
  })

  it('does not leave stale keys behind when only one of the re-sorted lines had word ends', () => {
    const secondEnds: number[] = []
    secondEnds[1] = 21.2
    const lrc = withLrcTimingMetadata(
      [
        '[00:20.00] Second [00:20.50] verse',
        '[00:10.00] First [00:10.40] verse',
      ].join('\n'),
      {
        wordEndTimings: { 0: secondEnds },
        wordSweepTimings: {},
      },
    )

    const meta = parseLrcTimingMetadata(lrc)
    expect(meta?.wordEndTimings[0]).toBeUndefined()
    expect(meta?.wordEndTimings[1]?.[1]).toBe(21.2)
    expect(0 in (meta?.wordEndTimings[1] ?? [])).toBe(false)
  })

  it('keeps word ends on the right lines through a .lyricsfile upload and reload', async () => {
    const rawLyricsfile = serialiseLyricsfile({
      lines: [
        { time: 20, text: 'Second verse' },
        { time: 10, text: 'First verse' },
      ],
      wordTimings: { 0: [20, 20.5], 1: [10, 10.4] },
      wordEndTimings: { 0: [20.4, 21.1], 1: [10.3, 10.9] },
      wordSweepTimings: {
        0: { 1: [{ time: 20.8, progress: 0.5 }] },
      },
    })
    const parsed = await parseLyricsfile(rawLyricsfile)
    expect(parsed).not.toBeNull()
    const storedLrc = lyricsfileToStoredLrc(parsed!)
    const sessionId = 'unsorted-lyricsfile-upload'

    await createRoot(async (dispose) => {
      const ctl = useStemMixerLyricsController({
        sessionId,
        songTitle: 'Unsorted Import',
        duration: () => 60,
        playing: () => false,
        elapsed: () => 0,
        seekToWithWindow: () => {},
      })
      ctl.handleLyricsUpload({
        text: storedLrc,
        format: 'lrc',
        filename: 'unsorted.lrc',
      })

      expect(ctl.lrcLines().map((l) => l.time)).toEqual([10, 20])
      expect(ctl.wordEndTimings()).toEqual({
        0: [10.3, 10.9],
        1: [20.4, 21.1],
      })
      expect(ctl.wordSweepTimings()).toEqual({
        1: { 1: [{ time: 20.8, progress: 0.5 }] },
      })
      dispose()
    })

    await vi.waitFor(async () => {
      expect(await loadLyricsFromDb(sessionId)).not.toBeNull()
    })

    // Reopen from DB: the saved version keeps the remapped word ends without
    // re-swapping them back.
    await createRoot(async (dispose) => {
      const ctl = useStemMixerLyricsController({
        sessionId,
        songTitle: 'Unsorted Import',
        duration: () => 60,
        playing: () => false,
        elapsed: () => 0,
        seekToWithWindow: () => {},
      })
      await ctl.loadLyrics()
      expect(ctl.lrcLines().map((l) => l.time)).toEqual([10, 20])
      expect(ctl.wordEndTimings()).toEqual({
        0: [10.3, 10.9],
        1: [20.4, 21.1],
      })
      expect(ctl.wordSweepTimings()).toEqual({
        1: { 1: [{ time: 20.8, progress: 0.5 }] },
      })
      dispose()
    })
  })

  it('keeps word ends on the right lines in Jam Room for unsorted LRC text', () => {
    const lrc = withLrcTimingMetadata(
      [
        '[00:20.00] Second [00:20.50] verse',
        '[00:10.00] First [00:10.40] verse',
      ].join('\n'),
      {
        wordEndTimings: { 0: [20.4, 21.1], 1: [10.3, 10.9] },
        wordSweepTimings: {},
      },
    )

    const songLines = lrcTextToSongLines(lrc)
    expect(songLines[0]).toMatchObject({
      text: 'First verse',
      wordEndsSec: [10.3, 10.9],
    })
    expect(songLines[1]).toMatchObject({
      text: 'Second verse',
      wordEndsSec: [20.4, 21.1],
    })
  })
})

describe('parseLrcTimingMetadata honouring [offset:]', () => {
  it('shifts word ends and sweeps by [offset:] while preserving sparse holes', () => {
    const ends: number[] = []
    ends[1] = 10.9
    const lrc = withLrcTimingMetadata(
      ['[offset:+500]', '[00:10.00] Copper [00:10.40] kites'].join('\n'),
      {
        wordEndTimings: { 0: ends },
        wordSweepTimings: {
          0: {
            1: [
              { time: 10.4, progress: 0 },
              { time: 10.9, progress: 1 },
            ],
          },
        },
      },
    )

    const meta = parseLrcTimingMetadata(lrc)
    expect(meta?.wordEndTimings[0]?.[1]).toBe(10.4)
    expect(0 in (meta?.wordEndTimings[0] ?? [])).toBe(false)
    expect(meta?.wordSweepTimings[0][1]).toEqual([
      { time: 9.9, progress: 0 },
      { time: 10.4, progress: 1 },
    ])
  })

  it('shifts word ends later for a negative [offset:] and clamps large positive offsets at 0', () => {
    const later = withLrcTimingMetadata(
      ['[offset:-500]', '[00:10.00] Copper [00:10.40] kites'].join('\n'),
      { wordEndTimings: { 0: [10.3, 10.9] }, wordSweepTimings: {} },
    )
    expect(parseLrcTimingMetadata(later)?.wordEndTimings).toEqual({
      0: [10.8, 11.4],
    })

    const clamped = withLrcTimingMetadata(
      ['[offset:+5000]', '[00:02.00] Copper'].join('\n'),
      {
        wordEndTimings: { 0: [2.5] },
        wordSweepTimings: { 0: { 0: [{ time: 2.2, progress: 0.5 }] } },
      },
    )
    expect(parseLrcTimingMetadata(clamped)).toEqual({
      wordEndTimings: { 0: [0] },
      wordSweepTimings: { 0: { 0: [{ time: 0, progress: 0.5 }] } },
    })
  })

  it('moves both starts and ends on upload and does not double-shift on reload', async () => {
    const rawLyricsfile = serialiseLyricsfile({
      metadata: { offsetMs: 500 },
      lines: [{ time: 10, text: 'Copper kites' }],
      wordTimings: { 0: [10, 10.4] },
      wordEndTimings: { 0: [10.3, 10.9] },
      wordSweepTimings: {
        0: { 1: [{ time: 10.65, progress: 0.5 }] },
      },
    })
    const parsed = await parseLyricsfile(rawLyricsfile)
    expect(parsed).not.toBeNull()
    const storedLrc = lyricsfileToStoredLrc(parsed!)
    const sessionId = 'offset-lyricsfile-upload'

    await createRoot(async (dispose) => {
      const ctl = useStemMixerLyricsController({
        sessionId,
        songTitle: 'Offset Import',
        duration: () => 60,
        playing: () => false,
        elapsed: () => 0,
        seekToWithWindow: () => {},
      })
      ctl.handleLyricsUpload({
        text: storedLrc,
        format: 'lrc',
        filename: 'offset.lrc',
      })

      expect(ctl.canonicalLrcLines()[1]?.wordTimes).toEqual([9.5, 9.9])
      expect(ctl.wordEndTimings()).toEqual({ 0: [9.8, 10.4] })
      expect(ctl.wordSweepTimings()).toEqual({
        0: { 1: [{ time: 10.15, progress: 0.5 }] },
      })
      dispose()
    })

    await vi.waitFor(async () => {
      expect(await loadLyricsFromDb(sessionId)).not.toBeNull()
    })

    await createRoot(async (dispose) => {
      const ctl = useStemMixerLyricsController({
        sessionId,
        songTitle: 'Offset Import',
        duration: () => 60,
        playing: () => false,
        elapsed: () => 0,
        seekToWithWindow: () => {},
      })
      await ctl.loadLyrics()

      expect(ctl.canonicalLrcLines()[1]?.wordTimes).toEqual([9.5, 9.9])
      expect(ctl.wordEndTimings()).toEqual({ 0: [9.8, 10.4] })
      expect(ctl.wordSweepTimings()).toEqual({
        0: { 1: [{ time: 10.15, progress: 0.5 }] },
      })
      dispose()
    })
  })

  it('shifts word ends in Jam Room for an LRC with [offset:]', () => {
    const lrc = withLrcTimingMetadata(
      ['[offset:+500]', '[00:10.00] Copper [00:10.40] kites'].join('\n'),
      { wordEndTimings: { 0: [10.3, 10.9] }, wordSweepTimings: {} },
    )
    const [line] = lrcTextToSongLines(lrc)
    expect(line).toMatchObject({
      startSec: 9.5,
      wordStartsSec: [9.5, 9.9],
      wordEndsSec: [9.8, 10.4],
    })
  })
})

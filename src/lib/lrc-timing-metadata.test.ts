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

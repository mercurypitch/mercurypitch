// ── "Download LRC for music players" writes Enhanced LRC ─────────────────
//
// Drives the real store and the real controller: saves a song's lyrics,
// presses the download, and reads back the file it would have saved. The
// builder's own cases are in lrc-generator.test.ts; this holds the wiring,
// which is where a word-end store or an imported offset could go missing.

import { createRoot } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { saveLyricsToDb } from '@/db/services/lyrics-db-service'
import type { StemMixerLyricsController } from '@/features/stem-mixer/useStemMixerLyricsController'
import { useStemMixerLyricsController } from '@/features/stem-mixer/useStemMixerLyricsController'
import { withLrcTimingMetadata } from '@/lib/lrc-timing-metadata'

type Download =
  | 'handleDownloadEnhancedLrc'
  | 'handleDownloadLrc'
  | 'handleDownloadLyricsfile'

/** Run one download and hand back the file name and text it would have saved. */
async function download(
  sessionId: string,
  which: Download,
  songTitle = 'Marmalade Lighthouse',
  before: (controller: StemMixerLyricsController) => void = () => {},
): Promise<{ name: string; text: string }> {
  let file: Blob | null = null
  let name = ''
  URL.createObjectURL = vi.fn((blob: Blob) => {
    file = blob
    return 'blob:enhanced-lrc-export-test'
  })
  URL.revokeObjectURL = vi.fn()
  // The download's click would navigate, which jsdom does not do.
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    name = this.download
  })
  await createRoot(async (dispose) => {
    const controller = useStemMixerLyricsController({
      sessionId,
      songTitle,
      duration: () => 60,
      playing: () => false,
      elapsed: () => 0,
      seekToWithWindow: () => {},
    })
    await controller.loadLyrics()
    before(controller)
    controller[which]()
    dispose()
  })
  if (file === null) throw new Error('the export wrote no file')
  // jsdom's Blob has no text(); its FileReader reads one.
  const blob: Blob = file
  const text = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error ?? new Error('unreadable'))
    reader.readAsText(blob)
  })
  return { name, text }
}

const { createObjectURL, revokeObjectURL } = URL
afterEach(() => {
  URL.createObjectURL = createObjectURL
  URL.revokeObjectURL = revokeObjectURL
  vi.restoreAllMocks()
})

describe('Download LRC for music players', () => {
  it('writes the stored timings as Enhanced LRC, rests and line ends as bare stamps', async () => {
    const sessionId = 'enhanced-lrc-export-wiring'
    const kitesEnds: number[] = []
    kitesEnds[2] = 4.1
    await saveLyricsToDb(sessionId, {
      text: withLrcTimingMetadata(
        [
          '[00:02.00] Copper [00:02.50] kites [00:03.20] drift',
          '[00:06.00] ~Rest~',
          '[00:09.00] Velvet moth parade',
          '[00:12.00] Pickled [00:12.40] thunder',
        ].join('\n'),
        { wordEndTimings: { 0: kitesEnds }, wordSweepTimings: {} },
      ),
      format: 'lrc',
      filename: 'marmalade.lrc',
    })

    const { name, text } = await download(
      sessionId,
      'handleDownloadEnhancedLrc',
    )

    expect(name).toBe('marmalade.lrc')
    expect(text.split('\n')).toEqual([
      '[ti:Marmalade Lighthouse]',
      '[00:02.00]<00:02.00>Copper <00:02.50>kites <00:03.20>drift',
      // The authored end; the rest after it is the same silence.
      '[00:04.10]',
      '[00:09.00]Velvet moth parade',
      '[00:12.00]<00:12.00>Pickled <00:12.40>thunder',
    ])
  })

  it('writes the times the singer sees for a file with an offset tag, and no tag', async () => {
    const sessionId = 'enhanced-lrc-export-offset'
    await saveLyricsToDb(sessionId, {
      text: [
        '[offset:+500]',
        '[00:10.00] Copper [00:10.50] kites',
        '[00:14.00] Velvet moth',
      ].join('\n'),
      format: 'lrc',
      filename: 'offset.lrc',
    })

    const enhanced = await download(sessionId, 'handleDownloadEnhancedLrc')
    expect(enhanced.text.split('\n')).toEqual([
      '[ti:Marmalade Lighthouse]',
      '[00:09.50]<00:09.50>Copper <00:10.00>kites',
      '[00:13.50]Velvet moth',
    ])
    expect(enhanced.text).not.toContain('[offset:')

    // The MercuryPitch LRC writes the same shifted times, also with no tag.
    const own = await download(sessionId, 'handleDownloadLrc')
    expect(own.text).toContain('[00:09.50] Copper [00:10.00] kites')
    expect(own.text).not.toContain('[offset:')
  })

  it('keeps a line in its place when a reopened song has a word without a time', async () => {
    const sessionId = 'enhanced-lrc-export-gap'
    // Saving turns the missing first word into null.
    await saveLyricsToDb(sessionId, {
      text: [
        '[00:14.00] Velvet moth parade',
        '[00:40.00] Pickled thunder hums',
      ].join('\n'),
      format: 'lrc',
      filename: 'gap.lrc',
      wordTimings: { 1: [undefined, 40.7] },
    })
    const { text } = await download(sessionId, 'handleDownloadEnhancedLrc')
    expect(text.split('\n').slice(1)).toEqual([
      '[00:14.00]Velvet moth parade',
      '[00:40.00]Pickled <00:40.70>thunder hums',
    ])
  })

  it.each([
    // The panel counts the rows it shows, so an intro's rest is one of them.
    ['in a song that starts at once', 1, 0],
    ['after an intro', 12, 1],
  ])(
    'leaves the last line of a repeated block up while it is sung again, %s',
    async (when, start, firstRow) => {
      const sessionId = `enhanced-lrc-export-repeat ${when}`
      const mothEnds: number[] = []
      mothEnds[1] = start + 4.5
      const stamp = (secs: number) => `[00:${secs.toFixed(2).padStart(5, '0')}]`
      await saveLyricsToDb(sessionId, {
        text: withLrcTimingMetadata(
          [
            `${stamp(start)} Copper ${stamp(start + 0.5)} kites`,
            `${stamp(start + 3)} Velvet ${stamp(start + 3.5)} moth`,
            '[00:30.00] Pickled thunder',
          ].join('\n'),
          { wordEndTimings: { 1: mothEnds }, wordSweepTimings: {} },
        ),
        format: 'lrc',
        filename: 'repeat.lrc',
      })
      const end = `\n${stamp(start + 4.5)}\n`
      const once = await download(sessionId, 'handleDownloadEnhancedLrc')
      expect(once.text).toContain(end)

      const thrice = await download(
        sessionId,
        'handleDownloadEnhancedLrc',
        undefined,
        (controller) => {
          controller.setMarkStartLine(firstRow)
          controller.setMarkEndLine(firstRow + 2)
          controller.handleMarkBlock('Chorus', 3)
        },
      )
      expect(thrice.text).not.toContain(end)
    },
  )

  it('does the same for a block that was marked before the lyrics were timed', async () => {
    // Untimed lyrics show no rests, so this block counts the lines alone.
    const sessionId = 'enhanced-lrc-export-marked-first'
    const mothEnds: number[] = []
    mothEnds[1] = 16.5
    await saveLyricsToDb(sessionId, {
      text: withLrcTimingMetadata(
        [
          '[00:12.00] Copper kites',
          '[00:15.00] Velvet moth',
          '[00:30.00] Pickled thunder',
        ].join('\n'),
        { wordEndTimings: { 1: mothEnds }, wordSweepTimings: {} },
      ),
      format: 'lrc',
      filename: 'marked.lrc',
      blocks: [
        { id: 'b1', label: 'Chorus', lineIndices: [0, 1], repeatCount: 3 },
      ],
      blockInstances: { b1: [[0, 1]] },
    })
    const { text } = await download(sessionId, 'handleDownloadEnhancedLrc')
    expect(text).toContain('[00:15.00]Velvet moth')
    expect(text).not.toContain('[00:16.50]')
  })

  it('leaves both lines without an end when a block could mean either', async () => {
    // Marked on untimed lyrics, this block is lines 1 and 2; counted in the
    // rows after timing, with the intro's rest, it is lines 0 and 1. Which of
    // the two isn't saved, so neither last line may claim to be over.
    const sessionId = 'enhanced-lrc-export-marked-first-later'
    const mothEnds: number[] = []
    mothEnds[1] = 16.5
    const thunderEnds: number[] = []
    thunderEnds[1] = 19.5
    await saveLyricsToDb(sessionId, {
      text: withLrcTimingMetadata(
        [
          '[00:12.00] Copper kites',
          '[00:15.00] Velvet moth',
          '[00:18.00] Pickled thunder',
          '[00:30.00] Paper boats',
        ].join('\n'),
        {
          wordEndTimings: { 1: mothEnds, 2: thunderEnds },
          wordSweepTimings: {},
        },
      ),
      format: 'lrc',
      filename: 'marked.lrc',
      blocks: [
        { id: 'b1', label: 'Chorus', lineIndices: [1, 2], repeatCount: 3 },
      ],
      blockInstances: { b1: [[1, 2]] },
    })
    const { text } = await download(sessionId, 'handleDownloadEnhancedLrc')
    expect(text).not.toContain('[00:16.50]')
    expect(text).not.toContain('[00:19.50]')
  })

  it.each([
    ['Marmalade Lighthouse.mp3', '[ti:Marmalade Lighthouse]'],
    ['Mr. Marmalade', '[ti:Mr. Marmalade]'],
    ['Unknown', '[00:01.00]Copper kites'],
  ])('writes the title of a song opened as %s', async (songTitle, first) => {
    const sessionId = 'enhanced-lrc-export-title'
    await saveLyricsToDb(sessionId, {
      text: '[00:01.00] Copper kites',
      format: 'lrc',
      filename: 'title.lrc',
    })
    const { text } = await download(
      sessionId,
      'handleDownloadEnhancedLrc',
      songTitle,
    )
    expect(text.split('\n')[0]).toBe(first)
  })

  it('writes plain lyrics with the word times they were given', async () => {
    const sessionId = 'enhanced-lrc-export-plain'
    await saveLyricsToDb(sessionId, {
      text: 'Copper kites\n\nVelvet moth',
      format: 'txt',
      filename: 'plain.txt',
      wordTimings: { 0: [2, 2.5], 2: [7, 7.6] },
    })
    const { name, text } = await download(
      sessionId,
      'handleDownloadEnhancedLrc',
    )
    expect(name).toBe('plain.lrc')
    expect(text.split('\n').slice(1)).toEqual([
      '[00:02.00]<00:02.00>Copper <00:02.50>kites',
      '[00:07.00]<00:07.00>Velvet <00:07.60>moth',
    ])
  })

  it('writes lyrics nobody has timed as plain text, not all at 00:00', async () => {
    const sessionId = 'enhanced-lrc-export-untimed'
    await saveLyricsToDb(sessionId, {
      text: 'Copper kites\n\nVelvet moth',
      format: 'txt',
      filename: 'untimed.txt',
    })
    const { text } = await download(sessionId, 'handleDownloadEnhancedLrc')
    expect(text).toBe('Copper kites\n\nVelvet moth')
  })

  it('writes them as plain text after a round trip through the own LRC too', async () => {
    const before = 'enhanced-lrc-export-untimed-before'
    await saveLyricsToDb(before, {
      text: 'Copper kites\n\nVelvet moth',
      format: 'txt',
      filename: 'untimed.txt',
    })
    const { text: ownLrc } = await download(before, 'handleDownloadLrc')
    expect(ownLrc).toContain('[00:00.00] Copper kites')
    const sessionId = 'enhanced-lrc-export-untimed-again'
    await saveLyricsToDb(sessionId, {
      text: ownLrc,
      format: 'lrc',
      filename: 'untimed.lrc',
    })
    const { text } = await download(sessionId, 'handleDownloadEnhancedLrc')
    expect(text).toBe('Copper kites\nVelvet moth')
  })

  it('writes no file when there is nothing to sing', async () => {
    const sessionId = 'enhanced-lrc-export-empty'
    await saveLyricsToDb(sessionId, {
      text: '[00:01.00] ~Rest~',
      format: 'lrc',
      filename: 'empty.lrc',
    })
    await expect(
      download(sessionId, 'handleDownloadEnhancedLrc'),
    ).rejects.toThrow('the export wrote no file')
  })

  it('leaves the lyricsfile its own name', async () => {
    const sessionId = 'enhanced-lrc-export-lyricsfile'
    await saveLyricsToDb(sessionId, {
      text: '[00:01.00] Copper kites',
      format: 'lrc',
      filename: 'marmalade.lrc',
    })
    const { name } = await download(sessionId, 'handleDownloadLyricsfile')
    expect(name).toBe('marmalade.lyricsfile')
  })

  it('gives the two LRC downloads names of their own, the plain one to the players', async () => {
    const sessionId = 'enhanced-lrc-export-distinct-names'
    await saveLyricsToDb(sessionId, {
      text: '[00:01.00] Copper kites',
      format: 'lrc',
      filename: 'marmalade.lrc',
    })
    // A music player looks for the song's own name with .lrc after it.
    const players = await download(sessionId, 'handleDownloadEnhancedLrc')
    expect(players.name).toBe('marmalade.lrc')
    const own = await download(sessionId, 'handleDownloadLrc')
    expect(own.name).toBe('marmalade.mercurypitch.lrc')

    // Brought back in, the app's own file gives the same names again.
    const reimported = 'enhanced-lrc-export-reimported-name'
    await saveLyricsToDb(reimported, {
      text: '[00:01.00] Copper kites',
      format: 'lrc',
      filename: own.name,
    })
    expect((await download(reimported, 'handleDownloadLrc')).name).toBe(
      own.name,
    )
    expect((await download(reimported, 'handleDownloadEnhancedLrc')).name).toBe(
      players.name,
    )
    expect((await download(reimported, 'handleDownloadLyricsfile')).name).toBe(
      'marmalade.lyricsfile',
    )
  })

  it.each([
    ['Marmalade Lighthouse.mp3', '  title: "Marmalade Lighthouse"'],
    ['Mr. Marmalade', '  title: "Mr. Marmalade"'],
    ['Unknown', null],
  ])(
    'strips audio extensions from the .lyricsfile title for %s',
    async (songTitle, expectedLine) => {
      const sessionId = `lyricsfile-title-${songTitle}`
      await saveLyricsToDb(sessionId, {
        text: '[00:01.00] Copper kites',
        format: 'lrc',
        filename: 'marmalade.lrc',
      })
      const { text } = await download(
        sessionId,
        'handleDownloadLyricsfile',
        songTitle,
      )
      if (expectedLine === null) {
        expect(text).not.toContain('title:')
      } else {
        expect(text.split('\n')).toContain(expectedLine)
      }
    },
  )
})

// ============================================================
// Lyrics controller: rests and repeated blocks when a song is mapped anew
// ============================================================

import { createRoot } from 'solid-js'
import { beforeEach, describe, expect, it } from 'vitest'
import { saveLyricsToDb } from '@/db/services/lyrics-db-service'
import { genProgressKey, lyricsIdentity } from './lrc-gen-progress'
import { useStemMixerLyricsController } from './useStemMixerLyricsController'

const WITH_RESTS = [
  '[00:10.00]Copper [00:10.50]kites',
  '[00:12.00]',
  '[00:14.00]Velvet [00:14.50]moth',
  '[00:16.00]',
  '[00:20.00]Pickled [00:20.50]thunder',
].join('\n')

async function withController(
  sessionId: string,
  run: (
    ctl: ReturnType<typeof useStemMixerLyricsController>,
    sing: (at: number) => void,
  ) => Promise<void> | void,
): Promise<void> {
  let now = 0
  await createRoot(async (dispose) => {
    const ctl = useStemMixerLyricsController({
      sessionId,
      songTitle: 'Copper Kites',
      duration: () => 120,
      playing: () => false,
      elapsed: () => now,
      seekToWithWindow: () => {},
    })
    await run(ctl, (at) => {
      // A rest takes a tap as well and keeps no time from it.
      while (
        ctl.canonicalLrcLines()[ctl.lrcGenLineIdx()]?.type === 'rest' &&
        ctl.lrcGenMode()
      )
        ctl.handleNextLine()
      now = at
      ctl.handleNextLine()
    })
    dispose()
  })
}

const rowsOf = (ctl: ReturnType<typeof useStemMixerLyricsController>) =>
  ctl
    .lrcLines()
    .map(
      ({ time, text }) =>
        `${time} ${text.replace(/ ?\[[^\]]+\]/g, ' ').replace(/ +/g, ' ')}`,
    )

beforeEach(() => localStorage.clear())

describe('rests of a song that is mapped anew', () => {
  for (const [ms, rows] of [
    [
      2500,
      ['12.5 Copper kites', '14.5 ~Rest~', '16.5 Velvet moth', '18.5 ~Rest~'],
    ],
    [
      -2500,
      ['7.5 Copper kites', '9.5 ~Rest~', '11.5 Velvet moth', '13.5 ~Rest~'],
    ],
  ] as const) {
    it(`move along when the whole song moves by ${ms} ms`, async () => {
      await withController(`rests-shift${ms}`, (ctl) => {
        ctl.handleLyricsUpload({
          text: WITH_RESTS,
          format: 'lrc',
          filename: 'kites.lrc',
        })
        ctl.startLrcGen()
        expect(ctl.shiftGenTimings(ms)).toBeCloseTo(ms / 1000)
        ctl.handleLrcGenFinish()

        expect(rowsOf(ctl).slice(0, 4)).toEqual(rows)
        const start = 10 + ms / 1000
        expect(ctl.wordTimings()[0]).toEqual([start, start + 0.5])
        expect(ctl.wordTimings()[1]).toBeUndefined()
        expect(ctl.wordTimings()[2]).toEqual([start + 4, start + 4.5])
      })
    })
  }

  it('stand between the lines that were tapped, and nowhere else', async () => {
    await withController('rests-tapped', (ctl, sing) => {
      ctl.handleLyricsUpload({
        text: WITH_RESTS.replace(/ \[[^\]]+\]/g, ' '),
        format: 'lrc',
        filename: 'kites.lrc',
      })
      ctl.startLrcGen()
      ctl.setLrcTimingOffsetMs(0)
      ctl.setLrcGenPass('lines')
      sing(12.5)
      sing(16.5)
      sing(22.5)

      expect(rowsOf(ctl)).toEqual([
        '12.5 Copper kites',
        '14.5 ~Rest~',
        '16.5 Velvet moth',
        '18.5 ~Rest~',
        '22.5 Pickled thunder',
      ])
    })
  })

  it('stay where they are in the lines nobody touched', async () => {
    await withController('rests-untouched', (ctl, sing) => {
      ctl.handleLyricsUpload({
        text: WITH_RESTS,
        format: 'lrc',
        filename: 'kites.lrc',
      })
      ctl.startLrcGen()
      ctl.setLrcTimingOffsetMs(0)
      ctl.setLrcGenPass('lines')
      sing(10.2)
      ctl.handleLrcGenFinish()

      expect(rowsOf(ctl).slice(2)).toEqual([
        '14 Velvet moth',
        '16 ~Rest~',
        '20 Pickled thunder',
      ])
    })
  })
})

describe('a repeated block', () => {
  it('stays on its lines when untimed lyrics are mapped over an intro', async () => {
    await withController('block-then-mapped', (ctl, sing) => {
      ctl.handleLyricsUpload({
        text: 'Copper kites\nVelvet moth\nTin parade\nPickled thunder',
        format: 'txt',
        filename: 'kites.txt',
      })
      ctl.setMarkStartLine(1)
      ctl.setMarkEndLine(3)
      ctl.handleMarkBlock('Chorus', 2)
      ctl.startLrcGen()
      ctl.setLrcTimingOffsetMs(0)
      ctl.setLrcGenPass('lines')
      for (const at of [10, 14, 17, 60]) sing(at)

      const rows = ctl.canonicalLrcLines()
      expect(ctl.blocks()[0].lineIndices.map((row) => rows[row].text)).toEqual([
        'Velvet moth',
        'Tin parade',
      ])
      // 38.5 is the middle of the silence, and the second pass takes 6 s.
      expect(rows.at(-2)).toMatchObject({ type: 'rest', time: 44.5 })
    })
  })

  it('is over with its first tap where it comes again, a rest inside or not', async () => {
    await withController('block-with-rest', (ctl, sing) => {
      const chorus = (at: number) =>
        `[00:${at}.00]Copper kites\n[00:${at + 1}.00]\n[00:${at + 3}.00]Velvet moth\n`
      ctl.handleLyricsUpload({
        text: `${chorus(11)}${chorus(21)}[00:30.00]Tin parade`,
        format: 'lrc',
        filename: 'kites.lrc',
      })
      // Row 0 is the rest the app puts before the first line.
      ctl.setMarkStartLine(1)
      ctl.setMarkEndLine(4)
      ctl.handleMarkBlock('Chorus', 1)
      ctl.startLrcGen()
      ctl.setLrcGenPass('lines')
      for (const at of [11.5, 14.5, 21.5]) sing(at)

      const row = ctl.canonicalLrcLines()[ctl.lrcGenLineIdx()]
      expect(row.text).toBe('Tin parade')
    })
  })

  it('leaves the rest after it alone when nothing was edited', async () => {
    const sessionId = 'block-rest-saved-again'
    await saveLyricsToDb(sessionId, {
      text: '[00:01.00] Copper kites\n[00:03.00] Velvet moth\n[00:05.00] ~Rest~\n[00:40.00] Pickled thunder',
      format: 'lrc',
      filename: 'kites.lrc',
    })
    await withController(sessionId, async (ctl) => {
      await ctl.loadLyrics()
      ctl.setMarkStartLine(0)
      ctl.setMarkEndLine(2)
      ctl.handleMarkBlock('Chorus', 2)
      const shown = ctl.canonicalLrcLines()[2].time
      expect(shown).toBeGreaterThan(5)
      for (let i = 0; i < 3; i++) {
        ctl.toggleEditMode()
        ctl.handleSaveEdits()
        expect(ctl.lrcLines()[2]).toEqual({ time: 5, text: '~Rest~' })
        expect(ctl.canonicalLrcLines()[2].time).toBe(shown)
      }
      ctl.startLrcGen()
      ctl.shiftGenTimings(1000)
      ctl.handleLrcGenFinish()
      expect(ctl.lrcLines()[2]).toEqual({ time: 6, text: '~Rest~' })
    })
  })
})

describe('a mapping left half-way before rests were written out', () => {
  it('goes on where it was, each time on its own line', async () => {
    const sessionId = 'half-way'
    const text =
      '[00:01.00]Copper kites\n[00:03.00]\n[00:04.00]Velvet moth\n[00:05.00]Tin parade'
    await saveLyricsToDb(sessionId, {
      text,
      format: 'lrc',
      filename: 'kites.lrc',
    })
    localStorage.setItem(
      genProgressKey(sessionId),
      JSON.stringify({
        lineTimes: [1.5, 4.5, null],
        wordTimings: { 1: [4.5, 4.8] },
        wordEndTimings: {},
        wordSweepTimings: {},
        lineIdx: 2,
        wordIdx: 0,
        touchedLines: [0, 1],
        lyricsIdentity: lyricsIdentity(text),
      }),
    )
    await withController(sessionId, async (ctl) => {
      await ctl.loadLyrics()
      ctl.startLrcGen()

      expect(ctl.lrcGenLineIdx()).toBe(3)
      expect(ctl.lrcGenLineTimes()[0]).toBe(1.5)
      expect(ctl.lrcGenLineTimes()[2]).toBe(4.5)
      expect(ctl.lrcGenWordTimings()[2]).toEqual([4.5, 4.8])
      expect(ctl.lrcGenWordTimings()[1]).toBeUndefined()
    })
  })
})

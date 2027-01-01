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
    sing: (at: number, what?: 'line' | 'word') => void,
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
    await run(ctl, (at, what = 'line') => {
      // A rest takes a tap as well and keeps no time from it.
      while (
        ctl.canonicalLrcLines()[ctl.lrcGenLineIdx()]?.type === 'rest' &&
        ctl.lrcGenMode()
      )
        ctl.handleNextLine()
      now = at
      if (what === 'word') ctl.handleNextWord()
      else ctl.handleNextLine()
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
      ctl.setLrcTimingOffsetMs(0)
      ctl.setLrcGenPass('lines')
      for (const at of [11.5, 14.5, 21.5]) sing(at)

      const next = ctl.lrcGenLineIdx()
      expect(ctl.canonicalLrcLines()[next].text).toBe('Tin parade')
      // Its second line, past the rest, has its time from the first pass.
      expect(ctl.lrcGenLineTimes()[next - 1]).toBe(24.5)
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

describe('a repeated block where it comes again', () => {
  const SONG = [
    'Copper kites',
    'Velvet moth',
    'Tin parade',
    'Pickled thunder',
    'Paper moon',
    'Velvet moth',
    'Tin parade',
    'Pickled thunder',
    'Copper again',
  ]
  const timed = (starts: readonly number[]): string =>
    starts.map((at, i) => `[00:${at}.00]${SONG[i]}`).join('\n')
  const markChorus = (ctl: ReturnType<typeof useStemMixerLyricsController>) => {
    const first = ctl
      .canonicalLrcLines()
      .findIndex((row) => row.text === 'Velvet moth')
    const start = first === -1 ? 1 : first
    ctl.setMarkStartLine(start)
    ctl.setMarkEndLine(start + 3)
    ctl.handleMarkBlock('Chorus', 1)
  }

  it('takes the time of every line from the first one, moved to the tap', async () => {
    await withController('block-again-lines', (ctl, sing) => {
      ctl.handleLyricsUpload({
        text: SONG.join('\n'),
        format: 'txt',
        filename: 'kites.txt',
      })
      markChorus(ctl)
      ctl.startLrcGen()
      ctl.setLrcTimingOffsetMs(0)
      ctl.setLrcGenPass('lines')
      for (const at of [10, 14, 17, 21, 26, 34]) sing(at)

      expect(ctl.lrcGenLineTimes().slice(5, 8)).toEqual([34, 37, 41])
      const view = ctl.genViewData().slice(5, 8)
      expect(view.map((row) => row.isSessionMapped)).toEqual([true, true, true])
      // The next tap is the line after the chorus.
      expect(ctl.lrcGenLineIdx()).toBe(8)

      sing(50)
      expect(rowsOf(ctl).filter((row) => !row.endsWith('~Rest~'))).toEqual([
        '10 Copper kites',
        '14 Velvet moth',
        '17 Tin parade',
        '21 Pickled thunder',
        '26 Paper moon',
        '34 Velvet moth',
        '37 Tin parade',
        '41 Pickled thunder',
        '50 Copper again',
      ])
    })
  })

  it('takes the words of every line too', async () => {
    await withController('block-again-words', (ctl, sing) => {
      ctl.handleLyricsUpload({
        text: SONG.join('\n'),
        format: 'txt',
        filename: 'kites.txt',
      })
      markChorus(ctl)
      ctl.startLrcGen()
      ctl.setLrcTimingOffsetMs(0)
      const word = (at: number) => sing(at, 'word')
      for (const at of [10, 10.5, 14, 14.5, 17, 17.5, 21, 21.5, 26, 26.5])
        word(at)
      word(34)

      expect(ctl.lrcGenWordTimings()[5]).toEqual([34, 34.5])
      expect(ctl.lrcGenWordTimings()[6]).toEqual([37, 37.5])
      expect(ctl.lrcGenWordTimings()[7]).toEqual([41, 41.5])
      expect(ctl.lrcGenLineIdx()).toBe(8)
    })
  })

  it('keeps the times it has when the song is finished without touching it', async () => {
    // The second chorus is sung a little differently: 35, 39, 42.
    const starts = [10, 14, 17, 21, 26, 35, 39, 42, 50]
    await withController('block-again-kept', (ctl, sing) => {
      ctl.handleLyricsUpload({
        text: timed(starts),
        format: 'lrc',
        filename: 'kites.lrc',
      })
      markChorus(ctl)
      ctl.startLrcGen()
      ctl.setLrcTimingOffsetMs(0)
      ctl.setLrcGenPass('lines')
      sing(10.5)
      ctl.handleLrcGenFinish()

      expect(
        ctl
          .lrcLines()
          .filter((line) => line.text !== '~Rest~')
          .map((line) => line.time),
      ).toEqual([10.5, ...starts.slice(1)])
    })
  })

  it('takes the words at the finish, each line from its own start', async () => {
    const starts = [10, 14, 17, 21, 26, 35, 39, 42, 50]
    await withController('block-again-finish-words', (ctl, sing) => {
      ctl.handleLyricsUpload({
        text: timed(starts),
        format: 'lrc',
        filename: 'kites.lrc',
      })
      markChorus(ctl)
      ctl.startLrcGen()
      ctl.setLrcTimingOffsetMs(0)
      for (const at of [10, 10.5, 14, 14.5, 17, 17.5, 21, 21.5])
        sing(at, 'word')
      ctl.handleLrcGenFinish()

      const line = (text: string) =>
        ctl.lrcLines().findLastIndex((row) => row.text.startsWith(text))
      expect(ctl.wordTimings()[line('Velvet')]).toEqual([35, 35.5])
      expect(ctl.wordTimings()[line('Tin')]).toEqual([39, 39.5])
      expect(ctl.wordTimings()[line('Pickled')]).toEqual([42, 42.5])
    })
  })

  /** The song as plain text, its chorus marked, ready for the line pass. */
  const mapFromText = (
    ctl: ReturnType<typeof useStemMixerLyricsController>,
  ) => {
    ctl.handleLyricsUpload({
      text: SONG.join('\n'),
      format: 'txt',
      filename: 'kites.txt',
    })
    markChorus(ctl)
    ctl.startLrcGen()
    ctl.setLrcTimingOffsetMs(0)
    ctl.setLrcGenPass('lines')
  }
  const lastRow = (
    ctl: ReturnType<typeof useStemMixerLyricsController>,
    text: string,
  ) => ctl.canonicalLrcLines().findLastIndex((row) => row.text === text)
  /** The times of the chorus's three lines where it comes again. */
  const repeat = (ctl: ReturnType<typeof useStemMixerLyricsController>) =>
    ['Velvet moth', 'Tin parade', 'Pickled thunder'].map(
      (text) => ctl.lrcGenLineTimes()[lastRow(ctl, text)],
    )

  it('times one line alone when that is the one tapped', async () => {
    await withController('block-again-second-line', (ctl, sing) => {
      mapFromText(ctl)
      for (const at of [10, 14, 17, 21, 26, 34]) sing(at)
      ctl.handleLyricLineClick(6)
      sing(38)
      expect(ctl.lrcGenLineTimes().slice(5, 8)).toEqual([34, 38, 41])

      ctl.handleLyricLineClick(7)
      sing(42)
      expect(ctl.lrcGenLineTimes().slice(5, 8)).toEqual([34, 38, 42])
      expect(ctl.lrcGenLineIdx()).toBe(8)
    })
  })

  it('times one line alone after Redo line too', async () => {
    await withController('block-again-redo', (ctl, sing) => {
      mapFromText(ctl)
      for (const at of [10, 14, 17, 21, 26, 34]) sing(at)
      ctl.handleRedoCurrentLine()
      sing(42)
      expect(ctl.lrcGenLineTimes().slice(5, 8)).toEqual([34, 37, 42])
    })
  })

  it('times the words of one line alone when its first word is tapped', async () => {
    await withController('block-again-second-words', (ctl, sing) => {
      mapFromText(ctl)
      ctl.setLrcGenPass('all')
      for (const at of [10, 10.5, 14, 14.5, 17, 17.5, 21, 21.5, 26, 26.5, 34])
        sing(at, 'word')
      ctl.focusGenWord(6, 0)
      sing(38, 'word')
      sing(38.7, 'word')
      expect(ctl.lrcGenLineTimes().slice(5, 8)).toEqual([34, 38, 41])
      expect(ctl.lrcGenWordTimings()[6]).toEqual([38, 38.7])
      expect(ctl.lrcGenWordTimings()[7]).toEqual([41, 41.5])
    })
  })

  // A gap of 36 s inside the first chorus and none in the second: the song is
  // saved with a rest in one of them.
  const withOneRest = (
    ctl: ReturnType<typeof useStemMixerLyricsController>,
    sing: (at: number) => void,
  ) => {
    mapFromText(ctl)
    ctl.handleLyricLineClick(5)
    for (const at of [70, 73, 77]) sing(at)
    ctl.handleLyricLineClick(0)
    for (const at of [5, 7, 43, 47, 52]) sing(at)
    if (ctl.lrcGenMode()) ctl.handleLrcGenFinish()
    ctl.startLrcGen()
    ctl.setLrcTimingOffsetMs(0)
    ctl.setLrcGenPass('lines')
    const first = ctl
      .canonicalLrcLines()
      .findIndex((row) => row.text === 'Velvet moth')
    expect(ctl.canonicalLrcLines()[first + 1].type).toBe('rest')
    expect(ctl.canonicalLrcLines()[lastRow(ctl, 'Tin parade') - 1].text).toBe(
      'Velvet moth',
    )
    return first
  }

  it('keeps its own later times when only its start is set right', async () => {
    await withController('block-again-start', (ctl, sing) => {
      withOneRest(ctl, sing)
      expect(repeat(ctl)).toEqual([70, 73, 77])
      ctl.handleLyricLineClick(lastRow(ctl, 'Velvet moth'))
      sing(70.3)
      expect(repeat(ctl)).toEqual([70.3, 73, 77])
    })
  })

  const fromSong = (
    ctl: ReturnType<typeof useStemMixerLyricsController>,
    text: string,
  ) => {
    ctl.handleLyricsUpload({ text, format: 'lrc', filename: 'kites.lrc' })
    markChorus(ctl)
    ctl.startLrcGen()
    ctl.setLrcTimingOffsetMs(0)
  }

  it('keeps its own times after the whole song was shifted', async () => {
    const starts = [10, 14, 17, 21, 26, 35, 39, 42, 50]
    await withController('block-again-shifted', (ctl, sing) => {
      fromSong(ctl, timed(starts))
      ctl.setLrcGenPass('lines')
      ctl.shiftGenTimings(10)
      expect(repeat(ctl)).toEqual([35.01, 39.01, 42.01])
      ctl.handleLyricLineClick(lastRow(ctl, 'Velvet moth'))
      sing(35.2)
      expect(repeat(ctl)).toEqual([35.2, 39.01, 42.01])
    })
  })

  it('moves the words of the tapped line along with it', async () => {
    const song = timed([10, 14, 17, 21, 26, 35, 39, 42, 50])
      .replace('[00:14.00]Velvet moth', '[00:14.00]Velvet [00:14.50]moth')
      .replace('[00:35.00]Velvet moth', '[00:35.00]Velvet [00:36.80]moth')
    await withController('block-again-own-words', (ctl, sing) => {
      fromSong(ctl, song)
      ctl.setLrcGenPass('lines')
      const row = ctl
        .canonicalLrcLines()
        .findLastIndex((entry) => entry.text.startsWith('Velvet'))
      expect(ctl.lrcGenWordTimings()[row]).toEqual([35, 36.8])
      ctl.handleLyricLineClick(row)
      sing(35.2)
      expect(ctl.lrcGenWordTimings()[row]).toEqual([35.2, 37])
    })
  })

  it('opens the folded row while the cursor stands on a later line of it', async () => {
    await withController('block-again-open', (ctl, sing) => {
      mapFromText(ctl)
      for (const at of [10, 14, 17, 21, 26, 34]) sing(at)
      const folded = () =>
        ctl
          .genViewData()
          .slice(5, 8)
          .map((row) => row.isPlaceholder)
      expect(folded()).toEqual([true, true, true])
      ctl.handleRedoCurrentLine()
      expect(ctl.lrcGenLineIdx()).toBe(7)
      expect(folded()).toEqual([false, false, false])
      sing(42)
      expect(folded()).toEqual([true, true, true])
    })
  })

  it('spares a later line set by hand when its start is tapped again', async () => {
    await withController('block-again-by-hand', (ctl, sing) => {
      mapFromText(ctl)
      for (const at of [10, 14, 17, 21, 26, 34]) sing(at)
      ctl.handleLyricLineClick(6)
      sing(38)
      ctl.handleLyricLineClick(5)
      sing(34.1)
      expect(ctl.lrcGenLineTimes().slice(5, 8)).toEqual([34.1, 38, 42])
      // Sung after that line, the start has no use for its time.
      ctl.handleLyricLineClick(5)
      sing(50)
      expect(ctl.lrcGenLineTimes().slice(5, 8)).toEqual([50, 53, 57])
    })
  })

  it('leaves a line open that would pass the next one set by hand', async () => {
    await withController('block-again-no-room', (ctl, sing) => {
      mapFromText(ctl)
      for (const at of [10, 14, 17, 21, 26, 34]) sing(at)
      ctl.handleLyricLineClick(7)
      sing(39)
      ctl.handleLyricLineClick(5)
      sing(36.5)
      expect(ctl.lrcGenLineTimes().slice(5, 8)).toEqual([36.5, undefined, 39])
    })
  })

  it('keeps words tapped by hand in a repeat when its start is tapped again', async () => {
    await withController('block-again-hand-words', (ctl, sing) => {
      mapFromText(ctl)
      for (const at of [10, 14, 17, 21, 26, 34]) sing(at)
      ctl.setLrcGenPass('words')
      ctl.handleLyricLineClick(5)
      // While its words are tapped the repeat is open, its first line too.
      expect(ctl.genViewData()[5].isPlaceholder).toBe(false)
      for (const at of [34.9, 38.1, 41.2]) sing(at, 'word')
      ctl.setLrcGenPass('lines')
      ctl.handleLyricLineClick(5)
      sing(34.1)
      expect(ctl.lrcGenLineTimes().slice(5, 8)).toEqual([34.1, 37, 41])
      expect([5, 6, 7].map((row) => ctl.lrcGenWordTimings()[row])).toEqual([
        [34.1, 35],
        [37, 38.1],
        [41, 41.2],
      ])
    })
  })

  const SUNG = [10, 14, 17, 21, 26, 35, 39, 42, 50]
  /** When the repeat's lines start in the finished lyrics. */
  const saved = (ctl: ReturnType<typeof useStemMixerLyricsController>) =>
    ['Velvet', 'Tin', 'Pickled'].map(
      (word) =>
        ctl.lrcLines().findLast((row) => row.text.startsWith(word))?.time,
    )

  it('keeps the tap itself, later than the next line though it is', async () => {
    await withController('block-again-late-tap', (ctl, sing) => {
      fromSong(ctl, timed(SUNG))
      ctl.setLrcGenPass('lines')
      ctl.handleLyricLineClick(lastRow(ctl, 'Velvet moth'))
      sing(39.5)
      expect(repeat(ctl)).toEqual([39.5, 39, 42])
      ctl.handleLrcGenFinish()
      expect(saved(ctl)[0]).toBe(39.5)
    })
  })

  it('finishes a line left open between the two beside it', async () => {
    await withController('block-again-open-line', (ctl, sing) => {
      fromSong(ctl, timed(SUNG))
      ctl.setLrcGenPass('lines')
      const first = ctl
        .canonicalLrcLines()
        .findIndex((row) => row.text === 'Velvet moth')
      ctl.handleLyricLineClick(first)
      for (const at of [14.1, 17.1, 21.1]) sing(at)
      ctl.handleLyricLineClick(lastRow(ctl, 'Velvet moth'))
      sing(35.2)
      ctl.handleLyricLineClick(lastRow(ctl, 'Pickled thunder'))
      sing(40.5)
      ctl.handleLyricLineClick(lastRow(ctl, 'Velvet moth'))
      sing(37.6)
      expect(repeat(ctl)).toEqual([37.6, undefined, 40.5])
      ctl.handleLrcGenFinish()
      const [velvet, tin, pickled] = saved(ctl)
      expect([velvet, pickled]).toEqual([37.6, 40.5])
      expect(tin).toBeGreaterThan(37.6)
      expect(tin).toBeLessThan(40.5)
    })
  })

  it('starts the copied words with their line', async () => {
    const song = timed(SUNG)
      .replace('[00:14.00]Velvet moth', '[00:14.00]Velvet [00:14.50]moth')
      .replace('[00:17.00]Tin parade', '[00:17.00]Tin [00:17.50]parade')
      .replace('[00:21.00]Pickled', '[00:21.00]Pickled [00:21.50]')
    await withController('block-again-moved-lines', (ctl, sing) => {
      fromSong(ctl, song)
      ctl.setLrcGenPass('lines')
      const row = (word: string, last = true) => {
        const at = (entry: { text: string }) => entry.text.startsWith(word)
        const rows = ctl.canonicalLrcLines()
        return last ? rows.findLastIndex(at) : rows.findIndex(at)
      }
      ctl.handleLyricLineClick(row('Velvet', false))
      for (const at of [15.5, 18.5, 22.5]) sing(at)
      ctl.handleLyricLineClick(row('Velvet'))
      sing(35.2)
      expect(
        ['Velvet', 'Tin', 'Pickled'].map(
          (word) => ctl.lrcGenWordTimings()[row(word)],
        ),
      ).toEqual([
        [35.2, 35.7],
        [38.2, 38.7],
        [42.2, 42.7],
      ])
    })
  })

  it('has room for its own words where the lines after it move too', async () => {
    await withController('block-again-room', (ctl, sing) => {
      mapFromText(ctl)
      for (const at of [10, 14, 17, 21, 26, 34]) sing(at)
      ctl.setLrcGenPass('words')
      ctl.handleLyricLineClick(5)
      sing(34.9, 'word')
      ctl.setLrcGenPass('lines')
      ctl.handleLyricLineClick(5)
      sing(36.5)
      expect(ctl.lrcGenWordTimings()[5]).toEqual([36.5, 37.4])
    })
  })

  it('saves a copied line where it was set right, its words with it', async () => {
    await withController('block-again-set-right', (ctl, sing) => {
      mapFromText(ctl)
      ctl.setLrcGenPass('all')
      for (const at of [10, 10.5, 14, 14.5, 17, 17.5, 21, 21.5, 26, 26.5, 34])
        sing(at, 'word')
      ctl.setLrcGenPass('lines')
      ctl.handleLyricLineClick(7)
      sing(41.6)
      expect(ctl.lrcGenWordTimings()[7]).toEqual([41.6, 42.1])
      ctl.handleLrcGenFinish()
      expect(saved(ctl)).toEqual([34, 37, 41.6])
    })
  })

  it('saves a line of any song where the pass of lines set it', async () => {
    const song = timed(SUNG).replace(
      '[00:14.00]Velvet moth',
      '[00:14.00]Velvet [00:14.50]moth',
    )
    await withController('line-pass-moves-words', (ctl, sing) => {
      ctl.handleLyricsUpload({ text: song, format: 'lrc', filename: 'k.lrc' })
      ctl.startLrcGen()
      ctl.setLrcTimingOffsetMs(0)
      ctl.setLrcGenPass('lines')
      const first = () =>
        ctl
          .canonicalLrcLines()
          .findIndex((row) => row.text.startsWith('Velvet'))
      ctl.handleLyricLineClick(first())
      sing(15.5)
      ctl.handleLrcGenFinish()
      const line = ctl
        .lrcLines()
        .findIndex((row) => row.text.startsWith('Velvet'))
      expect(ctl.lrcLines()[line].time).toBe(15.5)
      expect(ctl.wordTimings()[line]).toEqual([15.5, 16])
    })
  })

  it('makes way for the line after the repeat, sung or from the song', async () => {
    const after = (ctl: ReturnType<typeof useStemMixerLyricsController>) =>
      ctl.lrcLines().find((row) => row.text === 'Copper again')?.time
    await withController('block-again-next-sung', (ctl, sing) => {
      mapFromText(ctl)
      for (const at of [10, 14, 17, 21, 26, 34, 40.6]) sing(at)
      const [velvet, tin, pickled] = saved(ctl)
      expect([velvet, tin, after(ctl)]).toEqual([34, 37, 40.6])
      expect(pickled).toBeGreaterThan(37)
      expect(pickled).toBeLessThan(40.6)
    })
    await withController('block-again-next-in-song', (ctl, sing) => {
      fromSong(ctl, timed([10, 14, 17, 21, 26, 35, 39, 42, 43]))
      ctl.setLrcGenPass('lines')
      ctl.handleLyricLineClick(
        ctl.canonicalLrcLines().findIndex((row) => row.text === 'Velvet moth'),
      )
      for (const at of [14, 17, 21]) sing(at)
      ctl.handleLyricLineClick(lastRow(ctl, 'Velvet moth'))
      sing(37)
      expect(repeat(ctl)).toEqual([37, 40, 44])
      ctl.handleLrcGenFinish()
      expect([...saved(ctl), after(ctl)]).toEqual([37, 40, 42, 43])
    })
  })

  it('keeps the start of a line that is left halfway through', async () => {
    await withController('block-again-left-early', (ctl, sing) => {
      mapFromText(ctl)
      ctl.setLrcGenPass('all')
      for (const at of [10, 10.5, 14, 14.5, 17]) sing(at, 'word')
      // Its second word is not tapped: on to the next line instead.
      sing(18.9)
      for (const at of [21, 21.5, 26, 26.5, 34]) sing(at, 'word')
      expect(ctl.lrcGenLineTimes().slice(1, 8)).toEqual([
        14, 17, 21, 26, 34, 37, 41,
      ])
    })
  })

  it('does not take a line for mapped that was only stepped over', async () => {
    await withController('block-again-stepped-over', (ctl, sing) => {
      const song = SUNG.map((at, i) => {
        const [first, second] = SONG[i].split(' ')
        return `[00:${at}.00]${first} [00:${at}.60]${second}`
      }).join('\n')
      fromSong(ctl, song)
      const row = (word: string) =>
        ctl
          .canonicalLrcLines()
          .findLastIndex((entry) => entry.text.startsWith(word))
      ctl.setLrcGenPass('words')
      ctl.handleLyricLineClick(0)
      // "Next Line" down to the repeat, without a word tapped.
      for (const at of [10.2, 14.2, 17.2, 21.2, 26.2]) sing(at)
      ctl.setLrcGenPass('lines')
      ctl.handleLyricLineClick(row('Velvet'))
      sing(35.2)
      expect(ctl.lrcGenLineTimes()[row('Tin')]).toBe(39)
      expect(ctl.lrcGenWordTimings()[row('Tin')]).toEqual([39, 39.6])
    })
  })

  it('keeps the lines in order when the start is tapped past the next one', async () => {
    await withController('block-again-late-words', (ctl, sing) => {
      fromSong(ctl, timed(SUNG))
      ctl.setLrcGenPass('words')
      ctl.handleLyricLineClick(
        ctl.canonicalLrcLines().findIndex((row) => row.text === 'Velvet moth'),
      )
      for (const at of [14.5, 17.5, 21.5]) sing(at, 'word')
      ctl.setLrcGenPass('lines')
      ctl.handleLyricLineClick(lastRow(ctl, 'Velvet moth'))
      sing(39.5)
      ctl.handleLrcGenFinish()
      const order = ctl.lrcLines().map((row) => row.text.split(' ')[0])
      expect(order.slice(-4)).toEqual(['Velvet', 'Tin', 'Pickled', 'Copper'])
      expect(saved(ctl)[0]).toBe(39.5)
    })
  })

  it('takes line for line what was mapped anew, past a rest in one of them', async () => {
    await withController('block-again-one-rest', (ctl, sing) => {
      const first = withOneRest(ctl, sing)
      ctl.handleLyricLineClick(first)
      for (const at of [7, 10.5, 14]) sing(at)
      ctl.handleLyricLineClick(lastRow(ctl, 'Velvet moth'))
      sing(70.3)
      expect(repeat(ctl)).toEqual([70.3, 73.8, 77.3])
    })
  })

  it('takes the words at the finish after a pass of lines and one of words', async () => {
    await withController('block-again-two-passes', (ctl, sing) => {
      mapFromText(ctl)
      for (const at of [10, 14, 17, 21, 26, 34]) sing(at)
      ctl.setLrcGenPass('words')
      for (const at of [10.5, 14.5, 17.5, 21.5]) sing(at, 'word')
      ctl.handleLrcGenFinish()

      const line = (text: string) =>
        ctl.lrcLines().findLastIndex((row) => row.text.startsWith(text))
      expect(ctl.wordTimings()[line('Velvet')]).toEqual([34, 34.5])
      expect(ctl.wordTimings()[line('Tin')]).toEqual([37, 37.5])
      expect(ctl.wordTimings()[line('Pickled')]).toEqual([41, 41.5])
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

// ============================================================
// Lyrics controller — songs saved before empty stamps became rests
// ============================================================
//
// Blocks are saved by screen row and word times by line. A stamp with nothing
// after it used to be dropped, and a line with two stamps used to be one, so
// what a song saved then counts fewer rows than its text has now.

import { createRoot } from 'solid-js'
import { describe, expect, it } from 'vitest'
import type { LyricsData } from '@/db/services/lyrics-db-service'
import { loadLyricsFromDb, saveLyricsToDb, } from '@/db/services/lyrics-db-service'
import { useStemMixerLyricsController } from './useStemMixerLyricsController'

type Controller = ReturnType<typeof useStemMixerLyricsController>

async function opened(
  sessionId: string,
  look: (ctl: Controller) => Promise<void> | void,
): Promise<void> {
  await createRoot(async (dispose) => {
    const ctl = useStemMixerLyricsController({
      sessionId,
      songTitle: 'Copper Kites',
      duration: () => 120,
      playing: () => false,
      elapsed: () => 0,
      seekToWithWindow: () => {},
    })
    await ctl.loadLyrics()
    await look(ctl)
    dispose()
  })
}

/** The words on the rows a block was marked on. */
function covered(ctl: Controller): string[] {
  const rows = ctl.canonicalLrcLines()
  return ctl.blocks()[0].lineIndices.map((row) => rows[row].text)
}

/** Each line that has word times, and its times. */
function wordsAt(ctl: Controller): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(ctl.wordTimings()).map(([i, times]) => [
      ctl.lrcLines()[Number(i)]?.text,
      times,
    ]),
  )
}

/**
 * The rows as the version before read them: an empty stamp is no line, and
 * only a line's first stamp counts.
 */
function readBefore(text: string): string[] {
  return text.split('\n').flatMap((raw) => {
    const m = /^\[(\d{1,3}):(\d{2})(?:[.:](\d{2,3}))?\](.*)/.exec(raw)
    const body = m?.[4].trim() ?? ''
    return body === '' ? [] : [body]
  })
}

const WITH_REST = [
  '[00:02.00] Copper kites',
  '[00:05.00]',
  '[00:08.00] Velvet moth',
  '[00:11.00] Pickled thunder',
  '[00:14.00] Paper lantern',
].join('\n')

const block = (rows: number[], instances: number[][]) => ({
  blocks: [{ id: 'b1', label: 'Chorus', lineIndices: rows, repeatCount: 2 }],
  blockInstances: { b1: instances },
})

const save = async (id: string, data: Partial<LyricsData>): Promise<void> =>
  saveLyricsToDb(id, {
    text: WITH_REST,
    format: 'lrc',
    filename: 'kites.lrc',
    ...data,
  })

describe('a song saved before empty stamps became rests', () => {
  it('keeps a block on the lines it was marked on', async () => {
    await save('rows-block', block([1, 2], [[1, 2]]))
    await opened('rows-block', (ctl) => {
      expect(covered(ctl)).toEqual(['Velvet moth', 'Pickled thunder'])
    })
  })

  it('keeps every place a block is sung at', async () => {
    const text = [
      '[00:02.00] Velvet moth',
      '[00:04.00] Pickled thunder',
      '[00:06.00]',
      '[00:09.00] Copper kites',
      '[00:11.00] Velvet moth',
      '[00:13.00] Pickled thunder',
    ].join('\n')
    // The block's own rows are kept one by one, any other as [start, end).
    await save('rows-places', {
      text,
      ...block(
        [0, 1],
        [
          [0, 1],
          [3, 5],
        ],
      ),
    })
    await opened('rows-places', (ctl) => {
      const rows = ctl.canonicalLrcLines().map((row) => row.text)
      const again = ctl.blockInstances().b1[1]
      expect(rows.slice(again[0], again[1])).toEqual([
        'Velvet moth',
        'Pickled thunder',
      ])
    })
  })

  it('keeps word times on their line, in every saved version', async () => {
    const wordTimings = { 1: [8, 8.7], 3: [14, 14.9] }
    await save('rows-words', {
      wordTimings,
      versions: [
        {
          kind: 'edited',
          text: WITH_REST,
          wordTimings,
          wordEndTimings: { 1: [8.5, 9.4] },
          createdAt: 2,
        },
        { kind: 'imported', text: WITH_REST, createdAt: 1 },
      ],
      activeVersionKind: 'edited',
    })
    await opened('rows-words', (ctl) => {
      const words = { 'Velvet moth': [8, 8.7], 'Paper lantern': [14, 14.9] }
      expect(wordsAt(ctl)).toEqual(words)
      expect(ctl.wordEndTimings()).toEqual({ 2: [8.5, 9.4] })
      ctl.switchVersion('imported')
      ctl.switchVersion('edited')
      expect(wordsAt(ctl)).toEqual(words)
    })
  })

  it('keeps word times when one line was sung at two stamps', async () => {
    const text = [
      '[00:02.00][00:08.00]Velvet moth',
      '[00:05.00]Copper kites',
      '[00:11.00]Paper lantern',
    ].join('\n')
    await save('rows-twice', {
      text,
      wordTimings: { 1: [5, 5.5], 2: [11, 11.5] },
    })
    await opened('rows-twice', (ctl) => {
      expect(ctl.lrcLines().map((line) => line.text)).toEqual([
        'Velvet moth',
        'Copper kites',
        'Velvet moth',
        'Paper lantern',
      ])
      expect(wordsAt(ctl)).toEqual({
        'Copper kites': [5, 5.5],
        'Paper lantern': [11, 11.5],
      })
    })
  })

  it('saves it so that the version before reads the same rows, and moves it once', async () => {
    await save('rows-once', block([1, 2], [[1, 2]]))
    let rows: string[] = []
    await opened('rows-once', (ctl) => {
      rows = ctl.lrcLines().map((line) => line.text)
    })
    await expect
      .poll(async () => (await loadLyricsFromDb('rows-once'))?.text)
      .not.toBe(WITH_REST)
    const saved = await loadLyricsFromDb('rows-once')
    expect(readBefore(saved?.text ?? '')).toEqual(rows)
    await opened('rows-once', (ctl) => {
      expect(covered(ctl)).toEqual(['Velvet moth', 'Pickled thunder'])
    })
  })

  it('leaves a record alone that has nothing to write out', async () => {
    const text = '[ti:Kites]\n[00:02.00] Copper kites\n[00:05.00] ~Rest~\n'
    await save('rows-same', { text, wordTimings: { 0: [2, 2.6] } })
    await opened('rows-same', (ctl) => {
      expect(wordsAt(ctl)).toEqual({ 'Copper kites': [2, 2.6] })
    })
    expect((await loadLyricsFromDb('rows-same'))?.text).toBe(text)
  })
})

describe('a new import', () => {
  it('is saved with its rests written out and a line for every stamp', async () => {
    await opened('rows-import', async (ctl) => {
      ctl.handleLyricsUpload({
        text: '[00:02.00][00:08.00]Velvet moth\n[00:05.00]\n[00:11.00] Copper kites',
        format: 'lrc',
        filename: 'moth.lrc',
      })
      const rows = ctl.lrcLines().map((line) => line.text)
      expect(rows).toEqual([
        'Velvet moth',
        '~Rest~',
        'Velvet moth',
        'Copper kites',
      ])
      await expect
        .poll(async () => (await loadLyricsFromDb('rows-import'))?.text)
        .toBe(
          '[00:02.00] Velvet moth\n[00:08.00] Velvet moth\n[00:05.00] ~Rest~\n[00:11.00] Copper kites',
        )
    })
  })
})

/**
 * Other lyrics for a song that has some: on the stage at once, stored only by
 * "Keep these", and the song's own back as they were by "Old lyrics".
 */
import { createRoot } from 'solid-js'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { LyricsData } from '@/db/services/lyrics-db-service'
import type { TimedNote } from '@/lib/lyrics-automap'
import type { LyricsSearchMatch } from '@/lib/lyrics-service'
import { notifications } from '@/stores/notifications-store'
import { useStemMixerLyricsController } from './useStemMixerLyricsController'

const db = vi.hoisted(() => ({
  record: null as unknown,
  saves: 0,
  answer: [] as unknown,
  oneRecord: null as null | (() => Promise<unknown>),
  /** What a kept record waits for on its way into the store. */
  landing: Promise.resolve() as Promise<void>,
  full: false,
}))

vi.mock('@/db/services/lyrics-db-service', () => ({
  loadLyricsFromDb: () => Promise.resolve(structuredClone(db.record)),
  saveLyricsToDb: (_: string, record: unknown) => {
    db.record = structuredClone(record)
    db.saves++
    return Promise.resolve()
  },
  saveLyricsToDbStrict: async (_: string, record: unknown) => {
    await db.landing
    if (db.full) throw new DOMException('full', 'QuotaExceededError')
    db.record = structuredClone(record)
    db.saves++
  },
  deleteLyricsFromDb: () => Promise.resolve(),
}))
vi.mock('@/lib/song-name/ask-lrclib', () => ({
  askLrclib: () => Promise.resolve(db.answer),
}))

const OWN =
  '[00:01.00]Paper boats are leaving\n[00:05.00]Nobody waves from the pier\n'
const OTHER =
  '[00:02.00]Lanterns on the water\n[00:06.00]Every one has a name\n[00:09.00]None of them is mine\n'

/** The song's own: timed by hand, a repeat marked, its words with times. */
const byHand = (): LyricsData => ({
  text: OWN,
  format: 'lrc',
  filename: 'Paper Boats.lrc',
  wordTimings: { 0: [1.2, 1.9, 2.4, 3.1] },
  blocks: [{ id: 'b1', label: 'Chorus', lineIndices: [1], repeatCount: 2 }],
  blockInstances: { b1: [[1]] },
  fontSize: 1,
  versions: [
    { kind: 'imported', text: 'Paper boats are leaving', createdAt: 1 },
    {
      kind: 'edited',
      text: OWN,
      wordTimings: { 0: [1.2, 1.9, 2.4, 3.1] },
      wordEndTimings: { 0: [1.8, 2.3, 3, 4] },
      createdAt: 2,
    },
  ],
  activeVersionKind: 'edited',
  autoTimeDeclined: true,
})
const match: LyricsSearchMatch = {
  id: 7,
  artist: 'Odd Harbor',
  title: 'Lanterns',
  duration: 204,
  syncedLyrics: OTHER,
}

vi.mock('@/lib/lrclib-record', async (original) => ({
  ...(await original<object>()),
  fetchLyricsByIdOutcome: () => db.oneRecord?.(),
}))

type Controller = ReturnType<typeof useStemMixerLyricsController>

const onStage = (c: Controller) => ({
  lines: c.lrcLines().map((line) => [line.time, line.text]),
  words: c.wordTimings(),
  wordEnds: c.wordEndTimings(),
  blocks: c.blocks(),
  repeats: c.blockInstances(),
  versions: c.lyricsVersions(),
  kind: c.activeVersionKind(),
})

async function withSong(
  record: LyricsData | null,
  run: (c: Controller) => Promise<void> | void,
  notes: readonly TimedNote[] = [],
): Promise<void> {
  db.record = record
  await createRoot(async (dispose) => {
    const controller = useStemMixerLyricsController({
      sessionId: 'change-test',
      songTitle: 'Paper Boats',
      duration: () => 200,
      playing: () => true,
      elapsed: () => 0,
      seekToWithWindow: () => {},
      vocalNotes: () => notes,
    })
    await controller.loadLyrics()
    db.saves = 0
    await run(controller)
    dispose()
  })
}

describe('changing a song its lyrics', () => {
  beforeEach(() => {
    localStorage.clear()
    db.answer = []
    db.oneRecord = null
    db.landing = Promise.resolve()
    db.full = false
  })

  it('puts others on the stage with nothing of the old ones, and stores nothing', () =>
    withSong(byHand(), async (c) => {
      expect(await c.lyricsChange.tryMatch(match)).toBe(true)

      const stage = onStage(c)
      expect(stage.lines.map(([, text]) => text)).toEqual([
        'Lanterns on the water',
        'Every one has a name',
        'None of them is mine',
      ])
      expect(stage.words).toEqual({})
      expect(stage.wordEnds).toEqual({})
      expect(stage.blocks).toEqual([])
      expect(stage.versions.map((v) => v.kind)).toEqual(['imported'])
      expect(c.lyricsChange.tried()).toEqual({
        artist: 'Odd Harbor',
        title: 'Lanterns',
        timed: true,
        duration: 204,
      })
      expect(db.saves).toBe(0)
      expect(db.record).toEqual(byHand())
    }))

  it('brings back every part of the old ones', () =>
    withSong(byHand(), async (c) => {
      const before = onStage(c)
      await c.lyricsChange.tryMatch(match)

      c.lyricsChange.drop()

      expect(onStage(c)).toEqual(before)
      expect(before.words).toEqual({ 0: [1.2, 1.9, 2.4, 3.1] })
      expect(before.blocks).toHaveLength(1)
      expect(c.lyricsChange.tried()).toBeNull()
      expect(db.saves).toBe(0)
    }))

  it('keeps the new ones for the next time, and the old ones one tap away', async () => {
    await withSong(byHand(), async (c) => {
      await c.lyricsChange.tryMatch(match)
      expect(c.lyricsChange.hasEarlier()).toBe(false)
      await c.lyricsChange.keep()
      expect(c.lyricsChange.hasEarlier()).toBe(true)
      expect(db.saves).toBe(1)
    })

    await withSong(db.record as LyricsData, (c) => {
      expect(onStage(c).lines).toHaveLength(3)

      c.lyricsChange.bringBack()

      expect(onStage(c)).toMatchObject({
        lines: [
          [1, 'Paper boats are leaving'],
          [5, 'Nobody waves from the pier'],
        ],
        words: { 0: [1.2, 1.9, 2.4, 3.1] },
        wordEnds: { 0: [1.8, 2.3, 3, 4] },
        kind: 'edited',
      })
      expect(onStage(c).blocks).toHaveLength(1)
      expect(c.lyricsChange.hasEarlier()).toBe(true)
    })
    const { earlier, ...own } = db.record as LyricsData
    expect(own).toEqual(byHand())
    expect(earlier?.text).toContain('Lanterns on the water')
  })

  it('calls lyrics kept only once they are stored', () =>
    withSong(byHand(), async (c) => {
      let land = (): void => {}
      db.landing = new Promise((resolve) => (land = resolve))
      await c.lyricsChange.tryMatch(match)

      const kept = c.lyricsChange.keep()
      expect(c.lyricsChange.tried()).not.toBeNull()
      expect(db.record).toEqual(byHand())

      land()
      expect(await kept).toBe(true)
      expect(c.lyricsChange.tried()).toBeNull()
      expect((db.record as LyricsData).text).toContain('Lanterns')
    }))

  it('goes on trying lyrics the store refused, with both ways open', () =>
    withSong(byHand(), async (c) => {
      const before = onStage(c)
      vi.spyOn(console, 'error').mockImplementation(() => {})
      db.full = true
      await c.lyricsChange.tryMatch(match)
      expect(await c.lyricsChange.keep()).toBe(false)
      expect(c.lyricsChange.tried()).not.toBeNull()
      expect(notifications().map((n) => n.message)).toContain(
        'These lyrics could not be saved on this device. Try again.',
      )

      db.full = false
      expect(await c.lyricsChange.keep()).toBe(true)
      expect((db.record as LyricsData).earlier).toEqual(byHand())

      c.lyricsChange.bringBack()
      db.full = true
      await c.lyricsChange.tryMatch(match)
      await c.lyricsChange.keep()
      c.lyricsChange.drop()
      expect(onStage(c)).toEqual(before)
    }))

  it('brings the old ones back when the mixer comes while the store refuses', () =>
    withSong(byHand(), async (c) => {
      const before = onStage(c)
      vi.spyOn(console, 'error').mockImplementation(() => {})
      db.full = true
      await c.lyricsChange.tryMatch(match)
      const kept = c.lyricsChange.keep()
      c.lyricsChange.drop()
      expect(await kept).toBe(false)
      expect(c.lyricsChange.tried()).toBeNull()
      expect(onStage(c)).toEqual(before)
    }))

  it('keeps the earlier ones through a later save of the song', () =>
    withSong(byHand(), async (c) => {
      await c.lyricsChange.tryMatch(match)
      await c.lyricsChange.keep()
      c.handleLyricsUpload({ text: OTHER, format: 'lrc', filename: 'x.lrc' })
      expect((db.record as LyricsData).earlier?.text).toBe(OWN)
    }))

  it('takes a file of words without times, and the song that had none goes back to none', () =>
    withSong(null, (c) => {
      c.lyricsChange.tryOwn({
        text: 'Lanterns on the water\nEvery one has a name',
        format: 'txt',
        filename: 'lanterns.txt',
      })
      expect(c.lyricsChange.tried()).toEqual({
        artist: '',
        title: 'lanterns',
        timed: false,
      })
      expect(c.rawLyricsText()).toContain('Lanterns')

      c.lyricsChange.drop()

      expect(c.lyricsChange.has()).toBe(false)
      expect(db.record).toBeNull()
    }))

  it('knows which result the song has: by its text, and by its name among copies', () =>
    withSong(null, async (c) => {
      const copy = { ...match, id: 5, title: 'Lanterns (Album)' }
      const live = { ...match, id: 9, syncedLyrics: OWN }
      db.answer = [live, copy, match]
      c.lyricsChange.search()
      await vi.waitFor(() => expect(c.songMatches()).toHaveLength(3))
      expect(c.lyricsChange.inUse()).toBeNull()

      await c.lyricsChange.tryMatch(match)
      expect(c.lyricsChange.inUse()).toBeNull()
      await c.lyricsChange.keep()
      expect(c.lyricsChange.inUse()).toBe(7)
    }))

  it('calls no result the song its own once the singer has changed the lyrics', () =>
    withSong(byHand(), async (c) => {
      db.answer = [
        {
          ...match,
          syncedLyrics: undefined,
          plainLyrics: 'Paper boats are leaving',
        },
      ]
      c.lyricsChange.search()
      await vi.waitFor(() => expect(c.songMatches()).toHaveLength(1))
      expect(c.lyricsChange.inUse()).toBeNull()
    }))

  it('marks the one that was tapped among copies of another length', () =>
    withSong(null, async (c) => {
      const longer = { ...match, id: 11, duration: 260 }
      db.answer = [match, longer]
      c.lyricsChange.search()
      await vi.waitFor(() => expect(c.songMatches()).toHaveLength(2))
      await c.lyricsChange.tryMatch(longer)
      await c.lyricsChange.keep()
      expect(c.lyricsChange.inUse()).toBe(11)
    }))

  it('closes the word editor on lyrics that leave, and opens it again with them', () =>
    withSong(byHand(), async (c) => {
      c.toggleEditMode()
      c.handleWordTimeEdit(0, 1, '00:01.95')
      const edit = c.editBuffer()
      expect(edit[0][1]).toBe(1.95)

      await c.lyricsChange.tryMatch(match)
      expect(c.editMode()).toBe(false)
      expect(c.editBuffer()).toEqual({})

      c.lyricsChange.drop()
      expect(c.editMode()).toBe(true)
      expect(c.editBuffer()).toEqual(edit)

      await c.lyricsChange.tryMatch(match)
      await c.lyricsChange.keep()
      expect(c.editMode()).toBe(false)
      expect(c.wordTimings()).toEqual({})
    }))

  it('puts a half-done mapping away with the lyrics it was made on', () =>
    withSong(byHand(), async (c) => {
      // Saved before such a mapping named its lyrics.
      localStorage.setItem(
        'lyrics_gen_v1_change-test',
        JSON.stringify({ lineTimes: [11, 15], touchedLines: [0], lineIdx: 1 }),
      )
      c.startLrcGen()
      expect(c.lrcGenLineTimes()[0]).toBe(11)

      await c.lyricsChange.tryMatch(match)
      expect(c.lrcGenMode()).toBe(false)
      await c.lyricsChange.keep()
      c.startLrcGen()
      expect(c.lrcGenLineTimes()).not.toContain(11)
      expect(c.lrcGenLineTimes()).not.toContain(15)

      c.lyricsChange.bringBack()
      expect(c.lrcGenMode()).toBe(false)
      c.startLrcGen()
      expect(c.lrcGenLineTimes()[0]).toBe(11)
    }))

  it('lets a slow result come too late once another is kept', () =>
    withSong(byHand(), async (c) => {
      let answer = (_: unknown): void => {}
      db.oneRecord = () => new Promise((resolve) => (answer = resolve))
      const slow = c.lyricsChange.tryMatch({
        ...match,
        id: 3,
        syncedLyrics: undefined,
      })
      await c.lyricsChange.tryMatch(match)
      await c.lyricsChange.keep()

      answer({ kind: 'found', result: { format: 'txt', text: 'Too late' } })

      expect(await slow).toBe(false)
      expect(c.lyricsChange.tried()).toBeNull()
      expect(c.rawLyricsText()).toContain('Lanterns')
    }))

  it('calls a slow result off, and its "Searching" line with it', () =>
    withSong(byHand(), async (c) => {
      let answer = (_: unknown): void => {}
      db.oneRecord = () => new Promise((resolve) => (answer = resolve))
      const slow = c.lyricsChange.tryMatch({
        ...match,
        syncedLyrics: undefined,
      })
      expect(c.lyricsLoading()).toBe(true)

      c.lyricsChange.drop()
      expect(c.lyricsLoading()).toBe(false)

      answer({ kind: 'found', result: { format: 'txt', text: 'Too late' } })
      expect(await slow).toBe(false)
      expect(c.lyricsChange.tried()).toBeNull()
      expect(c.rawLyricsText()).toBe(OWN)
    }))

  it('leaves the spinner of a search alone as the mixer opens', () =>
    withSong(byHand(), (c) => {
      c.lyricsChange.search()
      expect(c.lyricsLoading()).toBe(true)
      c.lyricsChange.drop()
      expect(c.lyricsLoading()).toBe(true)
    }))

  it('removes the lyrics of a song that is trying others, and the trial with them', () =>
    withSong(byHand(), async (c) => {
      await c.lyricsChange.tryMatch(match)
      c.clearLyrics()
      expect(c.lyricsChange.tried()).toBeNull()
      c.lyricsChange.drop()
      expect(c.lyricsChange.has()).toBe(false)
    }))

  it('calls lyrics timed once the app has timed them from the notes', () =>
    withSong(
      null,
      async (c) => {
        c.lyricsChange.tryOwn({
          text: 'Lanterns on the water\nEvery one has a name',
          format: 'txt',
          filename: 'lanterns.txt',
        })
        await vi.waitFor(() => expect(c.lrcLines()).toHaveLength(2))
        expect(c.lyricsChange.tried()?.timed).toBe(true)
        expect(db.saves).toBe(0)
      },
      [12, 20].flatMap((start) =>
        Array.from({ length: 12 }, (_, i) => ({
          startSec: start + i / 4,
          endSec: start + (i + 1) / 4,
        })),
      ),
    ))

  it('tells nothing found from no answer', () =>
    withSong(byHand(), async (c) => {
      c.lyricsChange.search()
      await vi.waitFor(() => expect(c.lyricsChange.searchEnd()).toBe('nothing'))
      expect(c.songPickerQuery()).toBe('Paper Boats')

      db.answer = null
      c.lyricsChange.search()
      await vi.waitFor(() =>
        expect(c.lyricsChange.searchEnd()).toBe('unreachable'),
      )
      expect(onStage(c).lines).toHaveLength(2)
    }))
})

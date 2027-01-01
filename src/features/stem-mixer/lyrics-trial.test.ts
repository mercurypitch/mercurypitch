import { describe, expect, it } from 'vitest'
import type { LyricsData } from '@/db/services/lyrics-db-service'
import { createLyricsTrial, earlierAfter } from './lyrics-trial'

const found = (text: string): LyricsData => ({
  text,
  format: 'lrc',
  filename: `${text}.lrc`,
  versions: [{ kind: 'imported', text, createdAt: 1, lrclibId: 7 }],
  activeVersionKind: 'imported',
})
/** From a file or a paste. */
const typed = (text: string): LyricsData => ({
  ...found(text),
  versions: [{ kind: 'imported', text, createdAt: 1 }],
})
const edited = (text: string): LyricsData => ({
  ...found(text),
  versions: [
    { kind: 'imported', text, createdAt: 1 },
    { kind: 'edited', text: `${text}, by hand`, createdAt: 2 },
  ],
  activeVersionKind: 'edited',
})

describe('the lyrics one tap away', () => {
  it('are the ones that just left, without what stood before them', () => {
    expect(earlierAfter({ ...found('B'), earlier: found('A') })).toEqual(
      found('B'),
    )
  })

  it('stay the ones somebody worked on, when lyrics that can be found again leave', () => {
    expect(earlierAfter({ ...found('B'), earlier: edited('A') })).toEqual(
      edited('A'),
    )
  })

  it('stay the ones from a file or a paste, and ones with word times', () => {
    const worded: LyricsData = {
      ...found('A'),
      versions: [
        ...found('A').versions!,
        { kind: 'word-times', text: 'A', createdAt: 2 },
      ],
    }
    for (const own of [typed('A'), worded])
      expect(earlierAfter({ ...found('B'), earlier: own })).toEqual(own)
  })

  it('give way to lyrics LRCLIB has, when it has them too', () => {
    const timed: LyricsData = {
      ...found('A'),
      versions: [
        ...found('A').versions!,
        { kind: 'auto-time', text: 'A', createdAt: 2 },
      ],
    }
    expect(earlierAfter({ ...found('B'), earlier: timed })).toEqual(found('B'))
  })

  it('give way to lyrics somebody worked on later', () => {
    expect(earlierAfter({ ...edited('B'), earlier: edited('A') })).toEqual(
      edited('B'),
    )
  })

  it('are none for a song that had none', () => {
    expect(earlierAfter(null)).toBeUndefined()
    expect(earlierAfter({ ...found('A'), text: ' ' })).toBeUndefined()
  })
})

describe('a trial', () => {
  function song(first: LyricsData | null) {
    let record = first
    const stored: LyricsData[] = []
    const trial = createLyricsTrial<LyricsData | null>({
      read: () => record,
      put: (stage) => {
        record = stage
      },
      record: () => record,
      store: (next) => {
        record = next
        stored.push(next)
        return Promise.resolve()
      },
      write: (next) => stored.push(next),
    })
    const tryOut = (text: string): void =>
      trial.start({ artist: '', title: text, timed: true }, () => {
        record = found(text)
        trial.save(record)
      })
    return { trial, tryOut, stored, record: () => record }
  }

  it('stores nothing until they are kept, and then both', async () => {
    const { trial, tryOut, stored } = song(edited('A'))
    tryOut('B')
    expect(stored).toEqual([])

    expect(await trial.keep()).toBe(true)

    expect(stored).toEqual([{ ...found('B'), earlier: edited('A') }])
    expect(trial.tried()).toBeNull()
  })

  it('goes back to the first lyrics after a second try', () => {
    const { trial, tryOut, stored, record } = song(edited('A'))
    tryOut('B')
    tryOut('C')

    trial.drop()

    expect(record()).toEqual(edited('A'))
    expect(stored).toEqual([])
  })

  it('keeps nothing and drops nothing when none are being tried', async () => {
    const { trial, stored, record } = song(found('A'))
    expect(await trial.keep()).toBe(false)
    trial.drop()
    expect(record()).toEqual(found('A'))
    expect(stored).toEqual([])
  })
})

// The way through a room: a song or a file, the stage, and what is said of
// the run. The keys themselves are in piano/piano-marks.test.ts.
import { createRoot, createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { RoomRunService } from '@/db/services/room-run-service'
import type { RoomSongService } from '@/db/services/room-song-service'
import type { RoomRunFacts } from '@/lib/room-songs/room-run'
import type { NewRoomSong, RoomSong } from '@/lib/room-songs/room-song'
import { choiceWithin } from '@/lib/room-songs/room-song'
import type { InstrumentRoom, InstrumentRoomOptions } from './instrument-room'
import { createInstrumentRoom, phraseBefore } from './instrument-room'
import type { SongFile } from './reading/song-file'
import { SongFileError } from './reading/song-file'
import { FakeAudio } from './run/fake-audio'
import { handsSong } from './run/made-up-song'
import type { ScoreNote } from './run/room-score'
import type { RunLedger } from './run/run-ledger'

const DAY = '2026-12-22T18:00:00.000Z'
let kept: RoomSong[]
let runs: { songId: string; run: RoomRunFacts }[]
let close: () => void
/** Which of the notes the player gets, once they are asked for. */
let plays: ((note: ScoreNote) => boolean) | null

const storedSong = (song: NewRoomSong, id: string): RoomSong => ({
  room: song.room,
  name: song.name,
  sourceKey: song.sourceKey,
  song: song.song,
  id,
  addedAt: DAY,
  openedAt: DAY,
  ...choiceWithin(song.song, null, undefined),
  leftAt: null,
  hands: 'both',
})

const madeUp = (over: Partial<RoomSong> = {}): RoomSong => ({
  ...storedSong(
    {
      room: 'piano',
      name: 'Kitchen Light',
      sourceKey: 'file:1',
      song: handsSong(),
    },
    'one',
  ),
  ...over,
})

const songs = (full = false): RoomSongService =>
  ({
    list: () => Promise.resolve({ ok: true, value: [...kept] }),
    add: (song: NewRoomSong) => {
      if (full) return Promise.resolve({ ok: false, code: 'no-room' })
      const there = kept.find((one) => one.sourceKey === song.sourceKey)
      const value = there ?? storedSong(song, `kept-${kept.length}`)
      if (there === undefined) kept.push(value)
      return Promise.resolve({ ok: true, value })
    },
    change: (id: string, change: Partial<RoomSong>) => {
      kept = kept.map((one) => (one.id === id ? { ...one, ...change } : one))
      return Promise.resolve({ ok: true, value: undefined })
    },
    remove: (id: string) => {
      kept = kept.filter((one) => one.id !== id)
      return Promise.resolve({ ok: true, value: undefined })
    },
  }) as unknown as RoomSongService

const history: RoomRunService = {
  earlier: (songId, lane) =>
    Promise.resolve(
      runs
        .filter((one) => one.songId === songId && one.run.lane === lane)
        .map(({ run }) => run),
    ),
  keep: (songId, run) => {
    runs.push({ songId, run })
    return Promise.resolve(true)
  },
}

/** Marks every note as it goes by, the way `plays` says. */
const marker = (ledger: RunLedger) => {
  let asked: readonly ScoreNote[] = []
  let next = 0
  const upTo = (beat: number): void => {
    for (; next < asked.length && asked[next]!.startBeat <= beat; next += 1) {
      const got = plays?.(asked[next]!) ?? false
      if (got) ledger.notePlayed()
      ledger.mark(asked[next]!, got ? 'landed' : 'missed')
    }
  }
  return {
    begin: (score: { asked: readonly ScoreNote[] }, beat: number) => {
      asked = score.asked
      next = asked.findIndex((note) => note.startBeat >= beat)
    },
    frame: upTo,
    rest: () => {},
    finish: upTo,
  }
}

function open(over: Partial<InstrumentRoomOptions> = {}): InstrumentRoom {
  return createRoot((dispose) => {
    close = dispose
    const audio = new FakeAudio()
    return createInstrumentRoom({
      room: 'piano',
      lease: null,
      bundled: [],
      choiceOf: (one) => ({
        askedOf: one.hands === 'both' ? ['right', 'left'] : [one.hands],
        heard: ['right', 'left', ...one.backingTrackIds],
      }),
      laneOf: (one) => one.hands,
      asks: () => false,
      createMarker: marker,
      songs: songs(),
      runs: history,
      createContext: () => audio as unknown as AudioContext,
      now: () => new Date('2026-12-25T10:00:00.000Z'),
      ...over,
    })
  })
}

/** Seconds of the song, with the frames a screen would draw. */
async function pass(room: InstrumentRoom, seconds: number): Promise<void> {
  for (let at = 0; at < seconds * 20; at += 1) {
    await vi.advanceTimersByTimeAsync(50)
    room.frame()
  }
}
/** The count, eight bars of 4/4 at 120 and the ring of the last note. */
const WHOLE_SONG_S = 2.2 + 16 + 1.5

beforeEach(() => {
  vi.useFakeTimers()
  kept = []
  runs = []
  plays = null
})
afterEach(() => {
  close()
  vi.useRealTimers()
})

describe('the songs', () => {
  it('are read once those from before are taken over, as the room can play them', async () => {
    const room = open({
      takeOver: () => {
        kept.push(madeUp())
        return Promise.resolve()
      },
      settle: (one) => ({ ...one, hands: 'left' }),
    })
    await room.refresh()
    await room.refresh()
    expect(room.songs().map(({ id, hands }) => [id, hands])).toEqual([
      ['one', 'left'],
    ])
  })
})

describe('a song from the list', () => {
  it('plays to its end and says how many notes landed', async () => {
    plays = (note) => !(note.startBeat >= 8 && note.startBeat < 12)
    const room = open()
    room.pick(madeUp())
    expect(room.view()).toBe('stage')
    await pass(room, WHOLE_SONG_S)

    expect(room.view()).toBe('result')
    const result = room.result()!
    // 32 for the right hand and 16 for the left; bar 3 had four and two.
    expect(result.tally.asked).toBe(48)
    expect(result.tally.landed).toBe(42)
    expect(result.tally.caughtBy?.bar).toBe(3)
    expect(result.marked).toBe(true)
    expect(result.change).toBeNull()
  })

  it('holds the run against the last one like it', async () => {
    kept = [madeUp()]
    runs = [
      {
        songId: 'one',
        run: {
          lane: 'both/0',
          landed: 40,
          asked: 48,
          speed: 1,
          weakestBar: 3,
          endedAt: DAY,
        },
      },
    ]
    plays = () => true
    const room = open()
    await room.refresh()
    room.pick(room.songs()[0]!)
    await pass(room, WHOLE_SONG_S)

    expect(room.result()?.change).toEqual({
      by: 8,
      since: DAY,
      thenSpeed: null,
    })
    expect(runs).toHaveLength(2)
    expect(runs[1]!.run).toMatchObject({ lane: 'both/0', landed: 48 })
  })

  it('counts nothing when nobody played', async () => {
    const room = open()
    room.pick(madeUp())
    await pass(room, WHOLE_SONG_S)
    expect(room.view()).toBe('result')
    expect(room.result()?.marked).toBe(false)
    expect(runs).toEqual([])
  })

  it('asks for the hands first where the song has two', async () => {
    const room = open({ asks: () => true })
    room.pick(madeUp())
    expect(room.choosing()).toBe(true)
    expect(room.view()).toBe('door')

    room.change({ hands: 'left' })
    room.begin()
    expect(room.choosing()).toBe(false)
    expect(room.view()).toBe('stage')
    expect(room.score()?.asked).toHaveLength(16)
  })

  it('starts the count of notes again when the hand changes on the stage', async () => {
    plays = () => true
    const room = open()
    room.pick(madeUp())
    await pass(room, 6)
    expect(room.ledger.landed()).toBeGreaterThan(0)
    room.change({ hands: 'right' })
    expect(room.ledger.landed()).toBe(0)
    expect(room.run.phase()).toBe('playing')
  })
})

describe('leaving and coming back', () => {
  it('keeps the bar, and offers it at the door', async () => {
    kept = [madeUp()]
    const room = open()
    await room.refresh()
    room.pick(room.songs()[0]!)
    await pass(room, 2.2 + 5)
    expect(room.bar()).toBe(2)

    room.toDoor()
    expect(room.view()).toBe('door')
    expect(room.run.phase()).toBe('paused')
    expect(room.parked()?.id).toBe('one')
    expect(kept[0]!.leftAt).toBeGreaterThan(8)

    room.carryOn(room.parked()!)
    expect(room.view()).toBe('stage')
    expect(room.run.phase()).toBe('paused')
    expect(room.bar()).toBe(2)
  })

  it('has nothing to carry on with after the end', async () => {
    kept = [madeUp({ leftAt: 9 })]
    const room = open()
    await room.refresh()
    room.carryOn(room.parked()!)
    room.playFromBar(0)
    await pass(room, WHOLE_SONG_S)
    expect(room.view()).toBe('result')
    expect(room.parked()).toBeNull()
    expect(kept[0]!.leftAt).toBeNull()
  })

  it('asks again for the notes after the bar a player goes back to', async () => {
    plays = () => true
    const room = open()
    room.pick(madeUp())
    await pass(room, 2.2 + 9)
    room.pause()
    room.playFromBar(1)
    // One bar of the right hand's four notes and the left hand's two.
    expect(room.ledger.landed()).toBe(6)
  })

  it('plays the bar that caught the player as a run of its own', async () => {
    plays = (note) => note.startBeat !== 8
    const room = open()
    room.pick(madeUp())
    await pass(room, WHOLE_SONG_S)
    room.again(room.result()!.tally.caughtBy!.bar - 1)
    expect(room.view()).toBe('stage')
    expect(room.bar()).toBe(2)
    await pass(room, WHOLE_SONG_S - 4)
    expect(room.result()?.tally.asked).toBe(36)
    expect(runs.at(-1)?.run.lane).toBe('both/2')
  })
})

describe('a file', () => {
  const file = (name: string): File => new File(['x'], name)
  const readable: SongFile = {
    name: 'Harbour',
    song: handsSong(),
    sourceKey: 'file:2',
    parts: 3,
    bars: 8,
  }

  it('shows what it holds, then plays', async () => {
    const room = open({ read: () => Promise.resolve(readable) })
    const opening = room.openFile(file('harbour.mid'))
    expect(room.reading()).toEqual({ file: 'harbour.mid', found: null })
    await vi.advanceTimersByTimeAsync(10)
    expect(room.reading()).toEqual({
      file: 'harbour.mid',
      found: { parts: 3, bars: 8 },
    })
    await vi.advanceTimersByTimeAsync(800)
    await opening
    expect(room.reading()).toBeNull()
    expect(room.view()).toBe('stage')
    expect(room.songs().map(({ name }) => name)).toEqual(['Harbour'])
  })

  it('leaves the song that was on at its bar', async () => {
    kept = [madeUp()]
    const room = open({ read: () => Promise.resolve(readable) })
    await room.refresh()
    room.pick(room.songs()[0]!)
    await pass(room, 2.2 + 5)
    const opening = room.openFile(file('harbour.mid'))
    await vi.advanceTimersByTimeAsync(900)
    await opening
    expect(room.song()?.name).toBe('Harbour')
    expect(kept.find(({ id }) => id === 'one')?.leftAt).toBeGreaterThan(8)
  })

  it('says what was wrong with one that stayed shut', async () => {
    const room = open({
      read: () =>
        Promise.reject(
          new SongFileError({ why: 'other-kind', kind: 'musicxml' }),
        ),
    })
    await room.openFile(file('harbour.xml'))
    expect(room.reading()).toEqual({
      file: 'harbour.xml',
      problem: { why: 'other-kind', kind: 'musicxml' },
    })
    expect(room.view()).toBe('door')
  })

  it('plays one the phone has no room to keep, and says so', async () => {
    const room = open({
      songs: songs(true),
      read: () => Promise.resolve(readable),
    })
    const opening = room.openFile(file('harbour.mid'))
    await vi.advanceTimersByTimeAsync(900)
    await opening
    expect(room.unkept()).toBe(true)
    expect(room.view()).toBe('stage')
    // It is said of that song, and of no other.
    room.pick(madeUp())
    expect(room.unkept()).toBe(false)
  })

  it('gives way to the file picked after it', async () => {
    const seen: string[] = []
    const room = open({
      read: (_room, one, options) => {
        seen.push(one.name)
        if (one.name === 'second.mid') return Promise.resolve(readable)
        return new Promise((_, reject) => {
          options?.signal?.addEventListener('abort', () =>
            reject(new DOMException('Stopped', 'AbortError')),
          )
        })
      },
    })
    void room.openFile(file('first.mid'))
    const second = room.openFile(file('second.mid'))
    await vi.advanceTimersByTimeAsync(900)
    await second
    expect(seen).toEqual(['first.mid', 'second.mid'])
    expect(room.view()).toBe('stage')
  })
})

describe('a song that comes with the room', () => {
  it('is kept once it is played, with the hands chosen for it', async () => {
    const ours = madeUp({ id: 'ours', sourceKey: 'room:study' })
    const room = open({ bundled: [ours] })
    await room.refresh()
    expect(room.songs()).toEqual([ours])
    room.pick(room.songs()[0]!)
    room.change({ hands: 'right' })
    await vi.advanceTimersByTimeAsync(10)
    expect(kept.map(({ sourceKey }) => sourceKey)).toEqual(['room:study'])
    expect(room.song()?.id).toBe('kept-0')
    room.toDoor()
    await room.refresh()
    expect(room.songs()).toHaveLength(1)
  })
})

describe('the phrase before a bar', () => {
  it('starts on every fourth bar, and there is none before the first', () => {
    expect(phraseBefore(20)).toBe(16)
    expect(phraseBefore(8)).toBe(4)
    expect(phraseBefore(2)).toBe(0)
    expect(phraseBefore(0)).toBeNull()
  })
})

describe('a song that waits for the microphone', () => {
  const waiting = () => {
    let answer = (): void => undefined
    const room = open({
      bundled: [madeUp()],
      beforePlay: () => new Promise<void>((resolve) => (answer = resolve)),
    })
    room.pick(madeUp())
    return { room, answer: () => answer() }
  }

  it('starts its count once there is an answer', async () => {
    const { room, answer } = waiting()
    await vi.advanceTimersByTimeAsync(500)
    expect(room.run.phase()).toBe('ready')
    answer()
    await vi.advanceTimersByTimeAsync(100)
    expect(room.run.phase()).toBe('counting')
  })

  it.each([
    ['it was stopped', (room: InstrumentRoom) => room.stop()],
    ['the stage was left', (room: InstrumentRoom) => room.toDoor()],
  ])('does not start when %s meanwhile', async (_, leave) => {
    const { room, answer } = waiting()
    leave(room)
    answer()
    await vi.advanceTimersByTimeAsync(500)
    expect(['counting', 'playing']).not.toContain(room.run.phase())
  })
})

describe('a room that listens', () => {
  it('asks for every note from the top, though its parts fall silent as it starts', async () => {
    const [quiet, setQuiet] = createSignal(false)
    const room = open({
      choiceOf: (one) => ({
        askedOf: ['right', 'left'],
        heard: quiet() ? ['kit'] : ['right', 'left', ...one.backingTrackIds],
      }),
      beforePlay: () => {
        setQuiet(true)
        return Promise.resolve()
      },
    })
    room.carryOn(madeUp({ leftAt: 16 }))
    room.playFromBar(0)
    await pass(room, WHOLE_SONG_S)
    expect(room.result()?.tally.asked).toBe(48)
  })

  it('plays on when the microphone could not be opened at all', async () => {
    const room = open({ beforePlay: () => Promise.reject(new Error('gone')) })
    room.pick(madeUp())
    await vi.advanceTimersByTimeAsync(100)
    expect(room.run.phase()).toBe('counting')
  })
})

describe('another song, looked at and left', () => {
  const other = madeUp({ id: 'two', sourceKey: 'file:2', name: 'Harbour' })
  const asks = (one: RoomSong): boolean => one.id === 'two'

  it('leaves the one on the stage as it was, marks and all', async () => {
    kept = [madeUp(), other]
    plays = () => true
    const room = open({ asks })
    await room.refresh()
    room.pick(room.songs()[0]!)
    await pass(room, 2.2 + 5)
    const landed = room.ledger.landed()
    expect(landed).toBeGreaterThan(0)

    room.pick(room.songs().find(({ id }) => id === 'two')!)
    expect(room.choosing()).toBe(true)
    room.change({ hands: 'left' })
    room.stopChoosing()

    expect(room.song()?.id).toBe('one')
    expect(room.view()).toBe('stage')
    expect(room.ledger.landed()).toBe(landed)
    expect(room.bar()).toBe(2)
    room.toDoor()
    expect(kept.find(({ id }) => id === 'one')?.leftAt).toBeGreaterThan(8)
    expect(kept.find(({ id }) => id === 'two')?.leftAt).toBeNull()
  })

  it('leaves a result to the song it is of', async () => {
    const room = open({ asks })
    room.pick(madeUp())
    await pass(room, WHOLE_SONG_S)
    room.pick(other)
    room.stopChoosing()
    expect(room.view()).toBe('result')
    room.again()
    expect(room.song()?.id).toBe('one')
  })
})

describe('what is kept of a run', () => {
  it('is a whole run once it went back to the top', async () => {
    plays = () => true
    const room = open()
    room.carryOn(madeUp({ leftAt: 16 }))
    room.playFromBar(0)
    await pass(room, WHOLE_SONG_S)
    expect(runs.at(-1)?.run).toMatchObject({ lane: 'both/0', asked: 48 })
  })

  it('is nothing of a song removed while it was on', async () => {
    kept = [madeUp()]
    plays = () => true
    const room = open()
    await room.refresh()
    room.pick(room.songs()[0]!)
    await pass(room, 6)
    await room.remove(room.song()!)
    await pass(room, WHOLE_SONG_S)
    expect(room.view()).toBe('result')
    expect(runs).toEqual([])
  })

  it('is there though the player goes back as the last note rings', async () => {
    kept = [madeUp()]
    plays = () => true
    const room = open()
    await room.refresh()
    room.pick(room.songs()[0]!)
    while (room.run.phase() !== 'over') await pass(room, 0.05)
    room.toDoor()
    await pass(room, 1)
    expect(room.view()).toBe('door')
    expect(room.parked()).toBeNull()
    expect(runs.map(({ run }) => run.landed)).toEqual([48])
  })

  it('is kept once, and the door stays, when Back overtakes the result', async () => {
    kept = [madeUp()]
    plays = () => true
    const slow: RoomRunService = {
      ...history,
      earlier: async (...asked) => {
        await new Promise((done) => setTimeout(done, 200))
        return history.earlier(...asked)
      },
    }
    const room = open({ runs: slow })
    await room.refresh()
    room.pick(room.songs()[0]!)
    while (room.run.phase() !== 'over') await pass(room, 0.05)
    await pass(room, 0.7)
    expect(room.view()).toBe('stage')
    room.toDoor()
    await pass(room, 1)
    expect(room.view()).toBe('door')
    expect(runs).toHaveLength(1)
  })

  it('is of its own song when another is looked at as it ends', async () => {
    const other = madeUp({ id: 'two', sourceKey: 'file:2', name: 'Harbour' })
    plays = () => true
    const room = open({ asks: (one) => one.id === 'two' })
    room.pick(madeUp())
    while (room.run.phase() !== 'over') await pass(room, 0.05)
    room.pick(other)
    await pass(room, 1)
    room.stopChoosing()
    expect(room.song()?.id).toBe('one')
    expect(room.view()).toBe('result')
    expect(room.result()?.tally.landed).toBe(48)
    expect(runs.map(({ songId }) => songId)).toEqual(['one'])
  })

  it('comes up though play is pressed as the last note rings', async () => {
    plays = () => true
    const room = open()
    room.pick(madeUp())
    while (room.run.phase() !== 'over') await pass(room, 0.05)
    room.play()
    await pass(room, 1)
    expect(room.view()).toBe('result')
    expect(room.result()?.tally.landed).toBe(48)
  })
})

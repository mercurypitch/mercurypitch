// ============================================================
// Instrument room: what the phone's Piano and Guitar rooms do alike
// ============================================================
//
// A room is a door, a stage and a result. This is all of it that is not
// drawn: which song is on, the file being read, the run and its marks, and
// what is kept. The two rooms differ in what they ask of a player, so a room
// brings its choice of parts and what marks a note; they share everything
// said here.
//
// A song keeps the beat it was left at. Leaving the stage pauses it, and the
// door then offers the way back in (docs/specs/native-piano-guitar.ears.md).

import type { Accessor } from 'solid-js'
import { batch, createEffect, createMemo, createSignal, on, onCleanup, untrack, } from 'solid-js'
import type { RoomRunService } from '@/db/services/room-run-service'
import { createRoomRunService } from '@/db/services/room-run-service'
import type { RoomSongChange, RoomSongService, } from '@/db/services/room-song-service'
import { createRoomSongService } from '@/db/services/room-song-service'
import type { AudioContextLease } from '@/lib/audio-context-lease'
import { barIndexAtBeat } from '@/lib/midi-bars'
import type { RoomRunFacts, RunChange } from '@/lib/room-songs/room-run'
import { changeSince } from '@/lib/room-songs/room-run'
import type { NewRoomSong, RoomSong, SongRoom, } from '@/lib/room-songs/room-song'
import { choiceWithin } from '@/lib/room-songs/room-song'
import type { BarTally, RunTally } from '@/lib/room-songs/run-tally'
import { tallyBars, tallyRun } from '@/lib/room-songs/run-tally'
import { readInWorker } from './reading/read-in-worker'
import type { SongFileProblem } from './reading/song-file'
import { SongFileError } from './reading/song-file'
import type { RoomRun } from './run/room-run'
import { createRoomRun } from './run/room-run'
import type { RoomScore, ScoreChoice } from './run/room-score'
import { roomScore } from './run/room-score'
import type { RunLedger } from './run/run-ledger'
import { createRunLedger } from './run/run-ledger'
import type { RunMarker } from './run/run-marker'

export type RoomView = 'door' | 'stage' | 'result'

/** A file on its way in, or one that stayed shut. */
export type Reading =
  | {
      readonly file: string
      /** Once it is read: enough to tell it is the one that was meant. */
      readonly found: { readonly parts: number; readonly bars: number } | null
    }
  | { readonly file: string; readonly problem: SongFileProblem }

export interface RoomResult {
  readonly tally: RunTally
  /** Bar by bar, for the drawing under the count. */
  readonly bars: readonly BarTally[]
  readonly speed: number
  readonly change: RunChange | null
  /** Something was heard or pressed; without that nothing is counted. */
  readonly marked: boolean
}

/** A run that reached its end, before its result is up. */
interface RunEnd extends Pick<RoomResult, 'tally' | 'bars' | 'marked'> {
  readonly one: RoomSong
  readonly facts: RoomRunFacts
}

export interface InstrumentRoomOptions {
  readonly room: SongRoom
  readonly lease: AudioContextLease | null
  /** The songs that come with the room. */
  readonly bundled: readonly RoomSong[]
  /** The parts this choice asks for, and those that sound. */
  readonly choiceOf: (song: RoomSong) => ScoreChoice
  /** Names the part or the hands, so a run is held against its like. */
  readonly laneOf: (song: RoomSong) => string
  readonly createMarker: (ledger: RunLedger) => RunMarker | null
  /** What a song waits for before it plays, the microphone; or null. */
  readonly beforePlay?: (run: RoomRun) => Promise<unknown> | null
  /** Whether a song leaves the player anything to choose before it plays. */
  readonly asks: (song: RoomSong) => boolean
  /** A song as this room can play it: the part it stands on, put right. */
  readonly settle?: (song: RoomSong) => RoomSong
  /** Songs from before this store, taken over before it is first read. */
  readonly takeOver?: (songs: RoomSongService) => Promise<unknown>
  /** Test seams. */
  readonly songs?: RoomSongService
  readonly runs?: RoomRunService
  readonly read?: typeof readInWorker
  readonly createContext?: () => AudioContext
  readonly now?: () => Date
}

/** How long the read card stays with its counts, so they can be read. */
const FOUND_MS = 700
/** The last note rings before the result comes up. */
const RING_MS = 600
/** Where a player usually takes a phrase to begin. */
const PHRASE_BARS = 4

/** The bar a phrase before this one starts at, or null at the top. */
export function phraseBefore(barIndex: number): number | null {
  if (barIndex <= 0) return null
  return Math.floor((barIndex - 1) / PHRASE_BARS) * PHRASE_BARS
}

/** A song the phone had no room for: it is played, and then it is gone. */
const UNKEPT = 'unkept/'

const sameList = (left: readonly string[], right: readonly string[]): boolean =>
  left.length === right.length && left.every((id, at) => id === right[at])

const sameChoice = (
  left: ScoreChoice | null,
  right: ScoreChoice | null,
): boolean =>
  left === right ||
  (left !== null &&
    right !== null &&
    sameList(left.askedOf, right.askedOf) &&
    sameList(left.heard, right.heard))

export interface InstrumentRoom {
  view: Accessor<RoomView>
  song: Accessor<RoomSong | null>
  score: Accessor<RoomScore | null>
  songs: Accessor<readonly RoomSong[]>
  /** The song to carry on with, or null. */
  parked: Accessor<RoomSong | null>
  reading: Accessor<Reading | null>
  /** A song is chosen and its part or hands are being asked for. */
  choosing: Accessor<boolean>
  /** The phone had no room to keep the last file. */
  unkept: Accessor<boolean>
  result: Accessor<RoomResult | null>
  readonly run: RoomRun
  readonly ledger: RunLedger
  /** The bar the song is in, from 0; follows the song while it plays. */
  bar: Accessor<number>
  /** Once a frame while the song sounds. */
  frame(): void
  refresh(): Promise<void>
  openFile(file: File): Promise<void>
  closeReading(): void
  pick(song: RoomSong): void
  /** The part or the hands are chosen: the song goes on the stage. */
  begin(): void
  stopChoosing(): void
  /** A part, a hand or a muted part changed. */
  change(change: RoomSongChange): void
  play(): void
  playFromBar(barIndex: number): void
  /** A run of its own from the top, or from a bar. */
  again(barIndex?: number): void
  carryOn(song: RoomSong): void
  pause(): void
  stop(): void
  toDoor(): void
  remove(song: RoomSong): Promise<void>
}

export function createInstrumentRoom(
  options: InstrumentRoomOptions,
): InstrumentRoom {
  const { room, bundled, choiceOf } = options
  const kept = options.songs ?? createRoomSongService()
  const runs = options.runs ?? createRoomRunService()
  const read = options.read ?? readInWorker
  const now = options.now ?? (() => new Date())
  const settle = options.settle ?? ((one: RoomSong) => one)

  const [view, setView] = createSignal<RoomView>('door')
  const [song, setSong] = createSignal<RoomSong | null>(null)
  const [songs, setSongs] = createSignal<readonly RoomSong[]>([])
  const [reading, setReading] = createSignal<Reading | null>(null)
  const [choosing, setChoosing] = createSignal(false)
  const unkept = (): boolean => song()?.id.startsWith(UNKEPT) ?? false
  const [result, setResult] = createSignal<RoomResult | null>(null)
  const [bar, setBar] = createSignal(0)
  const ledger = createRunLedger()
  const marker = options.createMarker(ledger)
  let alive = true
  let reader: AbortController | null = null
  const timers = new Set<ReturnType<typeof setTimeout>>()
  const later = (ms: number): Promise<void> =>
    new Promise((resolve) => {
      const timer = setTimeout(() => {
        timers.delete(timer)
        resolve()
      }, ms)
      timers.add(timer)
    })

  // A song's place and day change as it plays; its notes and its parts do
  // not, and a score of fourteen thousand notes is not made twice.
  const tune = createMemo(() => song()?.song ?? null)
  const choice = createMemo<ScoreChoice | null>(
    () => {
      const chosen = song()
      return chosen === null ? null : choiceOf(chosen)
    },
    null,
    { equals: sameChoice },
  )
  const score = createMemo<RoomScore | null>(() => {
    const [notes, parts] = [tune(), choice()]
    return notes === null || parts === null ? null : roomScore(notes, parts)
  })
  const barStart = (index: number): number =>
    untrack(score)?.bars[index]?.startBeat ?? 0

  /** The bar this run began at: a run from bar 21 is its own kind. */
  let fromBar = 0
  let marking = false
  /**
   * Where play was asked for. The first frame comes a moment into the song,
   * and the notes on its first beat are asked for all the same.
   */
  let playedFrom = 0
  /** The score the run has. */
  let loaded: RoomScore | null = null

  const run = createRoomRun({
    lease: options.lease,
    createContext: options.createContext,
    onEnd: () => {
      marker?.finish(run.beat(), run.speed())
      marking = false
      void later(RING_MS).then(finish)
    },
  })

  const isBundled = (one: RoomSong): boolean =>
    bundled.some(({ id }) => id === one.id)

  /** Writes a change where the song is kept; one that is not just changes. */
  const save = (one: RoomSong, change: RoomSongChange): void => {
    const next = {
      ...one,
      ...change,
      ...choiceWithin(
        one.song,
        change.scoreTrackId ?? one.scoreTrackId,
        change.backingTrackIds ?? one.backingTrackIds,
      ),
    }
    batch(() => {
      if (untrack(song)?.id === one.id) setSong(next)
      setSongs((all) => all.map((row) => (row.id === one.id ? next : row)))
    })
    void kept.change(one.id, change)
  }

  /** Songs that are gone: a run of one that was still on is not kept. */
  const removed = new Set<string>()

  let taken = false
  const refresh = async (): Promise<void> => {
    if (!taken) {
      taken = true
      await options.takeOver?.(kept)
    }
    const list = await kept.list(room)
    if (!alive) return
    const own = (list.ok ? list.value : []).map(settle)
    // A song of the room's is stored once it has been played, and then the
    // stored one, with its place in it, stands for it.
    const stored = new Set(own.map((one) => one.sourceKey))
    setSongs([...own, ...bundled.filter((one) => !stored.has(one.sourceKey))])
  }

  const parked = createMemo<RoomSong | null>(
    () => songs().find((one) => one.leftAt !== null) ?? null,
  )

  const startMarking = (): void => {
    const current = untrack(score)
    if (current === null || marking) return
    marking = true
    ledger.strikeFrom(playedFrom)
    marker?.begin(current, playedFrom)
  }

  const rest = (): void => {
    if (!marking) return
    marking = false
    marker?.rest(run.beat())
  }

  const followBar = (): void => {
    const bars = untrack(score)?.bars ?? []
    setBar(barIndexAtBeat(bars, run.beat()))
  }

  /** Puts the song on the stage; `place` is where it was left. */
  const stage = (one: RoomSong, place: number): void => {
    batch(() => {
      setSong(one)
      setChoosing(false)
      setResult(null)
      setView('stage')
    })
    const current = untrack(score)
    if (current === null) return
    starts += 1
    ledger.clear()
    fromBar = barIndexAtBeat(current.bars, place)
    loaded = current
    run.load(current, place)
    followBar()
  }

  /** A start that something later has overtaken gives up. */
  let starts = 0
  const start = (atBeat: number): void => {
    rest()
    playedFrom = atBeat
    followBar()
    starts += 1
    const own = starts
    const waits = options.beforePlay?.(run) ?? null
    if (waits === null) {
      void run.play(atBeat)
      return
    }
    const go = (): void => {
      if (alive && own === starts) void run.play(atBeat)
    }
    // It plays whatever came of the waiting.
    void waits.then(go, go)
  }

  const park = (): void => {
    const one = untrack(song)
    if (one === null || untrack(view) !== 'stage' || untrack(choosing)) return
    // The last note was still ringing: the run is whole, and is kept now.
    const end = endOfRun()
    if (end !== null) {
      close(end, [])
      return
    }
    starts += 1
    rest()
    run.pause()
    const beat = run.beat()
    if (beat > 0) save(one, { leftAt: beat, openedAt: now().toISOString() })
  }

  const finish = async (): Promise<void> => {
    const end = endOfRun()
    if (end === null) return
    const { one, facts, marked } = end
    const earlier = marked ? await runs.earlier(one.id, facts.lane) : []
    // Left meanwhile, it was kept there; and another song is another run.
    if (untrack(song)?.id === one.id && hasEnded()) close(end, earlier)
  }

  /** The song on the stage ran out, and its result is not up yet. */
  const hasEnded = (): boolean =>
    alive &&
    untrack(view) === 'stage' &&
    !untrack(choosing) &&
    untrack(run.phase) === 'over'

  const endOfRun = (): RunEnd | null => {
    const one = untrack(song)
    const current = untrack(score)
    if (one === null || current === null || !hasEnded()) return null
    const notes = ledger.notes()
    const tally = tallyRun(notes, current.bars)
    const bars = tallyBars(notes, current.bars)
    const marked = ledger.played() && tally.asked > 0
    const facts = {
      lane: `${options.laneOf(one)}/${fromBar}`,
      landed: tally.landed,
      asked: tally.asked,
      speed: run.speed(),
      weakestBar: tally.caughtBy?.bar ?? null,
      endedAt: now().toISOString(),
    }
    return { one, tally, bars, marked, facts }
  }

  /** Puts the result up and the run away. */
  const close = (end: RunEnd, earlier: readonly RoomRunFacts[]): void => {
    const { one, tally, bars, marked, facts } = end
    batch(() => {
      setResult({
        tally,
        bars,
        speed: facts.speed,
        change: changeSince(facts, earlier),
        marked,
      })
      setView('result')
    })
    save(one, { leftAt: null, openedAt: facts.endedAt })
    if (marked && !removed.has(one.id)) void runs.keep(one.id, facts)
  }

  /** The song that was on, while another one's part is being chosen. */
  let before: RoomSong | null = null
  const openSong = (one: RoomSong): void => {
    if (options.asks(one)) {
      if (!untrack(choosing)) before = untrack(song)
      batch(() => {
        setSong(one)
        setChoosing(true)
      })
      return
    }
    stage(one, 0)
    play()
  }

  /** A song that comes with the room is kept from its first run on. */
  const keepBundled = async (one: RoomSong): Promise<void> => {
    if (!isBundled(one)) return
    const added = await kept.add(one)
    if (!added.ok) return
    const { id } = added.value
    if (one.hands !== added.value.hands)
      void kept.change(id, { hands: one.hands })
    if (!alive) return
    batch(() => {
      // The song on the stage stays the one it is, under its kept id.
      setSong((now) => (now?.id === one.id ? { ...now, id } : now))
      setSongs((all) =>
        all.map((row) => (row.id === one.id ? { ...row, id } : row)),
      )
    })
  }

  /** From where the song is, or from its top when it ran out. */
  const play = (): void => {
    const one = untrack(song)
    if (one === null) return
    const onStage = untrack(view) === 'stage'
    // The last note is still ringing, and the result comes after it.
    if (onStage && untrack(run.phase) === 'over') return
    if (!onStage) stage(one, 0)
    start(run.beat())
    void keepBundled(one)
  }

  // Another part, another hand, or a part muted while the song is on.
  createEffect(
    on(score, (next) => {
      if (next === null || loaded === null || next === loaded) return
      // Nor for a song that is only looked at: the last one may come back.
      if (untrack(view) !== 'stage' || untrack(choosing)) return
      rest()
      // Other notes are asked for from here on: what landed of the last ones
      // is no part of this run.
      const asksTheSame = sameList(
        next.asked.map(({ id }) => id),
        loaded.asked.map(({ id }) => id),
      )
      if (!asksTheSame) {
        ledger.clear()
        fromBar = barIndexAtBeat(next.bars, run.beat())
      }
      loaded = next
      // A song about to start somewhere else is not there yet.
      if (untrack(run.phase) === 'playing') playedFrom = run.beat()
      run.replaceScore(next)
    }),
  )

  onCleanup(() => {
    alive = false
    reader?.abort()
    for (const timer of timers) clearTimeout(timer)
  })

  return {
    view,
    song,
    score,
    songs,
    parked,
    reading,
    choosing,
    unkept,
    result,
    run,
    ledger,
    bar,

    frame() {
      if (untrack(run.phase) !== 'playing') return
      startMarking()
      const beat = run.beat()
      marker?.frame(beat, run.speed())
      followBar()
    },

    refresh,

    async openFile(file) {
      reader?.abort()
      const own = new AbortController()
      reader = own
      batch(() => {
        setReading({ file: file.name, found: null })
      })
      try {
        const found = await read(room, file, { signal: own.signal })
        if (own.signal.aborted || !alive) return
        setReading({
          file: file.name,
          found: { parts: found.parts, bars: found.bars },
        })
        const fresh: NewRoomSong = {
          room,
          name: found.name,
          sourceKey: found.sourceKey,
          song: found.song,
        }
        const [added] = await Promise.all([kept.add(fresh), later(FOUND_MS)])
        if (own.signal.aborted || !alive) return
        const at = now().toISOString()
        const opened = settle(
          added.ok
            ? added.value
            : {
                ...fresh,
                id: `${UNKEPT}${found.sourceKey}`,
                addedAt: at,
                openedAt: at,
                ...choiceWithin(found.song, null, undefined),
                leftAt: null,
                hands: 'both',
              },
        )
        batch(() => {
          setReading(null)
          if (added.ok)
            setSongs((all) => [
              opened,
              ...all.filter((row) => row.id !== opened.id),
            ])
        })
        park()
        openSong(opened)
      } catch (error) {
        if (own.signal.aborted || !alive) return
        setReading({
          file: file.name,
          problem:
            error instanceof SongFileError ? error.problem : { why: 'damaged' },
        })
      }
    },

    closeReading() {
      reader?.abort()
      setReading(null)
    },

    pick(one) {
      park()
      openSong(one)
    },

    begin() {
      const one = untrack(song)
      if (one === null) return
      stage(one, 0)
      play()
    },

    stopChoosing() {
      if (!untrack(choosing)) return
      const last = before
      // The list has it as it was left, and under the id it is kept by.
      const same = untrack(songs).find(
        ({ sourceKey }) => sourceKey === last?.sourceKey,
      )
      batch(() => {
        setChoosing(false)
        setSong(same ?? last)
      })
    },

    change(change) {
      const one = untrack(song)
      if (one === null) return
      save(one, change)
    },

    play,

    playFromBar(index) {
      ledger.strikeFrom(barStart(index))
      fromBar = Math.min(fromBar, index)
      start(barStart(index))
    },

    again(index = 0) {
      const one = untrack(song)
      if (one === null) return
      stage(one, barStart(index))
      start(barStart(index))
    },

    carryOn(one) {
      stage(one, one.leftAt ?? 0)
    },

    pause() {
      starts += 1
      rest()
      run.pause()
      followBar()
    },

    stop() {
      starts += 1
      rest()
      run.stop()
      void finish()
    },

    toDoor() {
      park()
      batch(() => {
        setView('door')
        setResult(null)
        setChoosing(false)
      })
    },

    async remove(one) {
      const done = await kept.remove(one.id)
      if (!done.ok) return
      removed.add(one.id)
      if (!alive) return
      if (untrack(song)?.id === one.id && untrack(view) === 'door')
        setSong(null)
      await refresh()
    },
  }
}

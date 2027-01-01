// ============================================================
// Find by singing in the Karaoke room
// ============================================================
//
// The sheet over a stand-in engine (the real one opens the mic), the
// Songs sheet's way in, and the room's host: songs fingerprinted from the
// notes they keep, a find cued where the singer has got to. Under a song it
// cannot find yet, the sheet says why from the room's real notes reader
// (karaoke-notes-reader.ts), over reads the test settles.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import sheetKit from '@/components/mobile/Sheet.module.css'
import type { MercurySingCandidateView, MercurySingLibraryEntry, MercurySingStatus, } from '@/features/mercury-sing/mercury-sing-engine'
import type { MercurySingHost } from '@/features/mercury-sing/mercury-sing-host'
import type { FingerprintMiss } from './karaoke-room-find'
import type { RoomSong } from './karaoke-room-library'

const engine = vi.hoisted(() => ({
  made: [] as unknown[],
  picks: [] as string[],
  opened: [] as string[],
  disposed: 0,
  giveUp: null as (() => void) | null,
}))

const [status, setStatus] = createSignal<MercurySingStatus>('starting')
const [candidates, setCandidates] = createSignal<MercurySingCandidateView[]>([])
const [library, setLibrary] = createSignal<MercurySingLibraryEntry[]>([])
const [fingerprinting, setFingerprinting] = createSignal({ done: 0, total: 0 })

vi.mock('@/features/mercury-sing/mercury-sing-engine', () => ({
  createMercurySingEngine: (host: unknown, giveUp: () => void) => {
    engine.made.push(host)
    engine.giveUp = giveUp
    return {
      status,
      candidates,
      armed: () => ({ kind: 'listening', leaderId: null, armedFraction: 0 }),
      elapsedSec: () => 7,
      trail: () => [50, 52, Number.NaN, 55, 57],
      library,
      libraryCount: () => library().filter((s) => s.ready).length,
      fingerprinting,
      frozen: () => false,
      pick: () => false,
      pickSession: (sessionId: string) => {
        engine.picks.push(sessionId)
        return true
      },
      openFromLibrary: (sessionId: string) => {
        engine.opened.push(sessionId)
        return true
      },
      dispose: () => {
        engine.disposed += 1
      },
    }
  },
}))

const notes = vi.hoisted(() => ({
  saved: new Map<string, { mergedNotes: unknown[] }>(),
}))
vi.mock('@/db/services/session-pitch-analysis-service', () => ({
  loadPitchAnalysisFromDb: (sessionId: string) =>
    Promise.resolve(notes.saved.get(sessionId) ?? null),
}))

/** The room's songs, as the notes reader finds them. */
const room = vi.hoisted(() => ({ songs: [] as RoomSong[] }))
vi.mock('./karaoke-room-library', () => ({
  roomLibrary: () => room.songs,
}))

const { KaraokeFindSheet } = await import('./KaraokeFindSheet')
const { KaraokeLibrarySheet } = await import('./KaraokeLibrarySheet')
const { FIND_STATUS, roomFindHost } = await import('./karaoke-room-find')
const {
  readKaraokeNotes,
  resetKaraokeNotesForTests,
  setKaraokeNotesReaderForTests,
  stopReadingKaraokeNotes,
} = await import('./karaoke-notes-reader')
const { reloadNotesWantedForTests, wantNotesRead } =
  await import('./karaoke-notes-wanted')

const HOST: MercurySingHost = {
  songs: () => Promise.resolve([]),
  fingerprint: () => Promise.resolve(null),
  launch: () => undefined,
}

const match = (
  sessionId: string,
  name: string,
  confidence: number,
): MercurySingCandidateView => ({
  sessionId,
  name,
  confidence,
  matchOffsetSec: 40,
  breakdown: { pitch: 0, interval: 0, chroma: 0, rhythm: 0 },
})

const song = (sessionId: string, title: string): RoomSong => ({
  sessionId,
  title,
  artist: null,
  durationSec: 200,
  credit: null,
  kind: 'yours',
  stems: { vocal: 'blob:v', instrumental: 'blob:i' },
})

beforeEach(() => {
  engine.made = []
  engine.picks = []
  engine.opened = []
  engine.disposed = 0
  setStatus('starting')
  setCandidates([])
  setLibrary([])
  setFingerprinting({ done: 0, total: 0 })
  room.songs = []
  localStorage.clear()
  reloadNotesWantedForTests()
  resetKaraokeNotesForTests()
})

afterEach(() => {
  cleanup()
  setKaraokeNotesReaderForTests(null)
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

async function openSheet(
  isOpen = true,
  missOf: (sessionId: string) => FingerprintMiss | null = () => null,
) {
  const close = vi.fn()
  const [open, setOpen] = createSignal(isOpen)
  render(() => (
    <KaraokeFindSheet
      isOpen={open()}
      close={close}
      host={HOST}
      missOf={missOf}
    />
  ))
  // The listening is loaded when the sheet first opens.
  if (isOpen) await screen.findByTestId('karaoke-find-status')
  return { close, setOpen }
}

describe('the find sheet', () => {
  it('is named Mercury Sing, as the feature is on every screen', async () => {
    await openSheet()

    expect(
      screen.getByRole('dialog', { name: 'Mercury Sing' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Mercury Sing' }),
    ).toBeInTheDocument()
    expect(document.body.textContent).not.toMatch(/find by singing/iu)
  })

  it('opens the mic only while it is open, and lets it go as it closes', async () => {
    const { setOpen } = await openSheet(false)
    expect(engine.made).toHaveLength(0)

    setOpen(true)
    await waitFor(() => expect(engine.made).toEqual([HOST]))

    setOpen(false)
    expect(engine.disposed).toBe(1)
  })

  it('says what it is doing, in words', async () => {
    await openSheet()
    const said = () => screen.getByTestId('karaoke-find-status').textContent

    expect(said()).toBe(FIND_STATUS.starting)
    setStatus('mic-denied')
    expect(said()).toBe('Merc needs the microphone to hear you.')
    setStatus('listening')
    expect(said()).toBe(FIND_STATUS.listening)
    expect(screen.getByTestId('karaoke-find-clock').textContent).toBe('0:07')
  })

  // Its rows come and go while somebody sings. Sized to them, the sheet's top
  // jumped twice as it opened, and again with every new match.
  it('keeps one height, whatever it shows', async () => {
    await openSheet()
    const panel = screen
      .getByTestId('karaoke-find')
      .closest(`.${sheetKit.panel}`)

    expect(panel?.classList.contains(sheetKit.tall!)).toBe(true)
  })

  it('holds the sung line its place while the microphone opens, so the rows stay put', async () => {
    await openSheet()
    setLibrary([{ sessionId: 'a', name: 'Alpha', ready: true }])
    const line = () => screen.queryByTestId('karaoke-find-line')
    const waiting = line()
    expect(waiting).not.toBeNull()
    expect(screen.queryByTestId('karaoke-find-clock')).toBeNull()

    setStatus('listening')
    expect(line()).toBe(waiting)

    // No microphone, no line to wait for.
    setStatus('mic-denied')
    expect(line()).toBeNull()
  })

  it('lists the songs it listens for until one matches, the findable ones first, a tap playing it from the top', async () => {
    await openSheet()
    setStatus('listening')
    setLibrary([
      { sessionId: 'b', name: 'Bravo', ready: false },
      { sessionId: 'a', name: 'Alpha', ready: true },
    ])

    const rows = screen.getAllByTestId('karaoke-find-song')
    expect(rows.map((r) => r.textContent)).toEqual([
      'Alpha',
      'BravoTurn its notes on once to find it by singing',
    ])
    fireEvent.click(rows[1])
    expect(engine.opened).toEqual(['b'])
  })

  it('never asks for the notes of a song while it is being fingerprinted', async () => {
    // Its notes may well be there: an example's, on a fresh install.
    const found: Record<string, FingerprintMiss> = {}
    await openSheet(true, (sessionId) => found[sessionId] ?? null)
    setStatus('listening')
    setFingerprinting({ done: 0, total: 2 })
    setLibrary([
      { sessionId: 'a', name: 'Alpha', ready: false },
      { sessionId: 'b', name: 'Bravo', ready: false },
    ])
    const rows = (): (string | null)[] =>
      screen.getAllByTestId('karaoke-find-song').map((row) => row.textContent)

    expect(rows()).toEqual([
      'AlphaLooking for its notes',
      'BravoLooking for its notes',
    ])
    // Alpha's fingerprint is made; Bravo has no notes, and nothing here
    // reads them (a phone that cannot stream).
    found.b = 'no-notes'
    setFingerprinting({ done: 2, total: 2 })
    setLibrary([
      { sessionId: 'a', name: 'Alpha', ready: true },
      { sessionId: 'b', name: 'Bravo', ready: false },
    ])
    expect(rows()).toEqual([
      'Alpha',
      'BravoTurn its notes on once to find it by singing',
    ])
  })

  it('says a song waits for the singing to stop, then how far its read has got', async () => {
    // A phone that streams, with a song just separated.
    vi.stubGlobal('AudioDecoder', vi.fn())
    vi.spyOn(console, 'info').mockImplementation(() => undefined)
    room.songs = [song('b', 'Bravo')]
    wantNotesRead('b')
    let progress: (percent: number) => void = () => undefined
    setKaraokeNotesReaderForTests(
      (_sessionId, run) =>
        new Promise(() => {
          progress = (percent) => run?.onProgress?.(percent)
        }),
    )
    await openSheet(true, () => 'no-notes')
    setStatus('listening')
    setLibrary([{ sessionId: 'b', name: 'Bravo', ready: false }])
    // The room holds back while the sheet listens (useKaraokeNotesReading).
    stopReadingKaraokeNotes('find')
    const row = (): string | null =>
      screen.getByTestId('karaoke-find-song').textContent
    expect(row()).toBe('BravoGets ready when you stop singing')

    // Something else on the mic keeps the room from reading: no promise.
    stopReadingKaraokeNotes('capture')
    expect(row()).toBe('BravoGets ready when the microphone is free')

    // The singing stops, and the room, at rest, reads the song.
    setStatus('quiet')
    readKaraokeNotes()
    progress(40)

    expect(row()).toBe('BravoGetting ready to find, 40%')
  })

  it('says what keeps a song out, and that one read since is found on Listen again', async () => {
    vi.stubGlobal('AudioDecoder', vi.fn())
    vi.spyOn(console, 'info').mockImplementation(() => undefined)
    room.songs = [
      song('b', 'Bravo'),
      song('c', 'Charlie'),
      song('d', 'Delta'),
      song('e', 'Echo'),
    ]
    for (const one of room.songs) wantNotesRead(one.sessionId)
    setKaraokeNotesReaderForTests(async (sessionId) => {
      if (sessionId === 'd') throw new Error('the stream broke')
      if (sessionId === 'e') return { kind: 'no-notes', seconds: 30 }
      return sessionId === 'b'
        ? { kind: 'too-long', bytes: 300_000_000 }
        : { kind: 'kept', notes: 120, seconds: 41 }
    })
    await openSheet(true, () => 'no-notes')
    setStatus('quiet')
    setLibrary(
      room.songs.map((one) => ({
        sessionId: one.sessionId,
        name: one.title,
        ready: false,
      })),
    )

    readKaraokeNotes()

    await waitFor(() =>
      expect(
        screen
          .getAllByTestId('karaoke-find-song')
          .map((row) => row.textContent),
      ).toEqual([
        'BravoToo long to find by singing',
        'CharlieReady to find when you listen again',
        'DeltaCould not be read',
        'EchoNo singing found in it to find it by',
      ]),
    )
  })

  it('says notes too thin to find a song by are that', async () => {
    await openSheet(true, (sessionId) => (sessionId === 'a' ? 'too-few' : null))
    setStatus('quiet')
    setLibrary([{ sessionId: 'a', name: 'Alpha', ready: false }])

    expect(screen.getByTestId('karaoke-find-song').textContent).toBe(
      'AlphaNo singing found in it to find it by',
    )
  })

  it('lists the closest songs once they come, a tap opening the song the row shows', async () => {
    await openSheet()
    setStatus('listening')
    setLibrary([{ sessionId: 'a', name: 'Alpha', ready: true }])
    setCandidates([match('a', 'Alpha', 81), match('b', 'Bravo', 40)])

    expect(screen.queryAllByTestId('karaoke-find-song')).toHaveLength(0)
    fireEvent.click(screen.getAllByTestId('karaoke-find-match')[1])
    expect(engine.picks).toEqual(['b'])
  })

  it('keeps its rows while the ranking moves, so a press is not lost to a rebuilt row', async () => {
    await openSheet()
    setStatus('listening')
    setCandidates([match('a', 'Alpha', 50), match('b', 'Bravo', 40)])
    const [first, second] = screen.getAllByTestId('karaoke-find-match')

    // A tick later, new objects, and the order swapped.
    setCandidates([match('b', 'Bravo', 52), match('a', 'Alpha', 49)])

    const now = screen.getAllByTestId('karaoke-find-match')
    expect(now[0]).toBe(first)
    expect(now[1]).toBe(second)
    expect(now[0].textContent).toContain('Bravo')
    fireEvent.click(now[0])
    expect(engine.picks).toEqual(['b'])
  })

  it('opens the song a row showed when it was pressed, though the ranking moved before the click', async () => {
    await openSheet()
    setStatus('listening')
    setCandidates([match('a', 'Alpha', 50), match('b', 'Bravo', 40)])
    const [first] = screen.getAllByTestId('karaoke-find-match')

    fireEvent.pointerDown(first)
    // A tick lands mid-press: Bravo moves into the row under the finger.
    setCandidates([match('b', 'Bravo', 52), match('a', 'Alpha', 49)])
    expect(first.textContent).toContain('Bravo')
    // A pointer's click counts one click (`detail`), a keyboard's none.
    fireEvent.click(first, { detail: 1 })

    expect(engine.picks).toEqual(['a'])
  })

  it('opens the song a row shows when the keyboard presses it', async () => {
    await openSheet()
    setStatus('listening')
    setCandidates([match('a', 'Alpha', 50), match('b', 'Bravo', 40)])
    const [first] = screen.getAllByTestId('karaoke-find-match')
    // A press that came to nothing (the finger dragged off the row) leaves
    // nothing behind for the keyboard.
    fireEvent.pointerDown(first)
    setCandidates([match('b', 'Bravo', 52), match('a', 'Alpha', 49)])

    fireEvent.click(first)

    expect(engine.picks).toEqual(['b'])
  })

  it('keeps what it found when the singing stops, and listens again on a tap', async () => {
    const { close } = await openSheet()
    setStatus('listening')
    setCandidates([match('a', 'Alpha', 50)])

    // The engine lets the mic go after a silence: the sheet stays.
    engine.giveUp?.()
    setStatus('quiet')
    expect(close).not.toHaveBeenCalled()
    expect(screen.getByTestId('karaoke-find-status').textContent).toBe(
      FIND_STATUS.quiet,
    )
    expect(screen.getAllByTestId('karaoke-find-match')).toHaveLength(1)

    fireEvent.click(screen.getByTestId('karaoke-find-again'))
    await waitFor(() => expect(engine.made).toHaveLength(2))
    expect(engine.disposed).toBe(1)
  })

  it('tells the room whether it holds the mic, so the room reads no notes meanwhile', async () => {
    const held: boolean[] = []
    render(() => (
      <KaraokeFindSheet
        isOpen
        close={() => undefined}
        host={HOST}
        onMic={(on) => held.push(on)}
      />
    ))
    await screen.findByTestId('karaoke-find-status')
    expect(held).toEqual([true])

    setStatus('listening')
    setStatus('quiet')

    expect(held).toEqual([true, false])
  })

  it('closes on its Close', async () => {
    const { close } = await openSheet()

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(close).toHaveBeenCalledTimes(1)
  })
})

describe('the Songs sheet', () => {
  // The row is the action that opens Mercury Sing, and keeps its words.
  it('starts with Find by singing where the room offers it', () => {
    const onFind = vi.fn()
    render(() => (
      <KaraokeLibrarySheet
        isOpen
        close={() => undefined}
        songs={() => [song('a', 'Alpha')]}
        currentId={() => null}
        onPick={() => undefined}
        onFind={onFind}
      />
    ))

    expect(screen.getByTestId('karaoke-find-open').textContent).toContain(
      'Find by singing',
    )
    fireEvent.click(screen.getByTestId('karaoke-find-open'))
    expect(onFind).toHaveBeenCalledTimes(1)
  })

  it('has no such row without it', () => {
    render(() => (
      <KaraokeLibrarySheet
        isOpen
        close={() => undefined}
        songs={() => [song('a', 'Alpha')]}
        currentId={() => null}
        onPick={() => undefined}
      />
    ))

    expect(screen.queryByTestId('karaoke-find-open')).toBeNull()
  })
})

describe("the room's host", () => {
  const cue = vi.fn()
  const host = roomFindHost({
    songs: () => [song('a', 'Alpha'), song('b', 'Bravo')],
    seeded: () => Promise.resolve(),
    cue,
  })

  it('listens for the room’s songs by their titles', async () => {
    expect(await host.songs()).toEqual([
      { sessionId: 'a', name: 'Alpha' },
      { sessionId: 'b', name: 'Bravo' },
    ])
    // The sheet says it in its own words; no toast over it.
    expect(host.heardNothing).toBeUndefined()
  })

  it('fingerprints a song from the notes it keeps, and none without notes', async () => {
    notes.saved.set('a', {
      mergedNotes: [
        { midi: 60, noteName: 'C4', startSec: 10, endSec: 10.5 },
        { midi: 62, noteName: 'D4', startSec: 10.5, endSec: 11 },
        { midi: 64, noteName: 'E4', startSec: 11, endSec: 12 },
      ],
    })

    const fp = await host.fingerprint(
      { sessionId: 'a', name: 'Alpha' },
      () => false,
    )
    expect(fp?.melodyId).toBe('stem:a')
    expect(fp?.pitchSequence).toEqual([60, 62, 64])
    expect(fp?.firstNoteStartSec).toBe(10)
    expect(
      await host.fingerprint({ sessionId: 'b', name: 'Bravo' }, () => false),
    ).toBeNull()
  })

  it('cues a find on the stage where the singer has got to', () => {
    host.launch({ sessionId: 'b', name: 'Bravo' }, 63.5)
    expect(cue).toHaveBeenCalledWith('b', 63.5)
  })
})

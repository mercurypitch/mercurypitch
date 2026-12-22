// ============================================================
// The room's Mercury Sing sheet, over a stand-in engine, for its copy tests
// ============================================================
//
// The real engine (mercury-sing-engine.ts) opens the microphone, and the
// room's reader (karaoke-notes-reader.ts) reads songs. The tests of the
// sheet's English (karaoke-find-english.test.tsx) and of its words in the
// pseudo-language (karaoke-find-pseudo.test.tsx) put these in their place:
// what each would say of the songs is a signal or a table here.

import { render, screen } from '@solidjs/testing-library'
import { batch, createSignal } from 'solid-js'
import type { MercurySingCandidateView, MercurySingLibraryEntry, MercurySingStatus, } from '@/features/mercury-sing/mercury-sing-engine'
import type { KaraokeNotesState, NotesHold } from './karaoke-notes-reader'
import type { FingerprintMiss, MercurySingHost } from './karaoke-room-find'
import type { KaraokeFindSheet } from './KaraokeFindSheet'

const [status, setStatus] = createSignal<MercurySingStatus>('starting')
const [candidates, setCandidates] = createSignal<MercurySingCandidateView[]>([])
const [library, setLibrary] = createSignal<MercurySingLibraryEntry[]>([])
const [looking, setLooking] = createSignal(false)
const [opening, setOpening] = createSignal(false)
const [hold, setHold] = createSignal<NotesHold | null>(null)

/** A song the sheet cannot find yet: what is known of its notes. */
interface Unready {
  notes: KaraokeNotesState
  miss: FingerprintMiss | null
}
let unready: readonly Unready[] = []

/** The listening as a state has it. What is left out is as it starts. */
export interface Listening {
  status: MercurySingStatus
  /** The songs the sheet cannot find yet, a row each. */
  songs?: readonly Unready[]
  /** The engine is still at work on the songs' fingerprints. */
  looking?: boolean
  /** Why the room reads no song's notes meanwhile. */
  hold?: NotesHold
  /** The closest songs, of which the first is about to open or not. */
  closest?: 'found' | 'about to open'
}

const closest = (sessionId: string, name: string, confidence: number) => ({
  sessionId,
  name,
  confidence,
  matchOffsetSec: 40,
  breakdown: { pitch: 0, interval: 0, chroma: 0, rhythm: 0 },
})

/** Put the listening in that state. */
export function listen(now: Listening): void {
  unready = now.songs ?? []
  batch(() => {
    setStatus(now.status)
    setLooking(now.looking ?? false)
    setHold(now.hold ?? null)
    setOpening(now.closest === 'about to open')
    setLibrary([
      { sessionId: 'ready', name: 'Harbour', ready: true },
      ...unready.map((_, at) => ({
        sessionId: String(at),
        name: `Boats ${String(at)}`,
        ready: false,
      })),
    ])
    setCandidates(
      now.closest === undefined
        ? []
        : [closest('a', 'Harbour', 81), closest('b', 'Boats 0', 40)],
    )
  })
}

/** The engine's stand-in: what `listen` put in it, and no microphone. */
export const createEngineStandIn = () => ({
  status,
  candidates,
  armed: () => ({
    kind: opening() ? 'arming' : 'listening',
    leaderId: opening() ? 'a' : null,
    armedFraction: 0,
  }),
  elapsedSec: () => 7,
  trail: () => [50, 52, Number.NaN, 55, 57],
  library,
  libraryCount: () => 1,
  fingerprinting: () => ({ done: 0, total: looking() ? 1 : 0 }),
  frozen: () => false,
  pick: () => false,
  pickSession: () => false,
  openFromLibrary: () => false,
  dispose: () => undefined,
})

/** The notes reader's stand-in: the state `listen` gave each song. */
export const notesReaderStandIn = {
  karaokeNotesState: (sessionId: string): KaraokeNotesState =>
    unready[Number(sessionId)]?.notes ?? { kind: 'idle' },
  karaokeNotesHold: hold,
}

const HOST: MercurySingHost = {
  songs: async () => Promise.resolve([]),
  fingerprint: async () => Promise.resolve(null),
  launch: () => undefined,
}

/** The sheet, listening. It is handed over, since it loads what is above. */
export function openFinder(Sheet: typeof KaraokeFindSheet): HTMLElement {
  render(() => (
    <Sheet
      isOpen
      close={() => undefined}
      host={HOST}
      missOf={(sessionId) => unready[Number(sessionId)]?.miss ?? null}
    />
  ))
  return screen.getByRole('dialog')
}

// ============================================================
// Mercury Sing in the Karaoke room in the pseudo-language
// ============================================================
//
// The sheet that finds a song by singing: what it is doing, the songs it
// listens for with what keeps each from being found, the closest ones, and
// the notice for a song that has gone since. Every state is opened in English
// and then turned to the pseudo-language: each word comes through the
// language layer, so what still reads the same is a song's name or a figure
// the code writes. The engine and the room's reader are stand-ins
// (karaoke-find.fixture.tsx).
//
// The walk is held to every message of karaoke-find.messages.ts.

import { cleanup, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))
vi.mock('./karaoke-find.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { KARAOKE_FIND } = await importOriginal<{ KARAOKE_FIND: object }>()
  return { KARAOKE_FIND: noteAsked('i18n:karaoke-find', KARAOKE_FIND) }
})
vi.mock('@/features/mercury-sing/mercury-sing-engine', async () => {
  const { createEngineStandIn } = await import('./karaoke-find.fixture')
  return { createMercurySingEngine: createEngineStandIn }
})
vi.mock('./karaoke-notes-reader', async () => {
  const { notesReaderStandIn } = await import('./karaoke-find.fixture')
  return notesReaderStandIn
})

import { setAppLocale } from '@/lib/i18n/locale'
import { notifications, resetNotifications } from '@/stores/notifications-store'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain, plainIn } from '@/tests/helpers/plain-letters'
import type { Listening } from './karaoke-find.fixture'
import { listen, openFinder } from './karaoke-find.fixture'
import type { KaraokeNotesState } from './karaoke-notes-reader'
import { KARAOKE_ROOM } from './karaoke-room.messages'
import { createRoomFind } from './karaoke-room-find'
import type { RoomSong } from './karaoke-room-library'
import { KaraokeFindSheet } from './KaraokeFindSheet'

const WAITING: KaraokeNotesState = { kind: 'waiting' }
const failed = (
  why: 'too-long' | 'no-notes' | 'no-vocal' | 'no-stream' | 'unreadable',
) => ({ notes: { kind: 'failed', why } as const, miss: null })

/** Every state the sheet has words for. */
const STATES: Readonly<Record<string, Listening>> = {
  'the microphone on its way': { status: 'starting' },
  'the listening': { status: 'listening' },
  'the listening once it stopped': { status: 'quiet' },
  'no microphone': { status: 'mic-denied' },
  'no songs': { status: 'no-library' },
  'a song about to play': { status: 'launching' },
  'the closest songs': { status: 'quiet', closest: 'found' },
  'the closest song about to open': {
    status: 'listening',
    closest: 'about to open',
  },
  'songs getting ready': {
    status: 'listening',
    songs: [
      { notes: { kind: 'reading', percent: 40 }, miss: null },
      { notes: { kind: 'read' }, miss: 'no-notes' },
      { notes: WAITING, miss: 'no-notes' },
    ],
  },
  'songs it looks through': {
    status: 'listening',
    songs: [
      { notes: { kind: 'idle' }, miss: null },
      { notes: { kind: 'read' }, miss: null },
    ],
    looking: true,
  },
  'songs it has looked through': {
    status: 'listening',
    songs: [
      { notes: { kind: 'idle' }, miss: 'no-notes' },
      { notes: { kind: 'read' }, miss: 'too-few' },
    ],
  },
  'a song that waits for the singing': {
    status: 'listening',
    songs: [{ notes: WAITING, miss: 'no-notes' }],
    hold: 'find',
  },
  'a song that waits for the microphone': {
    status: 'listening',
    songs: [{ notes: WAITING, miss: 'no-notes' }],
    hold: 'capture',
  },
  'a song that waits for the stage': {
    status: 'listening',
    songs: [{ notes: WAITING, miss: 'no-notes' }],
    hold: 'playing',
  },
  'songs it cannot find': {
    status: 'listening',
    songs: [
      failed('too-long'),
      failed('no-notes'),
      failed('no-vocal'),
      failed('no-stream'),
      failed('unreadable'),
    ],
  },
}

const plain = (): string[] => plainIn(document.body, ['Harbour', 'Boats'])

/** The sheet, in that state. The listening is loaded as it opens. */
async function open(state: Listening): Promise<void> {
  listen(state)
  openFinder(KaraokeFindSheet)
  await screen.findByTestId('karaoke-find-status')
}

/** What the room hands the listening, over those songs. */
const hostOver = (songs: readonly RoomSong[]) =>
  createRoomFind({
    songs: () => songs,
    seeded: async () => Promise.resolve(),
    clearStage: () => undefined,
    play: () => undefined,
  }).host

/** What the room says of a song that has gone since the sheet opened. */
function gone(): string[] {
  resetNotifications()
  hostOver([]).launch({ sessionId: 'gone', name: 'Harbour' }, 12)
  return notifications().map((note) => note.message)
}

beforeEach(() => localStorage.clear())
afterEach(cleanup)

describe("the room's Mercury Sing in the pseudo-language", () => {
  it.each(Object.entries(STATES))(
    'leaves nothing in plain English of %s',
    async (_, state) => {
      await open(state)
      // The sweep reads the same sheet in English, so it sees its words.
      expect(plain().length).toBeGreaterThan(3)
      setAppLocale('en-XA')
      expect(plain()).toEqual([])
    },
  )

  it('says that a song has gone in the language of the app', () => {
    expect(gone().map((line) => holdsPlain(line))).toEqual([true])
    setAppLocale('en-XA')
    expect(gone().map((line) => holdsPlain(line))).toEqual([false])
  })

  it('lists a song without a name in the language of the app', async () => {
    const [listed] = await hostOver([
      {
        sessionId: 'mine',
        // As the library reads it (karaoke-room-library.ts).
        get title() {
          return KARAOKE_ROOM.untitledSong
        },
        artist: null,
        durationSec: null,
        credit: null,
        kind: 'yours',
        stems: { vocal: '', instrumental: '' },
      },
    ]).songs()
    expect(listed.name).toBe('Untitled song')
    setAppLocale('en-XA')
    expect(holdsPlain(listed.name)).toBe(false)
  })

  it('has come to every message', async () => {
    forgetAsked()
    for (const state of Object.values(STATES)) {
      await open(state)
      cleanup()
    }
    gone()
    expect(neverAsked('i18n:karaoke-find')).toEqual([])
  })
})

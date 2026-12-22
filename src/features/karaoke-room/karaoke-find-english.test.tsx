// ============================================================
// Mercury Sing in the Karaoke room, in English, word for word
// ============================================================
//
// The sheet that listens while the singer sings a bit of a song: what it is
// doing, the songs it listens for with what keeps each from being found, the
// closest ones, and the notice for a song that has gone since. Every line is
// held whole, where it stands, with what a screen reader hears of it. The
// engine and the room's reader are stand-ins (karaoke-find.fixture.tsx).
//
// Written before the English moved into messages, and left as it was by the
// move.

import { cleanup, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
}))
vi.mock('@/features/mercury-sing/mercury-sing-engine', async () => {
  const { createEngineStandIn } = await import('./karaoke-find.fixture')
  return { createMercurySingEngine: createEngineStandIn }
})
vi.mock('./karaoke-notes-reader', async () => {
  const { notesReaderStandIn } = await import('./karaoke-find.fixture')
  return notesReaderStandIn
})

import { notifications, resetNotifications } from '@/stores/notifications-store'
import { saidIn } from '@/tests/helpers/said-in'
import type { Listening } from './karaoke-find.fixture'
import { listen, openFinder } from './karaoke-find.fixture'
import type { KaraokeNotesState } from './karaoke-notes-reader'
import { createRoomFind } from './karaoke-room-find'
import { KaraokeFindSheet } from './KaraokeFindSheet'

beforeEach(() => {
  resetNotifications()
  localStorage.clear()
})
afterEach(cleanup)

/** What the sheet always says: its name, over a way out. */
const HEAD = ['name: Mercury Sing', 'Mercury Sing', 'name: Close']

/** What the sheet says in a state, under its name. */
async function said(state: Listening): Promise<string[]> {
  listen(state)
  const sheet = openFinder(KaraokeFindSheet)
  // The listening is loaded as the sheet opens.
  await screen.findByTestId('karaoke-find-status')
  const lines = saidIn(sheet)
  expect(lines.slice(0, 3)).toEqual(HEAD)
  cleanup()
  return lines.slice(3)
}

/** The rows of songs it cannot find yet: what is under each one's name. */
async function under(
  songs: NonNullable<Listening['songs']>,
  state: Partial<Listening> = {},
): Promise<string[]> {
  const lines = await said({ status: 'listening', songs, ...state })
  return lines.filter((_, at) => /^Boats \d$/u.test(lines[at - 1] ?? ''))
}

describe('what the sheet is doing', () => {
  it('is said while it is still on its way', () => {
    listen({ status: 'starting' })
    expect(saidIn(openFinder(KaraokeFindSheet))).toEqual([
      ...HEAD,
      'Getting the microphone ready.',
    ])
  })

  it('is said over the songs it listens for', async () => {
    const songs = [
      'Listening for',
      'Harbour',
      'A tap plays a song from the top.',
    ]
    expect(await said({ status: 'starting' })).toEqual([
      'Getting the microphone ready.',
      ...songs,
    ])
    expect(await said({ status: 'listening' })).toEqual([
      'Sing a bit of any song in the list, any part.',
      '0:07',
      ...songs,
    ])
    expect(await said({ status: 'quiet' })).toEqual([
      'Stopped listening when the singing stopped.',
      'Listen again',
      ...songs,
    ])
    expect(await said({ status: 'mic-denied' })).toEqual([
      'Merc needs the microphone to hear you.',
      ...songs,
    ])
    expect(await said({ status: 'no-library' })).toEqual([
      'There are no songs to listen for yet.',
      ...songs,
    ])
    expect(await said({ status: 'launching' })).toEqual(['Joining you.'])
  })
})

describe('the closest songs', () => {
  it('are named, and the one about to open is asked about', async () => {
    const rest = ['Tap your song, and it plays from where you are.']
    expect(await said({ status: 'quiet', closest: 'found' })).toEqual([
      'Stopped listening when the singing stopped.',
      'Listen again',
      'Closest',
      'Harbour',
      'Play',
      'Boats 0',
      'Play',
      ...rest,
    ])
    expect(
      await said({ status: 'listening', closest: 'about to open' }),
    ).toEqual([
      'Sing a bit of any song in the list, any part.',
      '0:07',
      'Closest',
      'Harbour',
      'This one?',
      'Boats 0',
      'Play',
      ...rest,
    ])
  })
})

describe('a song it cannot find yet', () => {
  const waiting: KaraokeNotesState = { kind: 'waiting' }
  const failed = (why: 'too-long' | 'no-notes' | 'no-vocal' | 'no-stream') => ({
    notes: { kind: 'failed', why } as const,
    miss: null,
  })

  it('says how far it has got with it', async () => {
    expect(
      await under([
        { notes: { kind: 'reading', percent: 40 }, miss: null },
        { notes: { kind: 'read' }, miss: 'no-notes' },
      ]),
    ).toEqual([
      'Getting ready to find, 40%',
      'Ready to find when you listen again',
    ])
    expect(
      await under(
        [
          { notes: { kind: 'idle' }, miss: null },
          { notes: waiting, miss: null },
        ],
        { looking: true },
      ),
    ).toEqual(['Looking for its notes', 'Getting ready to find'])
  })

  it('says what it waits for', async () => {
    const song = [{ notes: waiting, miss: 'no-notes' as const }]
    expect(await under(song, { hold: 'find' })).toEqual([
      'Gets ready when you stop singing',
    ])
    expect(await under(song, { hold: 'capture' })).toEqual([
      'Gets ready when the microphone is free',
    ])
    expect(await under(song, { hold: 'playing' })).toEqual([
      'Gets ready when the song is paused',
    ])
    expect(await under(song)).toEqual(['Getting ready to find'])
  })

  it('says why it cannot', async () => {
    expect(
      await under([
        failed('too-long'),
        failed('no-notes'),
        failed('no-vocal'),
        failed('no-stream'),
        { notes: { kind: 'failed', why: 'unreadable' }, miss: null },
        { notes: { kind: 'noted' }, miss: 'too-few' },
        { notes: { kind: 'idle' }, miss: 'no-notes' },
      ]),
    ).toEqual([
      'Too long for this phone to find',
      'No singing found in it to find it by',
      'Could not be read',
      'Turn its notes on once to find it by singing',
      'Could not be read',
      'No singing found in it to find it by',
      'Turn its notes on once to find it by singing',
    ])
  })
})

describe('a song that has gone since the sheet opened', () => {
  it('is said to have gone', () => {
    const find = createRoomFind({
      songs: () => [],
      seeded: async () => Promise.resolve(),
      clearStage: () => undefined,
      play: () => undefined,
    })
    find.host.launch({ sessionId: 'gone', name: 'Harbour' }, 12)
    expect(notifications().map((note) => note.message)).toEqual([
      'That song is not in the room any more.',
    ])
  })
})

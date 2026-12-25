// ============================================================
// The sync dialog in English, word for word
// ============================================================
//
// Every line the dialog builds with a value, held to its whole English: the
// receiving device's own room, with and without the browser's allowance and
// low or not; who it is connected to, by name or not, with the room over
// there or without it; each song's row and its notes; Select all and Select
// missing, in a group or not; the send button's count; a selection too big
// for the other device; the queue; and each transfer's state and numbers.
// Written before the English moved into messages, and left as it was by the
// move.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SyncTransfer } from '@/stores/sync-store'
import type { UvrSession } from '@/stores/uvr-store'
import { SyncDevicesModal } from '../sync/SyncDevicesModal'

const MB = 1024 * 1024

const sync = vi.hoisted(() => ({
  clearFinishedTransfers: vi.fn(),
  enqueueSongs: vi.fn(),
  sendSongToPeer: vi.fn(() => Promise.resolve()),
  startSyncReceive: vi.fn(() => Promise.resolve()),
  startSyncSend: vi.fn(() => Promise.resolve()),
  stopQueue: vi.fn(),
  stopSync: vi.fn(),
  takeSyncCodeToJoin: vi.fn((): string | null => null),
  estimatePackedBytes: vi.fn(
    (session: { sessionId: string }): number =>
      (session.sessionId.startsWith('big') ? 30 : 5) * 1024 * 1024,
  ),
}))

const state = vi.hoisted(() => ({
  sessions: [] as unknown[],
  groups: [] as unknown[],
  ownRoom: null as { freeBytes: number; quota: number } | null,
  peerRoom: null as { freeBytes: number; quota: number } | null,
  peerLabel: 'The other one' as string | null,
  peerSongs: null as ReadonlySet<string> | null,
  queue: [] as string[],
  role: null as 'send' | 'receive' | null,
  syncState: 'connected' as string,
  transfers: [] as SyncTransfer[],
  noAudio: new Set<string>(),
}))

// The repair reads the database; here a song is named or not as a test says.
// The predicate is the service's own rule (song-identity-service.test.ts).
vi.mock('@/db/services/song-identity-service', () => ({
  repairMissingSongIdentities: () => Promise.resolve(0),
  needsSongIdentity: (s: UvrSession) =>
    s.status === 'completed' &&
    (s.fileHash === undefined || s.fileHash === '') &&
    s.provider !== 'examples',
  songIdentityUnavailable: (id: string) => state.noAudio.has(id),
}))

vi.mock('@/stores/sync-store', () => ({
  ...sync,
  isLiveTransfer: (t: SyncTransfer) =>
    t.status === 'packing' ||
    t.status === 'preparing' ||
    t.status === 'transferring',
  syncBusy: () => false,
  syncError: () => null,
  syncOwnRoom: () => state.ownRoom,
  syncPeerLabel: () => state.peerLabel,
  syncPeerRoom: () => state.peerRoom,
  syncPeerSongs: () => state.peerSongs,
  syncQueue: () => state.queue,
  syncRole: () => state.role,
  syncRoomId: () => 'ABCD1234',
  syncState: () => state.syncState,
  syncTransfers: () => state.transfers,
}))

vi.mock('@/stores/uvr-store', () => ({
  getAllUvrSessionsReactive: () => state.sessions,
  getGroupsReactive: () => state.groups,
}))

vi.mock('@/lib/jam/signaling', () => ({ jamSignalingIsMocked: () => false }))

vi.mock('@/components/QrCode', () => ({
  QrCode: (props: { label: string }) => (
    <span role="img" aria-label={props.label} />
  ),
}))

// An icon with no words of its own, as the real one has none.
vi.mock('../icons', () => ({
  DeviceSync: () => <svg />,
}))

function song(
  sessionId: string,
  overrides: Partial<UvrSession> = {},
): UvrSession {
  return {
    sessionId,
    status: 'completed',
    progress: 100,
    fileHash: `hash-${sessionId}`,
    createdAt: 1,
    originalFile: { name: `${sessionId}.wav`, size: 10, mimeType: 'audio/wav' },
    outputs: { vocal: 'blob:v', instrumental: 'blob:i' },
    stemMeta: { vocal: { size: 10 }, instrumental: { size: 10 } },
    ...overrides,
  } as UvrSession
}

function transfer(overrides: Partial<SyncTransfer>): SyncTransfer {
  return {
    fileHash: 'hash-t',
    title: 'A Song',
    direction: 'out',
    status: 'transferring',
    ratio: 0.25,
    bytes: 5 * MB,
    ...overrides,
  }
}

/** The text of each paragraph in the dialog that starts with `start`. */
const lines = (start: string): (string | null)[] =>
  [...document.querySelectorAll('[data-testid="sync-modal"] p')]
    .map((p) => p.textContent)
    .filter((text) => text?.startsWith(start) === true)

/** The label of the Select all box. */
const selectLabel = (): string | null | undefined =>
  [...document.querySelectorAll('[data-testid="sync-modal"] label')].find(
    (label) => label.querySelector('input[type="checkbox"]') !== null,
  )?.textContent

function open(): void {
  render(() => <SyncDevicesModal onClose={() => {}} />)
}

beforeEach(() => {
  state.sessions = []
  state.noAudio = new Set()
  state.groups = []
  state.ownRoom = null
  state.peerRoom = null
  state.peerLabel = 'The other one'
  state.peerSongs = null
  state.queue = []
  state.role = null
  state.syncState = 'connected'
  state.transfers = []
  vi.clearAllMocks()
  sync.takeSyncCodeToJoin.mockReturnValue(null)
})

afterEach(cleanup)

describe('the receiving device’s own room, word for word', () => {
  beforeEach(() => {
    state.role = 'receive'
    state.syncState = 'waiting'
  })

  it('says what is free, with what the device allows', () => {
    state.ownRoom = { freeBytes: 500 * MB, quota: 1024 * MB }
    open()
    expect(lines('This device has')).toEqual([
      'This device has 500.0\u00a0MB free for songs (out of 1024.0\u00a0MB).',
    ])
  })

  it('says what is free, where the device says no allowance', () => {
    state.ownRoom = { freeBytes: 500 * MB, quota: 0 }
    open()
    expect(lines('This device has')).toEqual([
      'This device has 500.0\u00a0MB free for songs.',
    ])
  })

  it('says that little is free, with what the device allows', () => {
    state.ownRoom = { freeBytes: 12 * MB, quota: 16 * MB }
    open()
    expect(lines('This device has')).toEqual([
      'This device has 12.0\u00a0MB free for songs (out of 16.0\u00a0MB). That is not much: most songs need 5-15 MB, and a long one more.',
    ])
  })

  it('says that little is free, where the device says no allowance', () => {
    state.ownRoom = { freeBytes: 12 * MB, quota: 0 }
    open()
    expect(lines('This device has')).toEqual([
      'This device has 12.0\u00a0MB free for songs. That is not much: most songs need 5-15 MB, and a long one more.',
    ])
  })
})

describe('who the dialog is connected to, word for word', () => {
  it('names the sending device on the receiving one, or says another device', () => {
    state.role = 'receive'
    open()
    expect(lines('Connected:')).toEqual(['Connected: The other one'])
    cleanup()

    state.peerLabel = null
    open()
    expect(lines('Connected:')).toEqual(['Connected: another device'])
  })

  it('names the receiving device on the sending one, with its room when known', () => {
    state.role = 'send'
    state.peerRoom = { freeBytes: 1024, quota: 0 }
    open()
    expect(lines('Connected:')).toEqual([
      'Connected: The other one, 1\u00a0KB free',
    ])
    cleanup()

    state.peerLabel = null
    state.peerRoom = { freeBytes: 500 * MB, quota: 0 }
    open()
    expect(lines('Connected:')).toEqual([
      'Connected: another device, 500.0\u00a0MB free',
    ])
    cleanup()

    state.peerRoom = null
    open()
    expect(lines('Connected:')).toEqual(['Connected: another device'])
  })
})

describe('each song’s row, word for word', () => {
  beforeEach(() => {
    state.role = 'send'
    state.peerRoom = { freeBytes: 20 * MB, quota: 0 }
  })

  it('names each song, and says why one cannot go or need not', () => {
    state.sessions = [
      song('fits'),
      song('held'),
      song('untitled', { originalFile: undefined }),
      song('big'),
      song('naming', { fileHash: undefined }),
      song('gone', { fileHash: '' }),
    ]
    state.peerSongs = new Set(['hash-held'])
    state.noAudio = new Set(['gone'])
    open()

    // Each row: its tick box's name, its title with any note after it, and
    // its own Send. A song too big for over there has no tick box.
    expect(
      screen
        .getAllByTestId('sync-song-row')
        .map((row) => [
          row
            .querySelector('input[type="checkbox"]')
            ?.getAttribute('aria-label'),
          [...row.children].find(
            (child) => child.tagName === 'SPAN' && child.textContent !== '',
          )?.textContent,
          row.querySelector('button')?.textContent,
        ]),
    ).toEqual([
      ['Send fits.wav', 'fits.wav', ' Send'],
      ['Send this song', 'Untitled song', ' Send'],
      ['Send held.wav', 'held.wav, already on that device', ' Send'],
      [
        undefined,
        'big.wav, about 30.0\u00a0MB, too big for that device',
        ' Send',
      ],
      [undefined, 'naming.wav, getting it ready to send…', ' Send'],
      [
        undefined,
        'gone.wav, its audio is not on this device, so it cannot be sent',
        ' Send',
      ],
    ])
  })

  it('says there is nothing to send, in place of an empty list', () => {
    open()
    expect(screen.getByTestId('sync-send-empty').textContent).toBe(
      'No songs to send yet. New songs show up here once they are ready.',
    )
  })
})

describe('Select all and Select missing, word for word', () => {
  beforeEach(() => {
    state.role = 'send'
    state.groups = [{ id: 'duets', name: 'Duets' }]
    state.sessions = [
      song('one', { groupId: 'duets' }),
      song('two', { groupId: 'duets' }),
      song('three', { groupId: 'duets' }),
    ]
  })

  it('says all when nothing is over there yet, in the group or not', () => {
    open()
    expect(selectLabel()).toBe('Select all')

    fireEvent.click(screen.getByRole('button', { name: 'Duets' }))
    expect(selectLabel()).toBe('Select all in this group')
  })

  it('says missing when some are over there already, in the group or not', () => {
    state.peerSongs = new Set(['hash-one'])
    open()
    expect(selectLabel()).toBe('Select missing')

    fireEvent.click(screen.getByRole('button', { name: 'Duets' }))
    expect(selectLabel()).toBe('Select missing in this group')
  })
})

describe('sending what is ticked, word for word', () => {
  beforeEach(() => {
    state.role = 'send'
    state.sessions = [song('one'), song('two')]
  })

  const tick = (index: number): void => {
    const row = screen.getAllByTestId('sync-song-row').at(index)
    const box = row?.querySelector<HTMLInputElement>('input[type="checkbox"]')
    if (box) fireEvent.click(box)
  }

  it('counts one song and two, with their size', () => {
    open()
    tick(0)
    expect(screen.getByTestId('sync-send-picked').textContent).toBe(
      ' Send 1 song (5.0\u00a0MB)',
    )

    tick(1)
    expect(screen.getByTestId('sync-send-picked').textContent).toBe(
      ' Send 2 songs (10.0\u00a0MB)',
    )
  })

  it('says a selection is too big for the other device, by its name or not', () => {
    state.peerRoom = { freeBytes: 8 * MB, quota: 0 }
    open()
    tick(0)
    tick(1)
    expect(lines('That is more than')).toEqual([
      'That is more than The other one has room for. Untick a few and try again.',
    ])
    cleanup()

    state.peerLabel = null
    open()
    tick(0)
    tick(1)
    expect(lines('That is more than')).toEqual([
      'That is more than that device has room for. Untick a few and try again.',
    ])
  })

  it('counts the songs still waiting in the queue', () => {
    state.queue = ['two']
    open()
    expect(screen.getByText(/more waiting to be sent$/u).textContent).toBe(
      '1 more waiting to be sent',
    )
    cleanup()

    state.queue = ['two', 'three', 'four']
    open()
    expect(screen.getByText(/more waiting to be sent$/u).textContent).toBe(
      '3 more waiting to be sent',
    )
  })
})

describe('each transfer, word for word', () => {
  it('says where each one is, in both directions', () => {
    state.role = 'send'
    state.transfers = [
      transfer({ status: 'packing', ratio: 0.4 }),
      transfer({ status: 'preparing', direction: 'in' }),
      transfer({ status: 'transferring', ratio: 0.25 }),
      transfer({ status: 'transferring', direction: 'in', ratio: 0.666 }),
      transfer({
        status: 'done',
        elapsedMs: 4800,
        mbps: 2.33,
        bytes: 11.2 * MB,
      }),
      transfer({ status: 'done', direction: 'in', elapsedMs: 2000, mbps: 2.5 }),
      transfer({ status: 'already' }),
      transfer({ status: 'already', direction: 'in' }),
      transfer({ status: 'failed', message: 'The other device went away.' }),
    ]
    open()

    expect(
      screen
        .getAllByTestId('sync-transfer')
        .map((row) => [
          row.firstElementChild?.lastElementChild?.textContent,
          row.querySelector('p')?.textContent ?? null,
        ]),
    ).toEqual([
      ['Packing 40%', null],
      ['Being prepared. This can take a minute', null],
      ['Sending 25%', null],
      ['Receiving 67%', null],
      ['Sent', '11\u00a0MB in 4.8\u00a0s, 2.3\u00a0MB/s'],
      ['In your library', '5.0\u00a0MB in 2.0\u00a0s, 2.5\u00a0MB/s'],
      ['Already on that device', null],
      ['Already in this library', null],
      ['Did not finish', 'The other device went away.'],
    ])
  })
})

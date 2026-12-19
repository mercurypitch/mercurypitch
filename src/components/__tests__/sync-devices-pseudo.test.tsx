// ============================================================
// The sync dialog and its chip in the pseudo-language
// ============================================================
//
// Every word the sync dialog and the chip's tooltip write themselves comes
// through the language layer (sync-devices.messages.ts,
// sync-chip.messages.ts), so a page in the pseudo-language shows none of it
// in plain English: the chooser, the preview build's note, the receiving
// device with its code and its room, the sending device before and after
// it connects, the song list with its notes, its count and its queue, and
// each transfer. What it still shows is named where it is asserted: the
// songs' and the groups' names, which are the singer's, the other device's
// own name, the room code, and why a transfer did not finish, which the
// sync session says (the chip's own label is the session's words too).
// A row's state while it moves is a message holding a message, so the
// sweep is the one that reads a message within a message.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setAppLocale } from '@/lib/i18n/locale'
import type { SyncTransfer } from '@/stores/sync-store'
import type { UvrSession } from '@/stores/uvr-store'
import { plainEnglish } from '@/tests/helpers/pseudo-sweep'
import { SyncDevicesModal } from '../sync/SyncDevicesModal'
import { SyncTransferChip } from '../sync/SyncTransferChip'

const MB = 1024 * 1024

/** A message as the pseudo-language serves it: bracketed whole. */
const PSEUDO = /^⟦.*⟧$/su

/** The other device's own name, the room code and a failure, as given. */
const PEER = 'The other one'
const CODE = 'ABCD1234'
const WENT_AWAY = 'The other device went away.'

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
  mocked: false,
  roomId: 'ABCD1234' as string | null,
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
  syncRoomId: () => state.roomId,
  syncState: () => state.syncState,
  syncTransfers: () => state.transfers,
}))

vi.mock('@/stores/uvr-store', () => ({
  getAllUvrSessionsReactive: () => state.sessions,
  getGroupsReactive: () => state.groups,
}))

vi.mock('@/stores/sync-ui-store', () => ({
  openSyncModal: vi.fn(),
  syncSummary: () => ({ transfer: { pct: 40 } }),
  syncSummaryLabel: () => 'Sending A Song',
}))

vi.mock('@/lib/jam/signaling', () => ({
  jamSignalingIsMocked: () => state.mocked,
}))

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

function dialog(): HTMLElement {
  render(() => <SyncDevicesModal onClose={() => {}} />)
  return screen.getByTestId('sync-modal')
}

beforeEach(() => {
  setAppLocale('en-XA')
  state.mocked = false
  state.roomId = CODE
  state.sessions = []
  state.groups = []
  state.ownRoom = null
  state.peerRoom = null
  state.peerLabel = PEER
  state.peerSongs = null
  state.noAudio = new Set()
  state.queue = []
  state.role = null
  state.syncState = 'idle'
  state.transfers = []
  vi.clearAllMocks()
  sync.takeSyncCodeToJoin.mockReturnValue(null)
})

afterEach(cleanup)

describe('the sync dialog in the pseudo-language', () => {
  it('opens on the two choices in the layer’s words', () => {
    const root = dialog()

    expect(root.getAttribute('aria-label')).toMatch(PSEUDO)
    expect(plainEnglish(root)).toEqual([])
  })

  it('says a preview build cannot pair in the layer’s words', () => {
    state.mocked = true
    const root = dialog()

    expect(plainEnglish(root)).toEqual([])
  })

  it('shows the receiving device’s code, its hints and its room, and leaves only the code', () => {
    state.role = 'receive'
    state.syncState = 'waiting'
    state.ownRoom = { freeBytes: 12 * MB, quota: 16 * MB }
    const root = dialog()

    expect(screen.getByRole('img').getAttribute('aria-label')).toMatch(PSEUDO)
    expect(plainEnglish(root, { names: [CODE] })).toEqual([])
    cleanup()

    state.ownRoom = { freeBytes: 500 * MB, quota: 0 }
    state.syncState = 'connected'
    expect(plainEnglish(dialog(), { names: [CODE, PEER] })).toEqual([])
  })

  it('says why no code shows, in the layer’s words', () => {
    state.role = 'receive'
    state.roomId = null
    // Not open, with Try again; then opening.
    expect(plainEnglish(dialog())).toEqual([])
    cleanup()

    state.syncState = 'starting'
    expect(plainEnglish(dialog())).toEqual([])
  })

  it('asks the sending device for the code in the layer’s words', () => {
    state.role = 'send'
    const root = dialog()

    expect(
      screen.getByTestId('sync-join-input').getAttribute('placeholder'),
    ).toMatch(PSEUDO)
    expect(plainEnglish(root)).toEqual([])
    cleanup()

    state.syncState = 'waiting'
    expect(plainEnglish(dialog())).toEqual([])
  })

  it('lists the songs, their notes, the count and the queue, and leaves only names', () => {
    state.role = 'send'
    state.syncState = 'connected'
    state.peerRoom = { freeBytes: 8 * MB, quota: 0 }
    state.groups = [{ id: 'duets', name: 'Duets' }]
    state.sessions = [
      song('fits', { groupId: 'duets' }),
      song('held', { groupId: 'duets' }),
      song('untitled', { originalFile: undefined, groupId: 'duets' }),
      song('big', { groupId: 'duets' }),
      song('naming', { fileHash: undefined, groupId: 'duets' }),
      song('gone', { fileHash: '', groupId: 'duets' }),
    ]
    state.peerSongs = new Set(['hash-held'])
    state.noAudio = new Set(['gone'])
    state.queue = ['two', 'three']
    const names = [
      PEER,
      'Duets',
      'fits.wav',
      'held.wav',
      'big.wav',
      'naming.wav',
      'gone.wav',
    ]
    const root = dialog()

    for (const box of root.querySelectorAll('input[type="checkbox"]')) {
      expect(box.getAttribute('aria-label') ?? '').toMatch(/^$|^⟦.*⟧$/su)
    }
    expect(plainEnglish(root, { names })).toEqual([])

    // One ticked, then the two that fit, too many for over there; then
    // the list shows the group alone.
    const boxes = screen
      .getAllByTestId('sync-song-row')
      .map((row) =>
        row.querySelector<HTMLInputElement>('input[type="checkbox"]'),
      )
      .filter((box) => box !== null)
    fireEvent.click(boxes[0]!)
    expect(screen.getByTestId('sync-send-picked').textContent?.trim()).toMatch(
      PSEUDO,
    )
    fireEvent.click(boxes[1]!)
    fireEvent.click(screen.getByRole('button', { name: 'Duets' }))
    expect(plainEnglish(root, { names })).toEqual([])
  })

  it('says there is nothing to send in the layer’s words', () => {
    state.role = 'send'
    state.syncState = 'connected'
    const root = dialog()
    expect(screen.getByTestId('sync-send-empty').textContent).toMatch(PSEUDO)
    expect(plainEnglish(root, { names: [PEER] })).toEqual([])
  })

  it('says where each transfer is in the layer’s words, and leaves only names and a failure', () => {
    state.role = 'send'
    state.syncState = 'connected'
    state.transfers = [
      transfer({ status: 'packing', ratio: 0.4 }),
      transfer({ status: 'preparing', direction: 'in' }),
      transfer({ status: 'transferring', ratio: 0.25 }),
      transfer({ status: 'transferring', direction: 'in', ratio: 0.666 }),
      transfer({ status: 'done', elapsedMs: 4800, mbps: 2.33 }),
      transfer({ status: 'done', direction: 'in', elapsedMs: 2000, mbps: 2.5 }),
      transfer({ status: 'already' }),
      transfer({ status: 'already', direction: 'in' }),
      transfer({ status: 'failed', message: WENT_AWAY }),
    ]
    const root = dialog()

    expect(plainEnglish(root, { names: [PEER, 'A Song', WENT_AWAY] })).toEqual(
      [],
    )
  })
})

describe('the sync chip in the pseudo-language', () => {
  it('says what a tap does in the layer’s words', () => {
    render(() => <SyncTransferChip />)

    expect(screen.getByTestId('sync-chip').getAttribute('title')).toMatch(
      PSEUDO,
    )
  })
})

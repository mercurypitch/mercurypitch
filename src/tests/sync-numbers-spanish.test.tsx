// ============================================================
// The numbers of two devices' sync in Spanish
// ============================================================
//
// A device has "12,5 MB" free there, a song went over in "4,8 s" at
// "2,3 MB/s", and one on its way is at "40 %". The pseudo-language's walks
// find a number that code writes by hand; here are the real screens in
// Spanish: the dialog on the device that receives songs and on the one that
// sends them, its list of songs sent, and the chip.
//
// They are walked once, before the tests: a language is loaded once in a file
// and is gone after its first test.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { SyncTransfer } from '@/stores/sync-store'

const MB = 1024 * 1024

const session = vi.hoisted(() => ({
  role: null as 'send' | 'receive' | null,
  transfers: [] as unknown[],
}))

// The repair reads the database: here every song has its name already.
vi.mock('@/db/services/song-identity-service', () => ({
  repairMissingSongIdentities: () => Promise.resolve(0),
  needsSongIdentity: () => false,
  songIdentityUnavailable: () => false,
}))
vi.mock('@/stores/sync-store', () => ({
  clearFinishedTransfers: vi.fn(),
  estimatePackedBytes: ({ sessionId }: { sessionId: string }): number =>
    (sessionId === 'long' ? 30.5 : 5.25) * MB,
  isLiveTransfer: ({ status }: SyncTransfer) => status === 'transferring',
  syncBusy: () => false,
  syncError: () => null,
  syncOwnRoom: () => ({ freeBytes: 12.5 * MB, quota: 16.5 * MB }),
  syncPeerLabel: () => 'Tele',
  syncPeerRoom: () => ({ freeBytes: 8.5 * MB, quota: 0 }),
  syncPeerSongs: () => null,
  syncQueue: () => [],
  syncRole: () => session.role,
  syncRoomId: () => 'ABCDEFGH',
  syncState: () => 'connected',
  syncTransfers: () => session.transfers,
  takeSyncCodeToJoin: () => null,
}))
vi.mock('@/stores/uvr-store', () => ({
  getAllUvrSessionsReactive: () =>
    ['short', 'long'].map((sessionId) => ({
      sessionId,
      status: 'completed',
      fileHash: `hash-${sessionId}`,
      originalFile: { name: `${sessionId}.wav` },
      outputs: { vocal: 'blob:v', instrumental: 'blob:i' },
      stemMeta: { vocal: { size: 10 }, instrumental: { size: 10 } },
    })),
  getGroupsReactive: () => [],
}))
vi.mock('@/lib/jam/signaling', () => ({ jamSignalingIsMocked: () => false }))
vi.mock('@/components/QrCode', () => ({ QrCode: () => null }))

import { SyncDevicesModal } from '@/components/sync/SyncDevicesModal'
import { SyncTransferChip } from '@/components/sync/SyncTransferChip'
import { loadLocale } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import { syncFailure } from '@/lib/sync/sync-words'
import { setSyncSummary } from '@/stores/sync-ui-store'
import { englishNumbersIn } from '@/tests/helpers/english-numbers'
import { saidIn } from '@/tests/helpers/said-in'

const transfer = (over: Partial<SyncTransfer>): SyncTransfer => ({
  fileHash: 'hash-1',
  title: 'Ghosts.wav',
  direction: 'out',
  status: 'transferring',
  ratio: 0.4,
  bytes: 5.25 * MB,
  ...over,
})

function dialog(
  role: 'send' | 'receive',
  transfers: SyncTransfer[] = [],
): void {
  Object.assign(session, { role, transfers })
  render(() => <SyncDevicesModal onClose={() => undefined} />)
}

/** Each screen: how it is opened, and numbers it has to say. */
const SCREENS: Record<string, { open: () => void; says: string[] }> = {
  'the device that receives songs': {
    open: () => dialog('receive'),
    says: ['12,5\u00a0MB', '16,5\u00a0MB'],
  },
  'the songs to send': {
    open: () => {
      dialog('send')
      fireEvent.click(
        screen
          .getAllByTestId('sync-song-row')[0]!
          .querySelector('input[type="checkbox"]')!,
      )
    },
    says: ['8,5\u00a0MB', 'unos 30,5\u00a0MB', '(5,3\u00a0MB)'],
  },
  'the songs that went over': {
    open: () =>
      dialog('send', [
        transfer({ status: 'packing' }),
        transfer({}),
        transfer({ status: 'done', elapsedMs: 4800, mbps: 2.33 }),
        transfer({
          status: 'failed',
          ...syncFailure({
            code: 'noRoomThere',
            free: 1.5 * MB,
            needs: 9.2 * MB,
          }),
        }),
      ]),
    says: [
      '40\u00a0%',
      '5,3\u00a0MB en 4,8\u00a0s (2,3\u00a0MB/s)',
      '1,5\u00a0MB',
      '9,2\u00a0MB',
    ],
  },
  'the chip': {
    open: () => {
      setSyncSummary({
        connected: true,
        peerLabel: 'Tele',
        transfer: { title: 'Ghosts.wav', activity: 'sending', pct: 40 },
        queued: 2,
      })
      render(() => <SyncTransferChip />)
    },
    says: ['40\u00a0%'],
  },
}

/** What each screen says, a line each, and the lines with English marks. */
const walked = new Map<string, { said: string; english: string[] }>()

beforeAll(async () => {
  await loadLocale('es')
  setAppLocale('es')
  for (const [name, { open }] of Object.entries(SCREENS)) {
    open()
    walked.set(name, {
      said: saidIn(document.body).join('\n'),
      english: englishNumbersIn(document.body),
    })
    cleanup()
  }
})

afterAll(() => {
  setAppLocale('en')
  setSyncSummary(null)
})

describe("the sync's numbers in Spanish", () => {
  it.each(Object.entries(SCREENS))('are Spanish on %s', (name, { says }) => {
    const { said, english } = walked.get(name) ?? { said: '', english: [name] }
    expect(english).toEqual([])
    for (const number of says) expect(said).toContain(number)
  })
})

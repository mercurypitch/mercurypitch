// ============================================================
// What a sync session says, in the pseudo-language
// ============================================================
//
// The sync dialog and its chip over the real session, with the other device
// played by the frames it sends. Each screen is opened in English and turned
// to the pseudo-language as it stands, so a line that the session kept as it
// was first written shows: why each song failed, for every reason there is,
// the line over the dialog's buttons, the other device's name, and what the
// chip says. A notice is drawn once, so the notices are read as they come.
// What stays is named where it is asserted: a song's title, the room's code
// and what the browser itself said.
// The dialog's own words are sync-devices-pseudo.test.tsx's.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { SyncPeerCallbacks } from '@/lib/sync/sync-peer'

vi.mock('@/lib/sync/sync-reason.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const module = await importOriginal<{ SYNC_REASON: object }>()
  const SYNC_REASON = noteAsked('i18n:sync-reason', module.SYNC_REASON)
  return { ...module, SYNC_REASON }
})
vi.mock('@/lib/sync/device-label.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const module = await importOriginal<{ SYNC_DEVICE: object }>()
  const SYNC_DEVICE = noteAsked('i18n:sync-device', module.SYNC_DEVICE)
  return { ...module, SYNC_DEVICE }
})
vi.mock('@/lib/sync/sync-session.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const module = await importOriginal<{ SYNC_SESSION: object }>()
  const SYNC_SESSION = noteAsked('i18n:sync-session', module.SYNC_SESSION)
  return { ...module, SYNC_SESSION }
})
vi.mock('@/stores/sync-summary.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const module = await importOriginal<{ SYNC_SUMMARY: object }>()
  return { SYNC_SUMMARY: noteAsked('i18n:sync-summary', module.SYNC_SUMMARY) }
})

const far = vi.hoisted(() => ({ handlers: null as SyncPeerCallbacks | null }))
vi.mock('@/lib/sync/sync-peer', () => ({
  createSyncPeer: (handlers: SyncPeerCallbacks) => {
    far.handlers = handlers
    return {
      createRoom: () => Promise.resolve(),
      joinRoom: () => Promise.resolve(),
      leaveRoom: () => Promise.resolve(),
      dispose: () => undefined,
      sendControl: () => true,
      channelTo: () => ({ readyState: 'open' }),
      connectionTo: () => ({}),
      getRoomId: () => 'ABCD2345',
      getPeerId: () => 'peer-1',
    }
  },
}))
vi.mock('@/lib/jam/jam-song-transfer', () => ({
  awaitDirectRoute: () => Promise.resolve('direct'),
}))

const bundle = vi.hoisted(() => ({
  buildPortableBundle: vi.fn(),
  importPortableBundle: vi.fn(),
}))
vi.mock('@/db/services/portable-bundle-service', () => bundle)

const library = vi.hoisted(() => ({
  song: { fileHash: 'hash-1' } as Record<string, unknown>,
}))
vi.mock('@/stores/uvr-store', () => ({
  getUvrSession: () => library.song,
  getAllUvrSessions: () => [],
  getAllUvrSessionsReactive: () => [],
  getGroupsReactive: () => [],
  initSessionStore: () => Promise.resolve(),
}))
vi.mock('@/db/durable-write', () => ({
  storageEstimate: () => Promise.resolve(null),
}))
vi.mock('@/db/persistent-storage', () => ({
  requestPersistentStorage: () => Promise.resolve(true),
}))

vi.mock('@/components/QrCode', () => ({
  QrCode: (props: { label: string }) => (
    <span role="img" aria-label={props.label} />
  ),
}))

import { setAppLocale } from '@/lib/i18n/locale'
import { SYNC_DEVICE_ENGLISH } from '@/lib/sync/device-label.messages'
import { SYNC_REASONS } from '@/lib/sync/sync-reasons.fixture'
import { failureOnWire, syncFailure } from '@/lib/sync/sync-words'
import { notifications, setNotifications } from '@/stores/notifications-store'
import { enqueueSongs, sendSongToPeer, startSyncReceive, startSyncSend, stopSync, } from '@/stores/sync-store'
import { turned } from '@/tests/helpers/language-turned'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import { SyncDevicesModal } from '../sync/SyncDevicesModal'
import { SyncTransferChip } from '../sync/SyncTransferChip'

const TITLE = 'A Song.wav'
/** What a device calls a song without a name, which every one can read. */
const UNTITLED = 'Untitled song'
/** What the languages share: a title, the code, a unit, and a browser's words. */
const NAMES = [TITLE, 'ABCD2345', 'Disk error', 'MB', 'B']

const hear = (frame: Record<string, unknown>): void =>
  far.handlers?.onControl('peer-1', frame)

/** A room open, and another device in it. */
async function connect(name = 'TV'): Promise<void> {
  await startSyncReceive()
  far.handlers?.onChannelReady('peer-1', name)
}

const OFFER = {
  type: 'sync-offer',
  manifest: {
    format: 'mercurypitch-song',
    version: 1,
    song: { fileHash: 'hash-2', title: TITLE, quality: 'portable-192' },
    parts: [{ id: 'stem:vocal', bytes: 100, sha256: 'x', mime: 'audio/mp4' }],
  },
}

function dialog(): HTMLElement {
  render(() => <SyncDevicesModal onClose={() => undefined} />)
  return screen.getByTestId('sync-modal')
}

beforeEach(() => {
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  stopSync()
  setNotifications([])
  library.song = { fileHash: 'hash-1', originalFile: { name: TITLE } }
  bundle.buildPortableBundle.mockReset().mockResolvedValue({
    manifest: OFFER.manifest,
    parts: new Map(),
  })
  bundle.importPortableBundle
    .mockReset()
    .mockResolvedValue({ outcome: 'imported', sessionId: 'new' })
  // Nothing of the set-up's own reading counts.
  forgetAsked()
})

describe('the sync dialog over a real session', () => {
  it('says why each song failed, for every reason there is', async () => {
    await connect()
    for (const [at, reason] of SYNC_REASONS.entries()) {
      const fileHash = `hash-${at}`
      const title = at === 0 ? UNTITLED : TITLE
      hear({ type: 'sync-preparing', fileHash, title })
      const told = failureOnWire(syncFailure(reason))
      hear({ type: 'sync-cancelled', fileHash, ...told })
    }
    const root = dialog()
    const reasons = (): (string | undefined)[] =>
      screen
        .getAllByTestId('sync-transfer')
        .map((row) => row.querySelector('p')?.textContent)

    expect(reasons().sort()).toEqual(
      SYNC_REASONS.map((reason) => syncFailure(reason).message).sort(),
    )
    expect(root.textContent).toContain(UNTITLED)
    const [before, after, plain] = turned(root, NAMES)
    expect([after, plain]).toEqual([before, []])
    expect(neverAsked('i18n:sync-reason')).toEqual([])
  })

  it.each([
    [
      'a reason of its own',
      () => startSyncSend(' - '),
      'That does not look like a sync code.',
    ],
    [
      'what signaling said, which has no code',
      async () => {
        await connect()
        far.handlers?.onError('Lost the room. Rejoin to try again.')
      },
      'Lost the room. Rejoin to try again.',
    ],
  ])('says over its buttons %s', async (_name, arrange, line) => {
    await arrange()
    const root = dialog()

    expect(root.textContent).toContain(line)
    const [before, after, plain] = turned(root, NAMES)
    expect([after, plain]).toEqual([before, []])
  })

  it('names the other device, whatever it is', async () => {
    await connect()
    const root = dialog()
    const cases = Object.entries(SYNC_DEVICE_ENGLISH.device.cases)
    for (const [kind, label] of cases) {
      setAppLocale('en')
      hear({ type: 'sync-hello', label, kind })

      expect(root.textContent).toContain(`Connected: ${label}`)
      const [before, after, plain] = turned(root, NAMES)
      expect([kind, after, plain]).toEqual([kind, before, []])
    }
    expect(neverAsked('i18n:sync-device')).toEqual([])
  })
})

describe('the sync chip over a real session', () => {
  it('says what the session is doing, from the first wait to the last song', async () => {
    render(() => <SyncTransferChip />)
    const says = async (line: string): Promise<void> => {
      setAppLocale('en')
      await vi.waitFor(() =>
        expect(screen.getByTestId('sync-chip').textContent).toBe(line),
      )
      const [before, after, plain] = turned(
        screen.getByTestId('sync-chip'),
        NAMES,
      )
      expect([line, after, plain]).toEqual([line, before, []])
    }

    await startSyncReceive()
    await says('Sync open, waiting for the other device')
    far.handlers?.onChannelReady('peer-1', 'TV')
    await says('Sync ready: TV')
    hear({ type: 'sync-hello' })
    await says('Sync ready: another device')
    hear({ type: 'sync-preparing', fileHash: 'hash-3', title: UNTITLED })
    await says(`Preparing “${UNTITLED}”`)
    hear({ type: 'sync-cancelled', fileHash: 'hash-3' })
    hear({ type: 'sync-preparing', fileHash: 'hash-2', title: TITLE })
    await says(`Preparing “${TITLE}”`)
    bundle.importPortableBundle.mockReturnValue(new Promise(() => undefined))
    hear(OFFER)
    await says(`Receiving “${TITLE}”: 0%`)

    stopSync()
    await connect()
    let packed = (_song: unknown): void => undefined
    bundle.buildPortableBundle.mockReturnValue(
      new Promise((resolve) => {
        packed = resolve
      }),
    )
    enqueueSongs(['one', 'two', 'three'])
    await says(`Packing “${TITLE}”: 0% · 2 more queued`)
    packed({ manifest: OFFER.manifest, parts: new Map() })
    await says(`Sending “${TITLE}”: 0% · 2 more queued`)
    expect(neverAsked('i18n:sync-summary')).toEqual([])
  })
})

describe('the notices of a sync session', () => {
  it('come through the layer, one for each thing that happens', async () => {
    setAppLocale('en-XA')
    await connect()
    far.handlers?.onPeerLeft('peer-1')
    far.handlers?.onChannelReady('peer-1', 'TV')

    // A song that comes and one that does not, then the same for one that
    // goes, which has no file to be named by.
    hear(OFFER)
    await vi.waitFor(() => expect(notifications()).toHaveLength(3))
    bundle.importPortableBundle.mockRejectedValue(new Error('Disk error'))
    hear(OFFER)
    await vi.waitFor(() => expect(notifications()).toHaveLength(4))
    library.song = { fileHash: 'hash-1' }
    for (const answer of ['sync-kept', 'sync-failed']) {
      const sending = sendSongToPeer('one')
      await vi.waitFor(() =>
        expect(bundle.buildPortableBundle).toHaveBeenCalled(),
      )
      await new Promise((resolve) => setTimeout(resolve))
      hear({ type: answer, fileHash: 'hash-2', message: 'Disk error' })
      await sending
    }

    expect(notifications()).toHaveLength(6)
    expect(
      notifications().filter(({ message }) => holdsPlain(message, NAMES)),
    ).toEqual([])
    expect(neverAsked('i18n:sync-session')).toEqual([])
    cleanup()
  })
})

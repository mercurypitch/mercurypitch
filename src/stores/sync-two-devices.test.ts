// ============================================================
// Two linked devices, each in its own language
// ============================================================
//
// Two copies of the sync session, each with an app language of its own, and
// a wire between them that carries every frame as text. The session and the
// protocol are the real ones; the packing, the library and the storage are
// not. A song fails in each way that one device tells the other of, and
// both have to say why in their own language: the one that found out, and
// the one that was told.
//
// An app from before the codes knows neither a reason's code nor a device's
// kind. It is played here by today's app in English on a wire that loses
// the two, for it sends neither and reads neither; what it draws is held by
// sync-store-english.test.ts, which passed on the older code. So the pairs
// are two new apps, and a new one with an older one, either way round. Two
// older ones are that test's.

import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Locale } from '@/lib/i18n/locale'
import { pseudoLocalize } from '@/lib/i18n/pseudo'
import type { PortableBundleManifest, PortablePartInfo, } from '@/lib/portable/portable-bundle'
import type { SyncPeerCallbacks } from '@/lib/sync/sync-peer'

const MB = 1024 * 1024

interface Frame {
  type: string
  message?: string
  label?: string
  why?: unknown
  kind?: unknown
}

const wire = vi.hoisted(() => ({
  ends: [] as { handlers: SyncPeerCallbacks; name: string }[],
  /** Whether one of the two apps is older than the codes. */
  older: false,
  /** Whether a song's bytes stay on their way. */
  slow: false,
  /** Every frame, as it arrived. */
  crossed: [] as Frame[],
}))

vi.mock('@/lib/sync/sync-peer', () => ({
  createSyncPeer: (handlers: SyncPeerCallbacks) => {
    const me = { handlers, name: '' }
    wire.ends.push(me)
    /** Do it to the other device, a moment later, as a wire does. */
    const there = (run: (far: SyncPeerCallbacks) => void): void => {
      const far = wire.ends.find((end) => end !== me)
      if (far !== undefined) queueMicrotask(() => run(far.handlers))
    }
    const enter = async (name: string): Promise<void> => {
      me.name = name
    }
    return {
      createRoom: enter,
      joinRoom: async (_code: string, name: string) => {
        await enter(name)
        const host = wire.ends.find((end) => end !== me)
        there((far) => far.onChannelReady('peer', name))
        queueMicrotask(() => handlers.onChannelReady('peer', host?.name ?? ''))
      },
      leaveRoom: async () => undefined,
      dispose: () => undefined,
      sendControl: (_to: string, sent: object) => {
        const frame = JSON.parse(JSON.stringify(sent)) as Frame
        if (wire.older) {
          delete frame.why
          delete frame.kind
        }
        wire.crossed.push(frame)
        there((far) => far.onControl('peer', { ...frame }))
        return true
      },
      channelTo: () => ({
        bufferedAmount: 0,
        bufferedAmountLowThreshold: 0,
        readyState: 'open',
        send: (bytes: ArrayBuffer) => {
          if (!wire.slow) there((far) => far.onChunk('peer', bytes))
        },
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }),
      connectionTo: () => ({}),
      getRoomId: () => 'ABCD2345',
      getPeerId: () => 'peer',
    }
  },
}))

vi.mock('@/lib/jam/jam-song-transfer', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  awaitDirectRoute: () => Promise.resolve('direct'),
}))

type Pull = (info: PortablePartInfo) => Promise<Uint8Array>

const song = vi.hoisted(() => ({
  pack: vi.fn((): Promise<unknown> => Promise.resolve(null)),
  keep: vi.fn(
    (_manifest: PortableBundleManifest, _pull: Pull): Promise<unknown> =>
      Promise.resolve(null),
  ),
  file: undefined as { name: string } | undefined,
}))
vi.mock('@/db/services/portable-bundle-service', () => ({
  buildPortableBundle: song.pack,
  importPortableBundle: song.keep,
}))
vi.mock('@/stores/uvr-store', () => ({
  getUvrSession: () => ({ fileHash: 'hash-1', originalFile: song.file }),
  getAllUvrSessions: () => [],
  initSessionStore: () => Promise.resolve(),
}))

const storage = vi.hoisted(() => ({ estimate: { quota: 0, usage: 0 } }))
vi.mock('@/db/durable-write', () => ({
  storageEstimate: () => Promise.resolve(storage.estimate),
}))
vi.mock('@/db/persistent-storage', () => ({
  requestPersistentStorage: () => Promise.resolve(true),
}))

/** One of the two: a copy of the app, and what it draws. */
async function device(locale: Locale, tv = false) {
  vi.resetModules()
  vi.doMock('@/lib/device-tier', async (importOriginal) => ({
    ...(await importOriginal<object>()),
    isTvDevice: () => tv,
  }))
  const { setAppLocale } = await import('@/lib/i18n/locale')
  const session = await import('@/stores/sync-store')
  const { syncSummary, syncSummaryLabel } =
    await import('@/stores/sync-ui-store')
  const { syncFailureLine, syncTitle } = await import('@/lib/sync/sync-words')
  const { notifications } = await import('@/stores/notifications-store')
  setAppLocale(locale)
  return {
    session,
    speak: setAppLocale,
    /** Its one song, and why it failed. */
    row: () => {
      const [only] = session.syncTransfers()
      return only === undefined
        ? null
        : [syncTitle(only), only.status, syncFailureLine(only)]
    },
    summary: () => {
      const now = syncSummary()
      return now === null ? null : syncSummaryLabel(now)
    },
    notices: () => notifications().map((notice) => notice.message),
  }
}

type Device = Awaited<ReturnType<typeof device>>

/** Two devices in a room: the one that sends a song, and the one it is for. */
async function link(
  [from, to]: readonly [Locale, Locale],
  tv = false,
): Promise<{ from: Device; to: Device }> {
  const receiver = await device(to, tv)
  const sender = await device(from)
  await receiver.session.startSyncReceive()
  await sender.session.startSyncSend('ABCD2345')
  await vi.waitFor(() =>
    expect(wire.crossed.filter(({ type }) => type === 'sync-hello').length)
      // Each says it twice, the second time with its songs.
      .toBe(4),
  )
  return { from: sender, to: receiver }
}

/** A line as English draws it, and as the pseudo-language does. */
type Line = Record<'en' | 'en-XA', string>

function line(
  english: string,
  values: Readonly<Record<string, string | Line>> = {},
): Line {
  const filled = (text: string, locale: keyof Line): string =>
    Object.entries(values).reduce(
      (rest, [name, value]) =>
        rest.replace(
          `{${name}}`,
          typeof value === 'string' ? value : value[locale],
        ),
      text,
    )
  return {
    en: filled(english, 'en'),
    'en-XA': filled(pseudoLocalize(english), 'en-XA'),
  }
}

/** A size as each of the two writes it: English as it goes over the wire, any
 *  other language with its own mark, the unit held beside the number. */
const size = (english: string): Line => ({
  en: english,
  'en-XA': english.replace('.', '٫').replace(' ', '\u00a0'),
})

const VOCAL = new Uint8Array(100)

/** A packed song of one part. */
const packed = (over: Partial<PortablePartInfo> = {}) => ({
  manifest: {
    format: 'mercurypitch-song',
    version: 1,
    song: {
      fileHash: 'hash-1',
      title: song.file?.name ?? 'Untitled song',
      quality: 'portable-192',
    },
    parts: [
      {
        id: 'stem:vocal',
        bytes: VOCAL.length,
        // The hash of a hundred zeros.
        sha256:
          'cd00e292c5970d3c5e2f0ffa5171e555bc46bfc4faddfb4a418b6840b86e79a3',
        mime: 'audio/mp4',
        ...over,
      },
    ],
  },
  parts: new Map([['stem:vocal', VOCAL]]),
})

beforeEach(() => {
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  Object.assign(wire, { ends: [], older: false, slow: false, crossed: [] })
  storage.estimate = { quota: 1e9, usage: 0 }
  song.file = { name: 'Ghosts.mp3' }
  song.pack.mockReset().mockImplementation(async () => packed())
  song.keep.mockReset().mockImplementation(async (manifest, pull) => {
    for (const info of manifest.parts) await pull(info)
    return { outcome: 'imported', sessionId: 'new' }
  })
})

interface Flow {
  /** What goes wrong, before the song is sent or once it is on its way. */
  readonly arrange?: () => void
  readonly meanwhile?: (devices: { from: Device; to: Device }) => void
  /** The frame that one device tells the other with. */
  readonly told: Frame & { readonly reason?: string }
  /**
   * What each says of it: the sender, then the receiver. None says "this
   * device" of the other.
   */
  readonly says: readonly [Line | null, Line | null]
  /** The device that found out: 0 is the sender, 1 the receiver. */
  readonly found: 0 | 1
  /** What the other one says in another language when it gets no code. */
  readonly general: Line
}

const NO_ROOM = line(
  'This device has about {free} free for the app (out of {quota}), and the song needs {needs}.',
  { free: size('50 B'), quota: size('20.0 MB'), needs: size('100 B') },
)
/** The same, as the sending device says it: of the other one. */
const NO_ROOM_THERE = line(
  '{device} has about {free} free and this song needs {needs}.',
  { device: line('Computer'), free: size('50 B'), needs: size('100 B') },
)
const RAN_OUT = line(
  'There is no room on this device for the vocal part. This device allows {quota} for the app and {used} is already used. Free some space, or remove a song you no longer need, and try again.',
  { quota: size('20.0 MB'), used: size('19.0 MB') },
)
const RAN_OUT_THERE = line(
  'The other device ran out of room for this song. Free some space over there and try again.',
)
const TOO_BIG = line(
  '{device} has about {free} free and this song needs {needs}.',
  {
    device: line('Computer'),
    free: size('10.0 MB'),
    needs: size('12.5 MB'),
  },
)
const NO_STEMS = line('That song has no stored stems to send.')
const NO_AUDIO = line('The bundle carried no audio this device could keep.')
const NOT_SAVED_THERE = line(
  'The other device could not save this song. Its own screen says why.',
)
const BROKEN = line('The stem:vocal part did not arrive intact.')
const CLOSED = line('The sync session was closed.')
const UNREADABLE = line(
  'The receiving device could not read the song. It may need an app update.',
)
const STOPPED_PREPARING = line('The other device stopped preparing that song.')
const TRANSFER_UNFINISHED = line('The transfer did not finish.')
const IMPORT_UNFINISHED = line('The import did not finish.')

const because = (message: string, why: object): Error =>
  Object.assign(new Error(message), { why })

const FLOWS: readonly (readonly [string, Flow])[] = [
  [
    'a song the receiving device has no room for',
    {
      arrange: () =>
        song.pack.mockImplementation(async () => {
          storage.estimate = { quota: 20 * MB, usage: 18 * MB - 50 }
          return packed()
        }),
      told: {
        type: 'sync-declined',
        reason: 'no-room',
        message: NO_ROOM.en,
        why: { code: 'noRoomHere', free: 50, quota: 20 * MB, needs: 100 },
      },
      says: [NO_ROOM_THERE, NO_ROOM],
      found: 1,
      general: line('The other device would not accept the song.'),
    },
  ],
  [
    'a song that is too big once it is packed',
    {
      arrange: () => {
        storage.estimate = { quota: 20 * MB, usage: 8 * MB }
        song.pack.mockImplementation(async () => packed({ bytes: 12.5 * MB }))
      },
      told: {
        type: 'sync-cancelled',
        message: TOO_BIG.en,
        why: {
          code: 'noRoomThere',
          device: { label: 'Computer', kind: 'computer' },
          free: 10 * MB,
          needs: 12.5 * MB,
        },
      },
      says: [TOO_BIG, TOO_BIG],
      found: 0,
      general: STOPPED_PREPARING,
    },
  ],
  [
    'a song that cannot be packed',
    {
      arrange: () =>
        song.pack.mockRejectedValue(because(NO_STEMS.en, { code: 'noStems' })),
      told: {
        type: 'sync-cancelled',
        message: NO_STEMS.en,
        why: { code: 'noStems' },
      },
      says: [NO_STEMS, NO_STEMS],
      found: 0,
      general: STOPPED_PREPARING,
    },
  ],
  [
    'a song that cannot be kept',
    {
      arrange: () =>
        song.keep.mockRejectedValue(because(NO_AUDIO.en, { code: 'noAudio' })),
      told: {
        type: 'sync-failed',
        message: NO_AUDIO.en,
        why: { code: 'noAudio' },
      },
      says: [NOT_SAVED_THERE, NO_AUDIO],
      found: 1,
      general: IMPORT_UNFINISHED,
    },
  ],
  [
    'a device that fills up while the song arrives',
    {
      arrange: () =>
        song.keep.mockRejectedValue(
          because(RAN_OUT.en, {
            code: 'noRoomForPart',
            part: 'stem:vocal',
            quota: 20 * MB,
            used: 19 * MB,
          }),
        ),
      told: {
        type: 'sync-failed',
        message: RAN_OUT.en,
        why: {
          code: 'noRoomForPart',
          part: 'stem:vocal',
          quota: 20 * MB,
          used: 19 * MB,
        },
      },
      says: [RAN_OUT_THERE, RAN_OUT],
      found: 1,
      general: IMPORT_UNFINISHED,
    },
  ],
  [
    'a part that arrives broken three times',
    {
      arrange: () =>
        song.pack.mockImplementation(async () => packed({ sha256: 'other' })),
      told: {
        type: 'sync-failed',
        message: BROKEN.en,
        why: { code: 'partNotIntact', part: 'stem:vocal' },
      },
      says: [BROKEN, BROKEN],
      found: 1,
      general: IMPORT_UNFINISHED,
    },
  ],
  [
    'a part the sending device does not have',
    {
      arrange: () =>
        song.pack.mockImplementation(async () => ({
          ...packed(),
          parts: new Map(),
        })),
      told: {
        type: 'sync-abort',
        message: 'That part is not in this bundle.',
        why: { code: 'partNotHere' },
      },
      says: [
        line('The receiver asked for a part this bundle does not have.'),
        line('That part is not in this bundle.'),
      ],
      found: 0,
      general: TRANSFER_UNFINISHED,
    },
  ],
  [
    'a manifest the receiving device cannot read',
    {
      arrange: () =>
        song.pack.mockImplementation(async () => ({
          ...packed(),
          manifest: { ...packed().manifest, version: 99 },
        })),
      told: {
        type: 'sync-failed',
        message: UNREADABLE.en,
        why: { code: 'unreadable' },
      },
      says: [UNREADABLE, UNREADABLE],
      found: 1,
      general: IMPORT_UNFINISHED,
    },
  ],
  [
    'a session closed on the sending device',
    {
      arrange: () => {
        wire.slow = true
      },
      meanwhile: ({ from }) => from.session.stopSync(),
      told: {
        type: 'sync-abort',
        message: CLOSED.en,
        why: { code: 'sessionClosed' },
      },
      says: [null, CLOSED],
      found: 0,
      general: TRANSFER_UNFINISHED,
    },
  ],
  [
    'a session closed on the receiving device',
    {
      arrange: () => {
        wire.slow = true
      },
      meanwhile: ({ to }) => to.session.stopSync(),
      told: {
        type: 'sync-failed',
        message: CLOSED.en,
        why: { code: 'sessionClosed' },
      },
      says: [CLOSED, null],
      found: 1,
      general: IMPORT_UNFINISHED,
    },
  ],
]

/** Send the song into what the flow does to it, until one tells the other. */
async function run(
  flow: Flow,
  languages: readonly [Locale, Locale],
): Promise<[Device, Device]> {
  flow.arrange?.()
  const devices = await link(languages)
  const sending = devices.from.session.sendSongToPeer('s1')
  if (flow.meanwhile !== undefined) {
    await vi.waitFor(() =>
      expect(wire.crossed.map(({ type }) => type)).toContain('part-request'),
    )
    flow.meanwhile(devices)
  }
  await sending
  await vi.waitFor(() =>
    expect(wire.crossed.map(({ type }) => type)).toContain(flow.told.type),
  )
  // The last frame, and what comes of it.
  await new Promise((resolve) => setTimeout(resolve))
  return [devices.from, devices.to]
}

/** The row of a device that has one to show. */
const failed = (said: Line, locale: keyof Line): string[] => [
  'Ghosts.mp3',
  'failed',
  said[locale],
]

describe.each(FLOWS)('%s', (_name, flow) => {
  it.each([
    ['the other language on the sending one', ['en-XA', 'en']],
    ['the other language on the receiving one', ['en', 'en-XA']],
  ] as const)('is said by both devices, %s', async (_pair, languages) => {
    const devices = await run(flow, languages)

    // The sentence as it always was, and beside it the code.
    expect(wire.crossed.filter(({ type }) => type === flow.told.type)).toEqual([
      { fileHash: 'hash-1', ...flow.told },
    ])
    for (const at of [0, 1] as const) {
      const said = flow.says[at]
      if (said === null) continue
      expect(devices[at].row()).toEqual(failed(said, languages[at]))
      // What stands on the screen follows the language.
      devices[at].speak(languages[1 - at])
      expect(devices[at].row()).toEqual(failed(said, languages[1 - at]))
    }
  })

  it.each([
    ['receives', 'en-XA', 0],
    ['sends', 'en-XA', 1],
  ] as const)(
    'is said beside an older app that %s',
    async (_does, locale, mine) => {
      wire.older = true
      const devices = await run(
        flow,
        mine === 0 ? [locale, 'en'] : ['en', locale],
      )

      // The older one draws the sentence, in English as it came, or as it
      // wrote it where it found the reason itself.
      const theirs = flow.says[1 - mine]
      if (theirs !== null) {
        expect(devices[1 - mine].row()).toEqual([
          'Ghosts.mp3',
          'failed',
          flow.found === mine ? flow.told.message : theirs.en,
        ])
      }
      // The new one says what it found out itself, and of what it was told
      // only what is true of it all.
      const ours = flow.says[mine]
      if (ours !== null) {
        expect(devices[mine].row()).toEqual(
          failed(flow.found === mine ? ours : flow.general, locale),
        )
      }
    },
  )
})

describe('what the browser itself said', () => {
  it('crosses in English, and is a general line in any other language', async () => {
    song.keep.mockRejectedValue(new Error('The disk said no.'))
    const { from, to } = await link(['en', 'en-XA'])
    await from.session.sendSongToPeer('s1')

    expect(wire.crossed.at(-1)).toEqual({
      type: 'sync-failed',
      fileHash: 'hash-1',
      message: 'The disk said no.',
    })
    expect(from.row()).toEqual(['Ghosts.mp3', 'failed', 'The disk said no.'])
    expect(to.row()).toEqual(failed(IMPORT_UNFINISHED, 'en-XA'))
  })
})

describe('the two devices themselves', () => {
  const TV = line('TV')
  const COMPUTER = line('Computer')

  it.each([
    ['two new apps', false],
    ['an older one, which gives a name and no kind', true],
  ])('name each other in their own language: %s', async (_pair, older) => {
    wire.older = older
    const { from, to } = await link(['en-XA', 'en'], true)

    expect([from.session.syncPeerLabel(), to.session.syncPeerLabel()]).toEqual([
      TV['en-XA'],
      COMPUTER.en,
    ])
    expect(from.summary()).toBe(
      pseudoLocalize('Sync ready: {device}').replace('{device}', TV['en-XA']),
    )
    from.speak('en')
    to.speak('en-XA')
    expect([from.session.syncPeerLabel(), to.session.syncPeerLabel()]).toEqual([
      TV.en,
      COMPUTER['en-XA'],
    ])
    expect(from.summary()).toBe('Sync ready: TV')
    // What each said of itself, first alone and then with its songs.
    const hello = (label: string, kind: string) => ({
      type: 'sync-hello',
      label,
      ...(older ? {} : { kind }),
      // All but the 50 MB a device keeps to itself.
      freeBytes: 1e9 - 50 * MB,
      quota: 1e9,
    })
    const hellos = [hello('TV', 'tv'), hello('Computer', 'computer')]
    expect(wire.crossed).toEqual(
      expect.arrayContaining([
        ...hellos,
        ...hellos.map((frame) => ({ ...frame, songHashes: [] })),
      ]),
    )
  })

  it('call a song without a name so in their own language', async () => {
    song.file = undefined
    const { from, to } = await link(['en', 'en-XA'])
    await from.session.sendSongToPeer('s1')
    await vi.waitFor(() => expect(to.row()?.[1]).toBe('done'))

    const untitled = line('Untitled song')
    expect([from.row()?.[0], to.row()?.[0]]).toEqual([
      untitled.en,
      untitled['en-XA'],
    ])
    expect(from.notices()).toEqual([
      '“Untitled song” is now on the other device.',
    ])
    expect(to.notices()).toEqual([
      pseudoLocalize('“{title}” arrived. It is in your library.').replace(
        '{title}',
        untitled['en-XA'],
      ),
    ])
  })

  it('put the reason in a notice, each in its own language', async () => {
    song.keep.mockRejectedValue(because(NO_AUDIO.en, { code: 'noAudio' }))
    const { from, to } = await link(['en-XA', 'en'])
    await from.session.sendSongToPeer('s1')
    await vi.waitFor(() => expect(to.notices()).toHaveLength(1))

    expect(from.notices()).toEqual([
      pseudoLocalize('“{title}” did not make it across: {why}')
        .replace('{title}', 'Ghosts.mp3')
        .replace('{why}', NOT_SAVED_THERE['en-XA']),
    ])
    expect(to.notices()).toEqual([
      `“Ghosts.mp3” did not arrive intact: ${NO_AUDIO.en}`,
    ])
  })
})

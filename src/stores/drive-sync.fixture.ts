// ============================================================
// A device, an account and its Google Drive, for the sync's tests
// ============================================================
//
// What stands around the Drive store: the songs on this device, what our own
// server says of the connection, and the packing of a song. Google is
// src/tests/helpers/google-drive.ts, with the real client in front of it. A
// test file puts these in place of the modules they are named after:
//
//   vi.mock('@/stores/uvr-store', async () =>
//     (await import('./drive-sync.fixture')).uvrStore)
//
// Then each way a check, a backup and a restore can fail, by what went wrong.
// A way is set up before the work starts; the store's sentence for it is the
// test's to say.

import type { DriveAccessToken, DriveStatus, } from '@/db/services/drive-connect-service'
import { StemEncodeUnsupportedError } from '@/lib/portable/portable-audio'
import type { PortableBundleManifest, PortablePartId, PortablePartInfo, } from '@/lib/portable/portable-bundle'
import { PortablePartCorruptError } from '@/lib/portable/portable-bundle'
import { SyncReasonError } from '@/lib/sync/sync-words'
import { drive, manifestOf, openDrive, readFrom, refusedWith, songBytes, songFile, unplugged, } from '@/tests/helpers/google-drive'

interface Packed {
  manifest: PortableBundleManifest
  parts: Map<PortablePartId, Uint8Array>
}
type GetPart = (info: PortablePartInfo) => Promise<Uint8Array>

const KEY: DriveAccessToken = { ok: true, accessToken: 'key', expiresIn: 3600 }

const packed = (hash: string): Packed => ({
  manifest: manifestOf(hash),
  parts: new Map([['stem:vocal', new Uint8Array(4)]]),
})

/** What a test can change of the device and of our own server. */
export const world = {
  account: 'singer',
  songs: [] as object[],
  key: (): Promise<DriveAccessToken> => Promise.resolve(KEY),
  status: (): Promise<DriveStatus> =>
    Promise.resolve({ known: true, connected: true }),
  connect: (): Promise<{ ok: boolean; error?: string }> =>
    Promise.resolve({ ok: true }),
  disconnect: (): Promise<boolean> => Promise.resolve(true),
  pack: (sessionId: string): Promise<Packed> =>
    Promise.resolve(packed(sessionId.replace('session-', ''))),
  keep: async (
    manifest: PortableBundleManifest,
    getPart: GetPart,
  ): Promise<void> => {
    for (const part of manifest.parts) await getPart(part)
  },
}

const AT_FIRST = { ...world }
let singers = 0

/** Before each test: nothing on the device, a Drive that works, and somebody
 *  new, for the store forgets all it knew when the account changes. */
export function startAgain(): void {
  singers += 1
  Object.assign(world, AT_FIRST, { account: `singer-${singers}`, songs: [] })
  openDrive()
}

/** A song that this device holds, by its content and its file's name. */
export const songHere = (hash: string, name = `${hash}.mp3`): object => ({
  sessionId: `session-${hash}`,
  status: 'completed',
  progress: 100,
  fileHash: hash,
  originalFile: { name, size: 1, mimeType: 'audio/mpeg' },
  createdAt: 1,
})

// ------------------------------------------------------------
// In place of the modules
// ------------------------------------------------------------

export const authService = {
  currentAccountId: (): string => world.account,
  hasValidToken: (): boolean => true,
}

export const connectService = {
  fetchDriveAccessToken: () => world.key(),
  fetchDriveStatus: () => world.status(),
  startDriveConnect: () => world.connect(),
  disconnectDrive: () => world.disconnect(),
}

export const uvrStore = {
  getAllUvrSessions: () => world.songs,
  getUvrSession: () => undefined,
  getUvrSessionByHash: () => undefined,
  whenSessionStoreReady: () => Promise.resolve(),
}

export const uvrService = {
  sessionStemPresence: () => Promise.resolve('present'),
}

export const packing = {
  buildPortableBundle: (sessionId: string) => world.pack(sessionId),
  importPortableBundle: (
    manifest: PortableBundleManifest,
    getPart: GetPart,
  ): Promise<void> => world.keep(manifest, getPart),
}

// ------------------------------------------------------------
// The ways it fails
// ------------------------------------------------------------

type Ways = Readonly<Record<string, () => void | Promise<void>>>

/** Google's own page for a refusal, longer than what is shown of it. */
export const GOOGLE_SAYS = `{"error":{"code":403,"message":"${'Rate Limit Exceeded. '.repeat(20)}"}}`

/** Our server found no grant, or could not get a key this time. */
const noKey =
  (reason: 'disconnected' | 'failed') => (): Promise<DriveAccessToken> =>
    Promise.resolve({ ok: false, reason })

/** A check of what Drive holds. */
export const FAILED_CHECKS = {
  'Google says no': () => {
    drive.answers.set('findFolder', refusedWith(503))
  },
  'Google says no, and why': () => {
    drive.answers.set('songs', refusedWith(403, 'Rate Limit Exceeded'))
  },
  'Google says no, at length': () => {
    drive.answers.set('songs', refusedWith(403, GOOGLE_SAYS))
  },
  'Google makes a folder and does not name it': () => {
    drive.answers.set('findFolder', () => Response.json({ files: [] }))
    drive.answers.set('makeFolder', () => Response.json({}))
  },
  'there is no network': () => {
    drive.answers.set('findFolder', unplugged)
  },
  'the key is refused twice': () => {
    drive.answers.set('findFolder', refusedWith(401))
  },
  'there is no key this time': () => {
    world.key = noKey('failed')
  },
  'the connection is gone': () => {
    world.key = noKey('disconnected')
  },
  'our server does not answer': () => {
    world.key = async () => {
      const { ApiDeadlineError } = await import('@/db/api-fetch')
      throw new ApiDeadlineError('https://api.test/api/auth/drive/token', 20000)
    }
  },
  'something else goes wrong': () => {
    world.key = () => Promise.reject(new Error('THE BROWSER SAYS WHY.'))
  },
  'something goes wrong without a word': () => {
    world.key = () => Promise.reject(new Error(''))
  },
} as const satisfies Ways

const packingFails = (error: unknown): void => {
  world.pack = () => Promise.reject(error)
}

/** One song on its way to Drive. */
export const FAILED_BACKUPS = {
  'a stem cannot be read': async () => {
    const { BundleSourceError } =
      await import('@/db/services/portable-bundle-service')
    packingFails(new BundleSourceError('noStems'))
  },
  'the browser cannot pack': () => {
    packingFails(new StemEncodeUnsupportedError())
  },
  'packing ends with nothing': () => {
    packingFails(new SyncReasonError('nothingEncoded'))
  },
  'a part of the song is missing': () => {
    world.pack = () =>
      Promise.resolve({ manifest: manifestOf('one'), parts: new Map() })
  },
  'there is no network': () => {
    drive.answers.set('openUpload', unplugged)
  },
  'Google opens no upload': () => {
    drive.answers.set('openUpload', refusedWith(403, 'Forbidden'))
  },
  'Google does not say where to send it': () => {
    drive.answers.set('openUpload', () => new Response(''))
  },
  'Google keeps none of it': () => {
    drive.answers.set('send', () => new Response(null, { status: 308 }))
  },
  'Google refuses a piece': () => {
    drive.answers.set('send', refusedWith(500))
  },
  'Google does not name the file': () => {
    drive.answers.set('send', () => Response.json({}))
  },
  'the file is too short': () => {
    drive.answers.set('size', () => Response.json({ size: '1' }))
  },
  'Google does not say how long the file is': () => {
    drive.answers.set('size', refusedWith(502, 'Bad Gateway'))
  },
} as const satisfies Ways

const keepingFails = (error: unknown): void => {
  world.keep = () => Promise.reject(error)
}

/** One song on its way back. */
export const FAILED_RESTORES = {
  'there is no network': () => {
    drive.answers.set('read', unplugged)
  },
  'Google refuses the file': () => {
    drive.answers.set('read', refusedWith(404))
  },
  'the file is no song': () => {
    drive.answers.set('read', readFrom(new Uint8Array(64)))
  },
  'the file lacks a part': () => {
    world.keep = async (manifest, getPart) => {
      await getPart({ ...manifest.parts[0], id: 'stem:instrumental' })
    }
  },
  'a part came broken': () => {
    keepingFails(new PortablePartCorruptError('stem:vocal'))
  },
  'the device is full': () => {
    keepingFails(
      new SyncReasonError({
        code: 'noRoomForPart',
        part: 'stem:vocal',
        quota: 16 * 1024 * 1024,
        used: 15.5 * 1024 * 1024,
      }),
    )
  },
  'something else goes wrong': () => {
    keepingFails(new Error('THE BROWSER SAYS WHY.'))
  },
} as const satisfies Ways

/** Songs in Drive, and the bytes of each, for a restore. */
export function inDrive(...titles: readonly string[]): void {
  drive.songs = titles.map((title) => songFile(title, title))
  drive.answers.set('read', readFrom(songBytes(manifestOf('any'))))
}

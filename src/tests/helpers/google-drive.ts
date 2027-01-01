// ============================================================
// A Google Drive for the tests that read what a sync says
// ============================================================
//
// The Drive client is the real one and `fetch` stands in for Google, so a
// refusal, an answer with a piece missing and a call that reached nobody each
// come to the store and to the screens the way they do on the website. Every
// test starts from a Drive that works, and says what one of its answers is
// instead:
//
//   drive.answers.set('openUpload', refusedWith(403))
//
// What our own server answers (whether a Drive is connected, the key to it)
// is not here: a test file puts its own in place of drive-connect-service.

import { vi } from 'vitest'
import type { PortableBundleManifest, PortablePartId, } from '@/lib/portable/portable-bundle'
import { encodeContainerHeader } from '@/lib/portable/portable-container'

/** What the client asks Google for, by the work it does there. */
export type DriveAsk =
  | 'knownFolder'
  | 'findFolder'
  | 'makeFolder'
  | 'songs'
  | 'playlists'
  | 'openUpload'
  | 'send'
  | 'giveUp'
  | 'size'
  | 'read'
  | 'change'

interface DriveCall {
  readonly url: URL
  readonly init: RequestInit
}

type Answer = (call: DriveCall) => Response | Promise<Response>

const SESSION = 'https://upload.test/session'

const json = (body: unknown): Response => Response.json(body)

/** Google says no: a status, with a body where it says why. */
export const refusedWith =
  (status: number, body = ''): Answer =>
  () =>
    new Response(body, { status })

/** What `fetch` does where there is no network. */
export const unplugged: Answer = () =>
  Promise.reject(new TypeError('Failed to fetch'))

function askOf(url: URL, method: string): DriveAsk {
  if (url.href === SESSION) return method === 'PUT' ? 'send' : 'giveUp'
  if (url.pathname.startsWith('/upload/')) return 'openUpload'
  const query = url.searchParams
  if (/\/files\/.+/u.test(url.pathname)) {
    if (method === 'PATCH') return 'change'
    if (query.get('alt') === 'media') return 'read'
    return query.get('fields') === 'size' ? 'size' : 'knownFolder'
  }
  if (method === 'POST') return 'makeFolder'
  const wanted = query.get('q') ?? ''
  if (wanted.includes("value = 'song'")) return 'songs'
  return wanted.includes("value = 'playlist'") ? 'playlists' : 'findFolder'
}

/** A song's file in Drive, as Google lists it. */
export const songFile = (hash: string, title: string, size = 1024) => ({
  id: `file-${hash}`,
  name: `${title}.mpsong`,
  size: String(size),
  modifiedTime: '2026-10-15T12:00:00Z',
  appProperties: { mpKind: 'song', fileHash: hash, quality: 'portable-128' },
})

/** A packed song with these parts, each of four bytes. */
export function manifestOf(
  hash: string,
  parts: readonly PortablePartId[] = ['stem:vocal'],
): PortableBundleManifest {
  return {
    format: 'mercurypitch-song',
    version: 1,
    song: { fileHash: hash, title: 'A Song', quality: 'portable-128' },
    parts: parts.map((id) => ({
      id,
      bytes: 4,
      sha256: 'x'.repeat(64),
      mime: 'audio/mp4',
    })),
  } as PortableBundleManifest
}

/** The bytes of a song's file, for `read`. */
export function songBytes(manifest: PortableBundleManifest): Uint8Array {
  const head = encodeContainerHeader(manifest)
  const file = new Uint8Array(head.byteLength + manifest.parts.length * 4)
  file.set(head, 0)
  return file
}

/** The bytes a call asks for, of a file that holds `file`. */
export const readFrom =
  (file: Uint8Array): Answer =>
  ({ init }) => {
    const range = new Headers(init.headers).get('Range') ?? ''
    const [, from, to] = /bytes=(\d+)-(\d+)/u.exec(range) ?? []
    return new Response(
      file.slice(Number(from), Number(to) + 1) as unknown as BodyInit,
      { status: 206 },
    )
  }

interface SentFile {
  /** The name and the properties, as the upload opened with them. */
  readonly head: Record<string, unknown>
  readonly body: Blob
}

export const drive = {
  /** What Google answers, by what it is asked for. */
  answers: new Map<DriveAsk, Answer>(),
  /** What a list of songs, and one of playlists, finds. */
  songs: [] as unknown[],
  playlists: [] as unknown[],
  /** The files that were sent, in order. */
  sent: [] as SentFile[],
  asked: [] as DriveAsk[],
}

let opened: Record<string, unknown> = {}

const WORKING: { readonly [Ask in DriveAsk]: Answer } = {
  knownFolder: ({ url }) =>
    json({ id: url.pathname.split('/').at(-1), trashed: false }),
  findFolder: () => json({ files: [{ id: 'folder-1' }] }),
  makeFolder: () => json({ id: 'folder-1' }),
  songs: () => json({ files: drive.songs }),
  playlists: () => json({ files: drive.playlists }),
  openUpload: ({ init }) => {
    opened = JSON.parse(String(init.body)) as Record<string, unknown>
    return new Response('', { headers: { Location: SESSION } })
  },
  send: ({ init }) => {
    drive.sent.push({ head: opened, body: init.body as Blob })
    return json({ id: 'file-new' })
  },
  giveUp: () => json({}),
  size: () => json({ size: String(drive.sent.at(-1)?.body.size ?? 0) }),
  read: () => new Response('', { status: 404 }),
  change: () => json({}),
}

/** Before each test: a Drive that works, and holds nothing. */
export function openDrive(): void {
  drive.answers.clear()
  drive.songs = []
  drive.playlists = []
  drive.sent = []
  drive.asked = []
  vi.stubGlobal('fetch', async (input: unknown, init: RequestInit = {}) => {
    const url = new URL(String(input))
    const ask = askOf(url, init.method ?? 'GET')
    drive.asked.push(ask)
    return (drive.answers.get(ask) ?? WORKING[ask])({ url, init })
  })
}

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AUTH_TOKEN_KEY } from '@/lib/storage-port'
import { bytes, PREP, songFile, VOCAL } from './testing/made-up-song'

const API = 'https://api.example.test'
const SONG = 'a-made-up-fingerprint'
const SOUND = 300 * 1024

interface Asked {
  url: string
  range: string | null
  key: string | null
}

/** Our API and Google, with one song in Drive that was backed up twice. */
async function standIn(
  options: { refuseFirstKey?: boolean; token?: number; offline?: boolean } = {},
): Promise<Asked[]> {
  const file = songFile([
    VOCAL,
    ['stem:instrumental', bytes(SOUND, 2), 'audio/mp4'],
    PREP,
  ])
  const container = new Uint8Array(await file.arrayBuffer())
  const asked: Asked[] = []
  let keys = 0
  vi.stubGlobal('fetch', async (input: string, init: RequestInit = {}) => {
    if (options.offline === true) throw new TypeError('Failed to fetch')
    const headers = new Headers(init.headers)
    const url = decodeURIComponent(input)
    const range = headers.get('Range')
    asked.push({ url, range, key: headers.get('Authorization') })
    if (url === `${API}/api/auth/drive/token`) {
      keys += 1
      return Response.json(
        { accessToken: `key-${keys}`, expiresIn: 3600 },
        { status: options.token ?? 200 },
      )
    }
    if (
      options.refuseFirstKey === true &&
      headers.get('Authorization') === 'Bearer key-1'
    )
      return new Response('', { status: 401 })
    if (range !== null) {
      const [from, to] = range.slice('bytes='.length).split('-').map(Number)
      return new Response(container.slice(from, to + 1), { status: 206 })
    }
    const copy = (id: string, name: string, modifiedTime: string) => ({
      id,
      name: `${name}.mpsong`,
      size: String(container.length),
      modifiedTime,
      appProperties: {
        mpKind: 'song',
        fileHash: SONG,
        durationSec: '200',
      },
    })
    return Response.json({
      files: [
        copy('old', 'Harbour (old)', '2026-01-01T00:00:00Z'),
        copy('new', 'Harbour', '2026-02-01T00:00:00Z'),
      ],
    })
  })
  return asked
}

/** The module anew: it remembers its key and its list. */
async function open() {
  vi.resetModules()
  return import('./phone-drive')
}

beforeEach(() => {
  const kept = new Map([[AUTH_TOKEN_KEY, 'a-made-up-sign-in']])
  vi.stubGlobal('localStorage', {
    getItem: (name: string) => kept.get(name) ?? null,
    removeItem: (name: string) => kept.delete(name),
  })
})
afterEach(() => {
  vi.unstubAllGlobals()
})

const measure = () => Promise.reject(new Error('not needed'))

describe('songs in the owner’s Drive', () => {
  it('are listed once each, and only what the TV needs is fetched', async () => {
    const asked = await standIn()
    const { listDrive, readDriveSong } = await open()
    expect(await listDrive(API)).toEqual([
      {
        id: SONG,
        title: 'Harbour',
        duration: 200,
        hasLyrics: null,
        inDrive: true,
      },
    ])
    const steps: number[] = []
    const song = await readDriveSong(SONG, {
      measure,
      onProgress: (ratio) => steps.push(ratio),
    })
    if (typeof song === 'string') throw new Error(song)
    expect(song.audio.byteLength).toBe(SOUND)
    expect(song.stage.notes).toHaveLength(1)
    expect(steps[steps.length - 1]).toBe(1)
    const read = asked.filter((each) => each.range !== null)
    expect(read.every((each) => each.url.includes('/files/new?'))).toBe(true)
    // The head, the backing track and the words. The voice stays there.
    expect(read).toHaveLength(3)
    // Until the TV asks for it. The song has long been ready then.
    const seen = steps.length
    expect((await song.voice?.())?.audio.byteLength).toBe(300)
    expect(asked.filter((each) => each.range !== null)).toHaveLength(4)
    expect(steps).toHaveLength(seen)
    // Our own server saw one request, and Google never saw the sign-in.
    const ours = asked.filter((each) => each.url.startsWith(API))
    expect(ours).toHaveLength(1)
    expect(
      asked.some(
        (each) =>
          !each.url.startsWith(API) && each.key?.includes('sign-in') === true,
      ),
    ).toBe(false)
  })

  it('stay unasked for where nobody is signed in or no Drive is connected', async () => {
    const without = await standIn({ token: 410 })
    expect(await (await open()).listDrive(API)).toBeNull()
    expect(without).toHaveLength(1)
    localStorage.removeItem(AUTH_TOKEN_KEY)
    const signedOut = await standIn()
    expect(await (await open()).listDrive(API)).toBeNull()
    expect(signedOut).toEqual([])
  })

  it('get a new key when Google no longer takes the old one', async () => {
    const asked = await standIn({ refuseFirstKey: true })
    expect(await (await open()).listDrive(API)).toHaveLength(1)
    expect(asked.filter((each) => each.url.startsWith(API))).toHaveLength(2)
  })

  it('say so when they can’t be reached', async () => {
    await standIn({ token: 502 })
    await expect((await open()).listDrive(API)).rejects.toThrow('502')
    const wifi = { offline: false }
    await standIn(wifi)
    const { listDrive, readDriveSong } = await open()
    await listDrive(API)
    wifi.offline = true
    const read = await readDriveSong(SONG, {
      measure,
      onProgress: () => undefined,
    })
    expect(read).toBe('no_drive')
  })
})

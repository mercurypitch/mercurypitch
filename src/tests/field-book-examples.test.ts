// ============================================================
// The Field Book in a native build without Cloud
// ============================================================
//
// That build cannot import a song, so its Field Book station says it reads
// the example songs (merc-lines.ts, STATION_LINE.wild). This holds the line
// to what the book does: the seed the app runs at boot files the bundle's
// three examples as finished separations, the Field Book lists them before
// anything is sung, and its reading opens one through the stems the bundle
// carries, with no network.
//
// The real seed, session store, Field Book list, stem lookup and fetch
// helper, against a bundle that answers the way a packaged file answers
// inside the iOS WebView (status 0, ok false, bytes). Only the decoder is a
// stand-in: each stem's bytes name the file they came from, and the decoder
// hands back a sung A4 for the vocal and an A3 for the instrumental.

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { InMemoryAdapter } from './utils/in-memory-db'

const db = vi.hoisted(() => ({ adapter: null as unknown }))

vi.mock('@/db', () => ({
  getDb: async () => db.adapter,
}))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  IS_NATIVE_BUILD: true,
  KARAOKE_IMPORT: false,
}))

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  API_BASE_URL: 'https://api.example',
}))

const NATIVE_ONLY = resolve(process.cwd(), 'apps/mercurypitch/native-only')
const RATE = 44_100
const asked: string[] = []

/** What a packaged file looks like to `fetch` inside the iOS WebView. */
function packaged(bytes: Uint8Array) {
  return {
    ok: false,
    status: 0,
    headers: new Headers(),
    body: null,
    arrayBuffer: async () =>
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  }
}

function tone(hz: number, seconds: number): AudioBuffer {
  const samples = new Float32Array(Math.round(RATE * seconds))
  for (let i = 0; i < samples.length; i++) {
    samples[i] = 0.5 * Math.sin((2 * Math.PI * hz * i) / RATE)
  }
  return {
    numberOfChannels: 1,
    sampleRate: RATE,
    length: samples.length,
    duration: samples.length / RATE,
    getChannelData: () => samples,
  } as unknown as AudioBuffer
}

beforeEach(() => {
  localStorage.clear()
  asked.length = 0
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      asked.push(url)
      if (url.startsWith('/karaoke/examples/') && url.endsWith('.json')) {
        return packaged(readFileSync(resolve(NATIVE_ONLY, url.slice(1))))
      }
      if (url.startsWith('/karaoke/examples/') && url.endsWith('.m4a')) {
        return packaged(new TextEncoder().encode(url))
      }
      throw new TypeError('Failed to fetch')
    }),
  )
})

async function firstLaunch() {
  db.adapter = new InMemoryAdapter()
  vi.resetModules()
  const store = await import('@/stores/uvr-store')
  const seed = await import('@/features/karaoke-night/seed-examples')
  const wild = await import('@/features/ear-lab/wild-store')
  const analysis = await import('@/features/ear-lab/wild-analysis')
  await store.initGroupStore()
  await store.initSessionStore()
  return { seed, wild, analysis }
}

describe('the Field Book in a build without Cloud', () => {
  it('lists the examples the boot seed files, before anything is sung', async () => {
    const { seed, wild } = await firstLaunch()
    expect(wild.fieldBookSessions()).toEqual([])

    await seed.seedExamplesLibrary()

    const listed = wild.fieldBookSessions()
    expect(listed.map((song) => song.sessionId)).toEqual([
      'karaoke-night-demo:nothing-in-the-dark',
      'karaoke-night-demo:josephine',
      'karaoke-night-demo',
    ])
    for (const song of listed) expect(song.status).toBe('completed')
  })

  it('reads one through the stems the bundle carries, with no network', async () => {
    const { seed, wild, analysis } = await firstLaunch()
    await seed.seedExamplesLibrary()
    const [song] = wild.fieldBookSessions()
    asked.length = 0

    const opened: string[] = []
    const ctx = {
      decodeAudioData: async (bytes: ArrayBuffer) => {
        const from = new TextDecoder().decode(bytes)
        opened.push(from)
        return from.endsWith('/vocal.m4a') ? tone(440, 3) : tone(220, 3)
      },
    } as unknown as BaseAudioContext
    const reading = await analysis.readWildSession(
      song,
      analysis.defaultDeps(ctx),
    )

    expect(opened).toEqual([
      '/karaoke/examples/nothing-in-the-dark/vocal.m4a',
      '/karaoke/examples/nothing-in-the-dark/instrumental.m4a',
    ])
    expect(asked).toEqual(opened)
    expect(reading.book.sessionId).toBe(song.sessionId)
    expect(reading.stems.vocal.duration).toBe(3)
    expect(reading.stems.instrumental.duration).toBe(3)
  })
})

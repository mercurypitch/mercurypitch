// ============================================================
// The native app's first launch, with no network (audit K3)
// ============================================================
//
// The web app finds its examples on the server, so a phone that opened the
// Karaoke room for the first time on a plane had an empty library. The
// native app carries three songs in its bundle now (plan S8 §8, D13 A). This
// drives the real seed against a real session store and a real lyrics store,
// with a network that is not there and a bundle that answers the way a
// packaged file answers inside the iOS WebView: status 0, ok false, bytes.
// Then it goes online, and checks what the server may and may not change.
//
// Each test gets a fresh database and fresh modules: the stores are module
// singletons, and what a first launch sees is exactly the point.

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
}))

vi.mock('@/lib/defaults', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  API_BASE_URL: 'https://api.example',
}))

interface BundledSong {
  slug: string
  title: string
  artist: string
  lyricsText: string
  durationSec: number
  stems: { vocal: string; instrumental: string }
}

const NATIVE_ONLY = resolve(process.cwd(), 'apps/mercurypitch/native-only')
const bundleBytes = readFileSync(
  resolve(NATIVE_ONLY, 'karaoke/examples/manifest.json'),
)
const bundle = JSON.parse(bundleBytes.toString('utf8')) as {
  songs: BundledSong[]
}

const net = {
  /** Runs while a notes file is being read: the mixer storing a run. */
  duringNotesRead: null as null | ((url: string) => Promise<void>),
  online: false,
  /** Online, but the server never answers. */
  hang: false,
  songs: [] as unknown[],
  asked: [] as string[],
}

/** What a packaged file looks like to `fetch` inside the iOS WebView. */
function packaged(bytes: Buffer) {
  return {
    ok: false,
    status: 0,
    headers: new Headers(),
    body: null,
    arrayBuffer: async () =>
      Promise.resolve(
        bytes.buffer.slice(
          bytes.byteOffset,
          bytes.byteOffset + bytes.byteLength,
        ),
      ),
  }
}

const IDS = [
  'karaoke-night-demo',
  'karaoke-night-demo:josephine',
  'karaoke-night-demo:nothing-in-the-dark',
]

async function freshApp() {
  db.adapter = new InMemoryAdapter()
  vi.resetModules()
  const store = await import('@/stores/uvr-store')
  const seed = await import('@/features/karaoke-night/seed-examples')
  const demo = await import('@/features/karaoke-night/demo-song')
  const lyrics = await import('@/db/services/lyrics-db-service')
  await store.initGroupStore()
  await store.initSessionStore()
  const examples = () =>
    store
      .getAllUvrSessions()
      .filter((s) => s.sessionId.startsWith('karaoke-night-demo'))
      .sort((a, b) => a.createdAt - b.createdAt)
  return { store, seed, demo, lyrics, examples }
}

beforeEach(() => {
  localStorage.clear()
  net.duringNotesRead = null
  net.online = false
  net.hang = false
  net.songs = []
  net.asked = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      net.asked.push(url)
      if (url === '/karaoke/examples/manifest.json') {
        return Promise.resolve(packaged(bundleBytes))
      }
      if (url.startsWith('/karaoke/examples/') && url.endsWith('.json')) {
        if (net.duringNotesRead !== null) await net.duringNotesRead(url)
        return packaged(readFileSync(resolve(NATIVE_ONLY, url.slice(1))))
      }
      if (!net.online) throw new TypeError('Failed to fetch')
      if (net.hang) return new Promise<Response>(() => undefined)
      if (url === 'https://api.example/api/demo-songs') {
        return Promise.resolve(
          new Response(JSON.stringify({ songs: net.songs }), { status: 200 }),
        )
      }
      return Promise.resolve(new Response('', { status: 404 }))
    }),
  )
})

describe('a first launch with no network', () => {
  it('has the three examples, playing from the bundle', async () => {
    const { seed, examples } = await freshApp()
    await seed.seedExamplesLibrary()

    const rows = examples()
    expect(rows.map((row) => row.sessionId)).toEqual(IDS)
    for (const [index, row] of rows.entries()) {
      const song = bundle.songs[index]
      expect(row.status).toBe('completed')
      expect(row.outputs?.vocal).toBe(song.stems.vocal)
      expect(row.outputs?.instrumental).toBe(song.stems.instrumental)
      expect(row.stemMeta?.vocal?.duration).toBe(song.durationSec)
    }
    // Nothing reached for R2: the only answers were the bundle's.
    expect(net.asked.filter((url) => url.includes('r2'))).toEqual([])
  })

  it('files them under Examples, each with its credit', async () => {
    const { seed, store } = await freshApp()
    await seed.seedExamplesLibrary()

    const group = store.getGroups().find((g) => g.name === 'Examples')
    expect([...(group?.sessionIds ?? [])].sort()).toEqual([...IDS].sort())
    const credit = seed.exampleCreditFor('karaoke-night-demo')
    expect(credit?.text).toBe('Music: "Goodbye to Spring" by Josh Woodward')
    expect(credit?.license).toBe('CC BY 4.0')
  })

  it('has their words', async () => {
    const { seed, lyrics } = await freshApp()
    await seed.seedExamplesLibrary()

    for (const [index, id] of IDS.entries()) {
      const stored = await lyrics.loadLyricsFromDb(id)
      expect(stored?.text, id).toBe(bundle.songs[index].lyricsText)
    }
  })

  it("finds a song's words in the bundle when the song is opened before the seed ran", async () => {
    // The stage asks by row id (`seedDemoLyricsForSession`); on the web that
    // asks the server, which here is not there.
    const { demo, lyrics } = await freshApp()
    await demo.seedDemoLyricsForSession('karaoke-night-demo:josephine')

    const stored = await lyrics.loadLyricsFromDb('karaoke-night-demo:josephine')
    expect(stored?.text).toBe(bundle.songs[1].lyricsText)
    expect(net.asked).not.toContain('https://api.example/api/demo-songs')
  })

  it('points a row an earlier build seeded with the R2 stems at the bundle', async () => {
    const { seed, store, examples } = await freshApp()
    await store.importUvrSessionDurable({
      sessionId: 'karaoke-night-demo:nothing-in-the-dark',
      status: 'completed',
      progress: 100,
      outputs: {
        vocal: 'https://r2.example/demo/nothing-in-the-dark/vocal.m4a',
        instrumental:
          'https://r2.example/demo/nothing-in-the-dark/instrumental.m4a',
      },
      provider: 'examples',
      createdAt: Date.UTC(2020, 0, 3),
    })
    await seed.seedExamplesLibrary()

    const row = examples().find(
      (s) => s.sessionId === 'karaoke-night-demo:nothing-in-the-dark',
    )
    expect(row?.outputs?.vocal).toBe(bundle.songs[2].stems.vocal)
    expect(row?.outputs?.instrumental).toBe(bundle.songs[2].stems.instrumental)
  })

  it('renames only the rows that still have the old em-dash name', async () => {
    const { seed, store } = await freshApp()
    const [first, second] = bundle.songs
    const row = (index: number, name: string) => ({
      sessionId: IDS[index],
      status: 'completed' as const,
      progress: 100,
      originalFile: { name, size: 0, mimeType: 'audio/mpeg' },
      provider: 'examples',
      createdAt: Date.UTC(2020, 0, 1),
    })
    await store.importUvrSessionDurable(
      row(0, `${first.artist} — ${first.title}`),
    )
    await store.importUvrSessionDurable(row(1, 'Sung at the wedding'))
    await seed.seedExamplesLibrary()

    const nameOf = (index: number) =>
      store.getUvrSession(IDS[index])?.originalFile?.name
    expect(nameOf(0)).toBe(`${first.artist} · ${first.title}`)
    expect(nameOf(1)).toBe('Sung at the wedding')
    expect(second.title).not.toBe('Sung at the wedding')
  })

  it("leaves a visitor's own song alone, even one with the same file names", async () => {
    const { seed, store } = await freshApp()
    await store.importUvrSessionDurable({
      sessionId: 'my-own-song',
      status: 'completed',
      progress: 100,
      outputs: { vocal: 'blob:mine-vocal', instrumental: 'blob:mine-inst' },
      createdAt: Date.now(),
    })
    await seed.seedExamplesLibrary()

    const mine = store.getUvrSession('my-own-song')
    expect(mine?.outputs?.vocal).toBe('blob:mine-vocal')
  })
})

describe('going online later', () => {
  const corrected = '[00:01.00] Corrected [00:02.00] words'

  function serverList() {
    return [
      {
        slug: 'karaoke-night',
        title: 'Goodbye to Spring',
        artist: 'Josh Woodward',
        attribution: {
          text: 'Music: "Goodbye to Spring" by Josh Woodward (corrected)',
          url: 'https://www.joshwoodward.com/song/GoodbyeToSpring',
          license: 'CC BY 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
        },
        stems: {
          vocal: 'https://r2.example/demo/goodbye-to-spring/vocal.m4a',
          instrumental:
            'https://r2.example/demo/goodbye-to-spring/instrumental.m4a',
        },
        lyricsRevision: 3,
        lyricsText: corrected,
      },
      {
        slug: 'brand-new',
        title: 'Brand New',
        artist: 'Josh Woodward',
        attribution: {
          text: 'Music: "Brand New" by Josh Woodward',
          url: 'https://www.joshwoodward.com/',
          license: 'CC BY 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
        },
        stems: {
          vocal: 'https://r2.example/demo/brand-new/vocal.m4a',
          instrumental: 'https://r2.example/demo/brand-new/instrumental.m4a',
        },
        lyricsRevision: 1,
        lyricsText: '[00:01.00] Brand new words',
      },
    ]
  }

  it('takes a correction and a new song, and keeps the stems in the bundle', async () => {
    const { seed, lyrics, examples, store } = await freshApp()
    await seed.seedExamplesLibrary()

    net.online = true
    net.songs = serverList()
    // The browser says so, which is what lets the API be asked again at once
    // after a request found it out of reach (api-reachability.ts).
    window.dispatchEvent(new Event('online'))
    seed.resetExamplesSeedForTests()
    await seed.seedExamplesLibrary()

    const rows = examples()
    expect(rows.map((row) => row.sessionId)).toEqual([
      ...IDS,
      'karaoke-night-demo:brand-new',
    ])
    expect(rows[0].outputs?.vocal).toBe(bundle.songs[0].stems.vocal)
    expect(rows[3].outputs?.vocal).toBe(
      'https://r2.example/demo/brand-new/vocal.m4a',
    )
    expect((await lyrics.loadLyricsFromDb('karaoke-night-demo'))?.text).toBe(
      corrected,
    )
    expect(seed.exampleCreditFor('karaoke-night-demo')?.text).toBe(
      'Music: "Goodbye to Spring" by Josh Woodward (corrected)',
    )
    const group = store.getGroups().find((g) => g.name === 'Examples')
    expect(group?.sessionIds).toContain('karaoke-night-demo:brand-new')
  })

  it('seeds from the bundle first, even when the server answers', async () => {
    // The first launch is often online. The bundle still goes first, so the
    // library never waits on the network to have something in it.
    net.online = true
    net.songs = serverList()
    const { seed, examples } = await freshApp()
    await seed.seedExamplesLibrary()

    expect(net.asked.indexOf('/karaoke/examples/manifest.json')).toBeLessThan(
      net.asked.indexOf('https://api.example/api/demo-songs'),
    )
    expect(examples()[0].outputs?.vocal).toBe(bundle.songs[0].stems.vocal)
  })

  it('keeps group choices made between the bundle and server seed', async () => {
    net.online = true
    net.songs = serverList()
    const { seed, store } = await freshApp()
    const mine = await store.createGroup('My set')
    let moved = false
    net.duringNotesRead = async () => {
      if (moved) return
      moved = true
      await store.addSessionToGroup(IDS[0], mine.id)
      await store.removeSessionFromGroup(IDS[1])
    }

    await seed.seedExamplesLibrary()

    expect(moved).toBe(true)
    expect(store.getUvrSession(IDS[0])?.groupId).toBe(mine.id)
    expect(store.getUvrSession(IDS[1])?.groupId).toBeUndefined()
    expect(
      store.getGroups().find((group) => group.id === mine.id)?.sessionIds,
    ).toEqual([IDS[0]])
    const examples = store
      .getGroups()
      .find((group) => group.name === 'Examples')!
    expect(examples.sessionIds).toEqual([
      IDS[2],
      'karaoke-night-demo:brand-new',
    ])
    expect(store.getUvrSession('karaoke-night-demo:brand-new')?.groupId).toBe(
      examples.id,
    )
    expect(store.getUvrSession(IDS[0])?.outputs?.vocal).toBe(
      bundle.songs[0].stems.vocal,
    )
  })
})

describe('the notes the examples ship with (audit K1)', () => {
  interface NotesFile {
    segmentedNotes: Array<{ midi: number; startSec: number; endSec: number }>
    mergedNotes: unknown[]
    keyRegions: unknown[]
  }
  const notesOf = (dir: string): NotesFile =>
    JSON.parse(
      readFileSync(
        resolve(NATIVE_ONLY, `karaoke/examples/${dir}/notes.json`),
        'utf8',
      ),
    ) as NotesFile

  it('stores each one where the mixer looks for it', async () => {
    const { seed } = await freshApp()
    await seed.seedExamplesLibrary()
    const { loadPitchAnalysisFromDb } =
      await import('@/db/services/session-pitch-analysis-service')

    const dirs = ['goodbye-to-spring', 'josephine', 'nothing-in-the-dark']
    for (const [index, id] of IDS.entries()) {
      const file = notesOf(dirs[index])
      const stored = await loadPitchAnalysisFromDb(id)
      expect(stored?.segmentedNotes, id).toEqual(file.segmentedNotes)
      expect(stored?.mergedNotes.length, id).toBe(file.mergedNotes.length)
      expect(stored?.keyRegions, id).toEqual(file.keyRegions)
      // The trace the canvas draws, derived the way an analysis run writes it.
      expect(stored?.pitchHistory.length, id).toBeGreaterThan(
        file.segmentedNotes.length,
      )
    }
  })

  it('leaves an analysis the singer already has, edits and all', async () => {
    const { seed } = await freshApp()
    const service = await import('@/db/services/session-pitch-analysis-service')
    const mine = [{ midi: 60, noteName: 'C4', startSec: 1, endSec: 2 }]
    await service.savePitchAnalysisToDbStrict('karaoke-night-demo:josephine', {
      mergedNotes: mine,
      segmentedNotes: mine,
      pitchHistory: [],
    })
    await seed.seedExamplesLibrary()

    const stored = await service.loadPitchAnalysisFromDb(
      'karaoke-night-demo:josephine',
    )
    expect(stored?.segmentedNotes).toEqual(mine)
    // And it did not even read the file: every launch seeds, and a song that
    // has its notes should cost nothing.
    expect(net.asked).not.toContain('/karaoke/examples/josephine/notes.json')
  })

  it('leaves a run the mixer stored while the file was being read', async () => {
    const { seed } = await freshApp()
    const service = await import('@/db/services/session-pitch-analysis-service')
    const mine = [{ midi: 62, noteName: 'D4', startSec: 3, endSec: 4 }]
    net.duringNotesRead = async (url) => {
      if (url !== '/karaoke/examples/josephine/notes.json') return
      await service.savePitchAnalysisToDbStrict(
        'karaoke-night-demo:josephine',
        { mergedNotes: mine, segmentedNotes: mine, pitchHistory: [] },
      )
    }
    await seed.seedExamplesLibrary()

    const stored = await service.loadPitchAnalysisFromDb(
      'karaoke-night-demo:josephine',
    )
    expect(stored?.segmentedNotes).toEqual(mine)
  })

  it('gives a song the server added no notes: it streams, and nothing can analyse it', async () => {
    net.online = true
    net.songs = [
      {
        slug: 'brand-new',
        title: 'Brand New',
        artist: 'Josh Woodward',
        attribution: {
          text: 'Music: "Brand New" by Josh Woodward',
          url: '',
          license: 'CC BY 4.0',
          licenseUrl: '',
        },
        stems: {
          vocal: 'https://r2.example/demo/brand-new/vocal.m4a',
          instrumental: 'https://r2.example/demo/brand-new/instrumental.m4a',
        },
      },
    ]
    const { seed } = await freshApp()
    await seed.seedExamplesLibrary()
    const { loadPitchAnalysisFromDb } =
      await import('@/db/services/session-pitch-analysis-service')
    expect(await loadPitchAnalysisFromDb('karaoke-night-demo:brand-new')).toBe(
      null,
    )
  })
})

describe('a room that asks while the seed is running', () => {
  it('waits for the same seed rather than finding an empty library', async () => {
    const { seed, examples } = await freshApp()
    const first = seed.seedExamplesLibrary()
    await seed.seedExamplesLibrary()
    expect(examples().map((row) => row.sessionId)).toEqual(IDS)
    await first
  })

  it('has the bundled songs, their words and notes, without waiting on a slow network', async () => {
    net.online = true
    net.hang = true
    const { seed, examples, lyrics } = await freshApp()
    void seed.seedExamplesLibrary()
    await seed.whenBundledExamplesSeeded()

    expect(examples().map((row) => row.sessionId)).toEqual(IDS)
    expect((await lyrics.loadLyricsFromDb(IDS[0]))?.text).toBe(
      bundle.songs[0].lyricsText,
    )
    const { loadPitchAnalysisFromDb } =
      await import('@/db/services/session-pitch-analysis-service')
    expect(
      (await loadPitchAnalysisFromDb(IDS[0]))?.segmentedNotes.length,
    ).toBeGreaterThan(100)
  })
})

describe('every song deleted in the studio', () => {
  it('takes the examples as well, and puts them back with their words and notes', async () => {
    const { seed, store, lyrics, examples } = await freshApp()
    const { loadPitchAnalysisFromDb } =
      await import('@/db/services/session-pitch-analysis-service')
    await seed.seedExamplesLibrary()
    const notes = await loadPitchAnalysisFromDb(IDS[0])
    expect(notes?.mergedNotes.length).toBeGreaterThan(50)
    await store.importUvrSessionDurable({
      sessionId: 'my-own-song',
      status: 'completed',
      progress: 100,
      outputs: { vocal: 'blob:mine-vocal', instrumental: 'blob:mine-inst' },
      createdAt: Date.now(),
    })

    store.deleteAllUvrSessions()
    await store.uvrSessionsWipeSettled()
    // The wipe empties whole tables, so nothing of an example outlives it.
    expect(store.getAllUvrSessions()).toEqual([])
    expect(await lyrics.loadLyricsFromDb(IDS[0])).toBeNull()
    expect(await loadPitchAnalysisFromDb(IDS[0])).toBeNull()

    await seed.reseedBundledExamples()

    expect(examples().map((row) => row.sessionId)).toEqual(IDS)
    expect(store.getUvrSession('my-own-song')).toBeUndefined()
    for (const [index, id] of IDS.entries()) {
      const words = await lyrics.loadLyricsFromDb(id)
      expect(words?.text, id).toBe(bundle.songs[index].lyricsText)
    }
    expect(await loadPitchAnalysisFromDb(IDS[0])).toEqual(notes)
    const group = store.getGroups().find((g) => g.name === 'Examples')
    expect([...(group?.sessionIds ?? [])].sort()).toEqual([...IDS].sort())
  })
})

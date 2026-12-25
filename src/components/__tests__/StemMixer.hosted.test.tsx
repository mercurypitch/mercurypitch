// ============================================================
// StemMixer hosted by the native Karaoke room
// ============================================================
//
// Three audit defects live in how the mixer decides what it is, and each has
// the same fix inside the room: the room says, the mixer does not guess.
//
//   K6  an 852-wide phone on its side is not narrow, so it got the desktop
//       mixer. Hosted, the mixer always draws the zen stage.
//   K9  an Android tablet's user agent reads as a desktop, so it decoded
//       whole stems. Hosted, the mixer always streams.
//   the room's one context: hosted, the mixer builds on the context the room
//       lends it and leaves it open on the way out (REQ-NRM-033/038).
//
// So this mounts the whole mixer on a screen that is wide and a device that
// says desktop — the configuration that was wrong — and hosts it.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import type { Accessor } from 'solid-js'
import { createEffect, createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { KaraokeStageHosting } from '@/components/KaraokeMobileStage'
import type { HostedMixerControls, StemMixerHosting, } from '@/components/stem-mixer-hosting'

window.matchMedia = ((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
  dispatchEvent: () => false,
})) as unknown as typeof window.matchMedia

vi.mock('@/lib/use-viewport', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isNarrow: () => false,
  isMobile: () => false,
}))

vi.mock('@/lib/device-tier', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>()
  return {
    ...actual,
    deviceClass: () => 'desktop',
    classifyDevice: () => 'desktop',
  }
})

const streams = vi.hoisted(() => ({ opened: 0, decoder: true }))

vi.mock('@/features/stem-mixer/stem-stream-source', () => ({
  canStreamStems: () => streams.decoder,
  openStemStream: vi.fn(async () => {
    if (!streams.decoder) return null
    streams.opened += 1
    return {
      sampleRate: 48_000,
      channelCount: 2,
      durationSeconds: 246,
      // eslint-disable-next-line require-yield
      chunks: async function* () {
        return
      },
      dispose: () => undefined,
    }
  }),
}))

import { StemMixer } from '@/components/StemMixer'
import { registerShellApi } from '@/stores/native-shell-store'

function fakeContext() {
  const param = () => ({
    value: 1,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    setTargetAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
  })
  const node = () => ({ connect: vi.fn(), disconnect: vi.fn(), gain: param() })
  return {
    state: 'running',
    currentTime: 0,
    sampleRate: 48_000,
    destination: {},
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    close: vi.fn(async () => Promise.resolve()),
    resume: vi.fn(async () => Promise.resolve()),
    suspend: vi.fn(async () => Promise.resolve()),
    createGain: vi.fn(node),
    createWaveShaper: vi.fn(() => ({ connect: vi.fn(), disconnect: vi.fn() })),
    createAnalyser: vi.fn(() => ({
      fftSize: 2048,
      smoothingTimeConstant: 0,
      connect: vi.fn(),
      disconnect: vi.fn(),
      getFloatTimeDomainData: vi.fn(),
    })),
    createBuffer: vi.fn(
      (channels: number, frames: number, sampleRate: number) => ({
        numberOfChannels: channels,
        length: frames,
        sampleRate,
        duration: frames / sampleRate,
        getChannelData: () => new Float32Array(frames),
        copyToChannel: () => undefined,
      }),
    ),
    decodeAudioData: vi.fn(async () =>
      Promise.reject(new Error('a hosted mixer never decodes a whole stem')),
    ),
  }
}

let constructed = 0
/** The contexts a mixer built for itself, in the order it built them. */
let owned: ReturnType<typeof fakeContext>[] = []

beforeEach(() => {
  owned = []
  streams.opened = 0
  streams.decoder = true
  constructed = 0
  localStorage.clear()
  Element.prototype.scrollTo = vi.fn()
  Element.prototype.scrollIntoView = vi.fn()
  vi.stubGlobal('fetch', async () => ({
    ok: false,
    status: 0,
    body: null,
    headers: new Headers(),
    arrayBuffer: async () => new ArrayBuffer(64),
  }))
  vi.stubGlobal('AudioContext', function AudioContextStub(): unknown {
    constructed += 1
    const made = fakeContext()
    owned.push(made)
    return made
  })
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.clearAllMocks()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function hosting(over: Partial<StemMixerHosting> = {}) {
  const lent = fakeContext()
  const stage: KaraokeStageHosting = {
    byline: () => 'Josh Woodward · CC BY 4.0',
    onOpenLibrary: vi.fn(),
    lyricsSize: () => 'current',
    noteGlyphs: () => false,
  }
  let attached: HostedMixerControls | null = null
  const host: StemMixerHosting = {
    audio: {
      ensure: vi.fn(() => lent as unknown as AudioContext),
      unlock: vi.fn(async () => Promise.resolve(true)),
    },
    stage,
    attach: (controls) => {
      attached = controls
    },
    hasPrev: () => false,
    hasNext: () => true,
    onPrev: vi.fn(),
    onNext: vi.fn(),
    onEnded: vi.fn(),
    ...over,
  }
  return { host, lent, controls: () => attached }
}

function mountHosted(
  host: StemMixerHosting,
  sessionId = 'karaoke-night-demo',
): () => void {
  const { unmount } = render(() => (
    <StemMixer
      stems={{
        vocal: '/karaoke/examples/goodbye-to-spring/vocal.m4a',
        instrumental: '/karaoke/examples/goodbye-to-spring/instrumental.m4a',
      }}
      sessionId={sessionId}
      songTitle="Goodbye to Spring"
      preset="performance"
      showStageSettings={false}
      practiceMode="full"
      requestedStems={{ vocal: true, instrumental: true }}
      karaokeReferenceVocal
      hosted={host}
    />
  ))
  return unmount
}

describe('the mixer the Karaoke room hosts', () => {
  it('draws the zen stage on a screen that is not narrow (K6)', () => {
    const { host } = hosting()
    mountHosted(host)
    const stage = screen.getByTestId('karaoke-mobile-stage')
    expect(stage.dataset.hosted).toBe('')
  })

  it('streams on a device that says it is a desktop (K9)', async () => {
    const { host } = hosting()
    mountHosted(host)
    await waitFor(() => {
      expect(streams.opened).toBe(2)
    })
  })

  it('plays on the context the room lends, and never builds one', async () => {
    const { host } = hosting()
    mountHosted(host)
    await waitFor(() => {
      expect(host.audio?.ensure).toHaveBeenCalled()
    })
    expect(constructed).toBe(0)
  })

  it('leaves the lent context open when it goes', async () => {
    const { host, lent } = hosting()
    const unmount = mountHosted(host)
    await waitFor(() => {
      expect(streams.opened).toBe(2)
    })
    unmount()
    expect(lent.close).not.toHaveBeenCalled()
  })

  it('hands the room its controls', async () => {
    const { host, controls } = hosting()
    mountHosted(host)
    await waitFor(() => {
      expect(controls()).not.toBeNull()
    })
    expect(controls()!.playing()).toBe(false)
    expect(controls()!.hasNotes()).toBe(false)
    // No read running, and none asked for: the room starts one on the tap.
    expect(controls()!.findingNotes()).toBe(false)
    expect(controls()!.notesProgress()).toBe(0)
    expect(typeof controls()!.findNotes).toBe('function')
  })

  // On the website zen reads a song for its notes as soon as the mic is on.
  // The room starts that reading on a tap, and a singer who comes back from
  // another app gets the mic back with none.
  it('reads no song for its notes when the room puts the mic back on', async () => {
    const { host, lent, controls } = hosting()
    Object.assign(lent, {
      createMediaStreamSource: () => ({
        connect: vi.fn(),
        disconnect: vi.fn(),
      }),
    })
    mountHosted(host, 'no-notes-yet')
    await waitFor(() => {
      expect(controls()?.canFindNotes()).toBe(true)
      expect(controls()!.loading()).toBe(false)
    })

    controls()!.resumeMic()

    await waitFor(() => {
      expect(controls()!.micOn()).toBe(true)
    })
    expect(controls()!.findingNotes()).toBe(false)
  })

  it('hands the room the guide vocal, and takes it back after a park', async () => {
    const { host, controls } = hosting()
    mountHosted(host)
    await waitFor(() => {
      expect(controls()).not.toBeNull()
    })
    // A karaoke reference vocal starts muted, at the mixer's level.
    expect(controls()!.guide()).toEqual({ volume: 0.8, muted: true })

    controls()!.setGuide({ volume: 0.35, muted: false })

    expect(controls()!.guide()).toEqual({ volume: 0.35, muted: false })
  })

  it('says a song with stored notes has them, so the room can offer them (K1)', async () => {
    // The examples' notes are seeded under their session ids
    // (bundled-notes.ts); a streamed vocal is never analysed on the phone, so
    // a stored record is the only way a hosted song has notes.
    const { savePitchAnalysisToDbStrict } =
      await import('@/db/services/session-pitch-analysis-service')
    const notes = [{ midi: 60, noteName: 'C4', startSec: 1, endSec: 2 }]
    await savePitchAnalysisToDbStrict('karaoke-night-demo:notes-test', {
      mergedNotes: notes,
      segmentedNotes: notes,
      pitchHistory: [],
    })
    const { host, controls } = hosting()
    mountHosted(host, 'karaoke-night-demo:notes-test')
    await waitFor(() => {
      expect(controls()?.hasNotes()).toBe(true)
    })
    // A song with its notes has nothing left to read.
    expect(controls()?.canFindNotes()).toBe(false)
  })

  it('hands the room the notes its lane draws, edited in Pitch Studio, for a TV', async () => {
    const { savePitchAnalysisToDbStrict } =
      await import('@/db/services/session-pitch-analysis-service')
    const original = [{ midi: 60, noteName: 'C4', startSec: 1, endSec: 2 }]
    const edit = { id: 'm-0', startBeat: 1, endBeat: 2, midi: 62 }
    await savePitchAnalysisToDbStrict('karaoke-night-demo:lane-test', {
      mergedNotes: original,
      segmentedNotes: original,
      pitchHistory: [],
      editLayer: { manual: [edit], deleted: [], seq: 1 },
    })
    const { host, controls } = hosting()

    mountHosted(host, 'karaoke-night-demo:lane-test')

    await waitFor(() => {
      expect(controls()?.laneNotes()).toEqual([edit])
    })
  })

  it("hands the key to the room's options, and keeps it off the stage", async () => {
    // The room's landscape column is 236-286 px wide and the key control
    // needs about 324: in the room, the key is a row in Karaoke options.
    const { host, controls } = hosting()
    mountHosted(host)
    await waitFor(() => {
      expect(controls()).not.toBeNull()
    })
    const before = controls()!.key.value()

    controls()!.key.onChange(2)

    expect({
      onStage: screen.queryByTestId('mobile-key-shift'),
      before,
      after: controls()!.key.value(),
    }).toEqual({ onStage: null, before: 0, after: 2 })
  })

  it("steps through the room's library, not the mixer's own", () => {
    const { host } = hosting()
    mountHosted(host)
    fireEvent.click(screen.getByLabelText('Next song'))
    expect(host.onNext).toHaveBeenCalledTimes(1)
  })
})

// ── A song left while it plays ───────────────────────────────────────────
//
// Next, Back and leaving the room all unmount the mixer mid-song. It fades its
// stems out and lets its graph go once the fade has played: the context is the
// room's, so the mixer never closes it. Every stem reaches the master through
// the key graph's gains, key 0 included, so a key graph taken down by the
// mixer's own cleanup, ahead of that timer, cut the fading stems off at once.
type FakeGain = ReturnType<ReturnType<typeof fakeContext>['createGain']>

/** The key graph's output and its three buses, among the gains a context made. */
function keyGraphGains(context: ReturnType<typeof fakeContext>): FakeGain[] {
  const gains = context.createGain.mock.results.map((made) => made.value)
  const feeds = (from: FakeGain, to: FakeGain): boolean =>
    from.connect.mock.calls.some(([target]) => target === to)
  // The master is the first gain a mixer makes, and only the key graph's
  // output feeds it; the buses feed the output.
  const output = gains.find((gain) => feeds(gain, gains[0]))
  if (output === undefined) throw new Error('no key graph on the context')
  return [output, ...gains.filter((gain) => feeds(gain, output))]
}

const letGo = (gains: FakeGain[]): boolean[] =>
  gains.map((gain) => gain.disconnect.mock.calls.length > 0)

describe('a song left while it plays', () => {
  beforeEach(() => {
    // The silent clip a press of play starts, which jsdom cannot play.
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
  })

  it('keeps the key graph wired until the fade has played out', async () => {
    const { host, lent, controls } = hosting()
    const unmount = mountHosted(host)
    await waitFor(() => {
      expect(controls()?.loading()).toBe(false)
    })
    controls()!.play()
    expect(controls()!.playing()).toBe(true)
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] })
    const graph = keyGraphGains(lent)
    expect(graph).toHaveLength(4)

    unmount()
    const duringTheFade = letGo(graph)
    // The clock stands where the song started: 40 ms until the stems set off,
    // 30 in, 50 out, 30 of slack (stem-gain.ts).
    vi.advanceTimersByTime(150)

    expect({ duringTheFade, afterIt: letGo(graph) }).toEqual({
      duringTheFade: [false, false, false, false],
      afterIt: [true, true, true, true],
    })
    expect(lent.close).not.toHaveBeenCalled()
  })

  it('lets the key graph go at once when nothing was playing', async () => {
    const { host, lent, controls } = hosting()
    const unmount = mountHosted(host)
    await waitFor(() => {
      expect(controls()?.loading()).toBe(false)
    })
    const graph = keyGraphGains(lent)

    unmount()

    expect(letGo(graph)).toEqual([true, true, true, true])
  })
})

describe('a mixer on a context of its own', () => {
  // Nothing lends it one outside the room, so it closes the context on the
  // way out. The nodes go with it; the key graph's timers do not, so the mixer
  // lets the graph go itself.
  it('closes the context and lets its key graph go', () => {
    const { unmount } = render(() => (
      <StemMixer
        stems={{
          vocal: '/karaoke/examples/goodbye-to-spring/vocal.m4a',
          instrumental: '/karaoke/examples/goodbye-to-spring/instrumental.m4a',
        }}
        sessionId="own-context"
        songTitle="Goodbye to Spring"
        preset="performance"
        showStageSettings={false}
        practiceMode="full"
        requestedStems={{ vocal: true, instrumental: true }}
      />
    ))
    expect(owned).toHaveLength(1)
    const graph = keyGraphGains(owned[0])

    unmount()

    expect({
      closed: owned[0].close.mock.calls.length,
      keyGraph: letGo(graph),
    }).toEqual({ closed: 1, keyGraph: [true, true, true, true] })
  })
})

describe('a song the room cannot play on this phone', () => {
  // A WKWebView with no WebCodecs AudioDecoder cannot stream, and the room
  // refuses a song it would have to decode whole (review item 3). Loading it
  // again lands on the same refusal, so the card offers no "Try again".
  it('says why, and offers no Try again', async () => {
    streams.decoder = false
    vi.stubGlobal('fetch', async () => ({
      ok: false,
      status: 0,
      body: null,
      headers: new Headers(),
      // Past the 12 MiB a stem the room still decodes whole (stem-memory.ts).
      arrayBuffer: async () => new ArrayBuffer(16 * 1024 * 1024),
    }))
    const { host } = hosting()
    mountHosted(host)

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain(
      'This song is too big for this phone to play in one piece.',
    )
    expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull()
  })

  // The card covers the stage, and the stage's song line is the room's only
  // way to its library: the singer was left with a message and no way on
  // (owner, mp-v0.8.41). The card offers another song itself.
  it("offers another song, which opens the room's library", async () => {
    streams.decoder = false
    vi.stubGlobal('fetch', async () => ({
      ok: false,
      status: 0,
      body: null,
      headers: new Headers(),
      arrayBuffer: async () => new ArrayBuffer(16 * 1024 * 1024),
    }))
    const { host } = hosting()
    mountHosted(host)

    await screen.findByRole('alert')
    fireEvent.click(screen.getByRole('button', { name: 'Choose another song' }))

    expect(host.stage.onOpenLibrary).toHaveBeenCalledTimes(1)
    // A store build has no Developer screen, so no way to its switches.
    expect(
      screen.queryByRole('button', { name: 'Karaoke audio settings' }),
    ).toBeNull()
  })

  // A test build has the switches that change the answer, on its Developer
  // screen: the card opens it at Karaoke audio.
  it('offers the Karaoke audio switches where the shell has a Developer screen', async () => {
    streams.decoder = false
    vi.stubGlobal('fetch', async () => ({
      ok: false,
      status: 0,
      body: null,
      headers: new Headers(),
      arrayBuffer: async () => new ArrayBuffer(16 * 1024 * 1024),
    }))
    const openDeveloperSection = vi.fn()
    const unregister = registerShellApi({
      pushSettings: vi.fn(),
      openDeveloperSection,
    })
    try {
      const { host } = hosting()
      mountHosted(host)

      await screen.findByRole('alert')
      fireEvent.click(
        screen.getByRole('button', { name: 'Karaoke audio settings' }),
      )

      expect(openDeveloperSection).toHaveBeenCalledWith('karaoke-audio')
    } finally {
      unregister()
    }
  })

  it('offers no switches for a load that failed on the network', async () => {
    vi.stubGlobal('fetch', async () =>
      Promise.reject(new TypeError('Failed to fetch')),
    )
    const unregister = registerShellApi({
      pushSettings: vi.fn(),
      openDeveloperSection: vi.fn(),
    })
    try {
      const { host } = hosting()
      mountHosted(host)

      await screen.findByRole('alert')

      expect(
        screen.queryByRole('button', { name: 'Karaoke audio settings' }),
      ).toBeNull()
      expect(
        screen.getByRole('button', { name: 'Choose another song' }),
      ).not.toBeNull()
    } finally {
      unregister()
    }
  })

  it('still offers Try again for a load that can succeed next time', async () => {
    vi.stubGlobal('fetch', async () =>
      Promise.reject(new TypeError('Failed to fetch')),
    )
    const { host } = hosting()
    mountHosted(host)

    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('Stems could not be loaded.')
    expect(screen.getByRole('button', { name: 'Try again' })).not.toBeNull()
  })
})

// ── "Nothing in the Dark", as the bundle ships it ────────────────────────
//
// It ends a line on "dark" at 113.23 s and holds it to about 114 s; the next
// line starts at 125.36 s.

/** The bundle's examples, from the repository root vitest runs in. */
const EXAMPLES = 'apps/mercurypitch/native-only/karaoke/examples'
const SONG = 'nothing-in-the-dark'
/** Half a second into the held "dark". */
const AT = 113.8
/** The line sung at `AT`. */
const DARK_LINE = 'Try to see it all but there is nothing in the dark'

async function seedTheExample(): Promise<string> {
  const { readFileSync } = await import('node:fs')
  const { resolve } = await import('node:path')
  const file = (path: string) => resolve(process.cwd(), EXAMPLES, path)
  const manifest = JSON.parse(readFileSync(file('manifest.json'), 'utf8')) as {
    songs: { slug: string; notes?: string }[]
  }
  const song = manifest.songs.find((s) => s.slug === SONG)!
  const notesBytes = readFileSync(file(`${SONG}/notes.json`))
  vi.stubGlobal('fetch', async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : String(input)
    if (url === song.notes) {
      return new Response(new Uint8Array(notesBytes), { status: 200 })
    }
    return {
      ok: false,
      status: 0,
      body: null,
      headers: new Headers(),
      arrayBuffer: async () => new ArrayBuffer(64),
    }
  })
  const { demoSessionId, seedDemoLyrics } =
    await import('@/features/karaoke-night/demo-song')
  const { seedBundledNotes } =
    await import('@/features/karaoke-night/bundled-notes')
  const { loadPitchAnalysisFromDbStrict } =
    await import('@/db/services/session-pitch-analysis-service')
  await seedDemoLyrics(song as Parameters<typeof seedDemoLyrics>[0])
  // False once an earlier test in this file has stored them: either way,
  // the notes must be there.
  await seedBundledNotes(song as Parameters<typeof seedBundledNotes>[0])
  expect(
    await loadPitchAnalysisFromDbStrict(demoSessionId(SONG)),
  ).not.toBeNull()
  return demoSessionId(SONG)
}

/** The example on a hosted mixer, loaded, with its lyrics on the stage. */
async function mountTheExample(): Promise<() => HostedMixerControls> {
  const sessionId = await seedTheExample()
  const { host, controls } = hosting()
  render(() => (
    <StemMixer
      stems={{
        vocal: `/karaoke/examples/${SONG}/vocal.m4a`,
        instrumental: `/karaoke/examples/${SONG}/instrumental.m4a`,
      }}
      sessionId={sessionId}
      songTitle="Nothing in the Dark"
      preset="performance"
      showStageSettings={false}
      practiceMode="full"
      requestedStems={{ vocal: true, instrumental: true }}
      karaokeReferenceVocal
      hosted={host}
    />
  ))
  await waitFor(() => {
    expect(controls()?.hasNotes()).toBe(true)
    expect(controls()!.loading()).toBe(false)
    expect(controls()!.duration()).toBeGreaterThan(AT)
    expect(screen.getByTestId('karaoke-lyrics').textContent).toContain(
      'nothing in the dark',
    )
  })
  return () => controls()!
}

/** The stage's current line: its words, and the sweep on the active one. */
function stageLine(): { text: string; sweep: string | null } | null {
  const lyrics = screen.getByTestId('karaoke-lyrics')
  const current = [...lyrics.querySelectorAll('p')].find((p) =>
    [...p.classList].some((c) => c.includes('current')),
  )
  if (current === undefined) return null
  const swept = [...current.querySelectorAll('span')].find(
    (span) => span.style.getPropertyValue('--sweep') !== '',
  )
  return {
    text: (current.textContent ?? '').trim(),
    sweep: swept?.style.getPropertyValue('--sweep') ?? null,
  }
}

/** Frames that arrive, which this suite's never do (setup-common.ts). */
function letFramesRun(): void {
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) =>
    setTimeout(() => cb(performance.now()), 0),
  )
}

// ── A held last word, lit for as long as it is held ──────────────────────
//
// The example ships only word starts for the line that ends on "dark", so
// the end comes from the notes it ships with (bundled-notes.ts) and the
// sung-end rule (lyric-sung-end.ts). Both the stage and the small window
// must sweep "dark" across the held note: not across the eleven silent
// seconds after it, and not in a third of a second.
describe('a held last word in the room', () => {
  it('sweeps "dark" across the held note, on the stage and in the window', async () => {
    const controls = await mountTheExample()
    // About the sweep, not the seek: frames arrive, as on a phone in front.
    letFramesRun()
    controls().seek(AT)
    expect(controls().elapsed()).toBe(AT)

    // The held note ends at 114.015 s (the notes' own analysis); the sung
    // end adds the release tail, so "dark" runs 113.23 s to 114.365 s.
    const expected = (AT - 113.23) / (114.0154 + 0.35 - 113.23)
    await waitFor(() => {
      const glance = controls().lyricGlance()
      expect(glance.words.at(-1)).toBe('dark')
      expect(glance.current).toBe(DARK_LINE)
      expect(glance.sungUpTo).toBe(10)
      expect(glance.sweep).toBeCloseTo(expected, 2)
    })
    await waitFor(() => {
      const line = stageLine()
      expect(line?.text).toBe(DARK_LINE)
      expect(line?.sweep).toBe(`${(expected * 100).toFixed(1)}%`)
    })
  })
})

// ── A seek the room asks for lands as a tapped line does ─────────────────
//
// The room seeks the mixer for the system's progress bar: the notification
// and the shade on Android, the lock screen. The app is usually behind
// another one then, where no frame comes to find the new line, and the
// singer may have scrolled the lyrics away just before. A tapped line copes
// with both, and so must this.
describe('a seek the room asks for', () => {
  it('finds the line it lands on without waiting for a frame', async () => {
    const controls = await mountTheExample()

    controls().seek(AT)

    // No frame has run: none ever does in this suite.
    expect(controls().lyricGlance().current).toBe(DARK_LINE)
    expect(stageLine()?.text).toBe(DARK_LINE)
  })

  it('puts that line back in the middle, after the singer scrolled away', async () => {
    const controls = await mountTheExample()
    // Frames arrive here, so only the scroll is under test.
    letFramesRun()
    fireEvent.wheel(screen.getByTestId('karaoke-lyrics'))
    const centre = vi.mocked(Element.prototype.scrollIntoView)
    centre.mockClear()

    controls().seek(AT)

    await waitFor(() => {
      const centred = centre.mock.contexts.map((line) =>
        ((line as HTMLElement).textContent ?? '').trim(),
      )
      expect(centred).toContain(DARK_LINE)
    })
  })
})

// ── A start the room takes back ──────────────────────────────────────────
//
// Asked to (autoPlay), the mixer starts a song by itself a moment after it
// has loaded. The room can take that back within the moment: its Find by
// singing opening over a song that has just loaded. A start the room no
// longer wants must not happen under the sheet.
describe('a start the room takes back', () => {
  beforeEach(() => {
    // The silent clip a press of play starts, which jsdom cannot play.
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
  })

  /**
   * A hosted mixer asked to start by itself. Taken back, the ask is
   * withdrawn as the song loads, just after the mixer has set its start up.
   */
  function mountStarting(
    takenBack: boolean,
  ): Accessor<HostedMixerControls | null> {
    const [autoPlay, setAutoPlay] = createSignal(true)
    const [attached, setAttached] = createSignal<HostedMixerControls | null>(
      null,
    )
    const { host } = hosting({ attach: setAttached })
    render(() => {
      createEffect(() => {
        const controls = attached()
        if (!takenBack || controls === null || controls.loading()) return
        // A microtask later, so the mixer's own effect has run by then.
        queueMicrotask(() => setAutoPlay(false))
      })
      return (
        <StemMixer
          stems={{
            vocal: '/karaoke/examples/goodbye-to-spring/vocal.m4a',
            instrumental:
              '/karaoke/examples/goodbye-to-spring/instrumental.m4a',
          }}
          sessionId="karaoke-night-demo"
          songTitle="Goodbye to Spring"
          preset="performance"
          showStageSettings={false}
          practiceMode="full"
          requestedStems={{ vocal: true, instrumental: true }}
          autoPlay={autoPlay()}
          hosted={host}
        />
      )
    })
    return attached
  }

  it('starts a song by itself once it has loaded', async () => {
    const controls = mountStarting(false)

    await waitFor(() => {
      expect(controls()?.playing()).toBe(true)
    })
  })

  it('does not start one the room took back once it had loaded', async () => {
    const controls = mountStarting(true)
    await waitFor(() => {
      expect(controls()?.loading()).toBe(false)
    })

    // Well past the moment the start was due.
    await new Promise((resolve) => {
      setTimeout(resolve, 400)
    })
    expect(controls()!.playing()).toBe(false)
  })
})

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ClientMessage, PublicItem } from '../src/protocol'
import type { Mp4Sound } from './mp4-sound'
import { createOriginal } from './tv-original'
import { createSongPlayer } from './tv-song'

let soundEnded: (() => void) | null = null

const VOICE: Mp4Sound = {
  type: 'audio/mp4',
  seconds: 60,
  rate: 48000,
  startsAt: 0,
  frameSeconds: 0.02,
  frames: 3000,
  opening: () => new Uint8Array(1),
  fragment: () => new Uint8Array(1),
  adts: () => new Uint8Array(1),
}

const QUIET = {
  onReady: () => undefined,
  onPlaying: () => undefined,
  onPaused: () => undefined,
  onEnded: () => undefined,
  onRefused: () => undefined,
  onFailed: () => undefined,
  onNote: () => undefined,
}

const NO_PHONE_SONGS = {
  receives: true,
  songIds: () => [],
  song: () => null,
  onSignal: () => undefined,
  onRelay: () => undefined,
  onRetry: () => undefined,
  onWelcome: () => undefined,
  askAgain: () => undefined,
  follow: () => undefined,
  progress: () => null,
  trouble: () => null,
}

const NO_ORIGINAL = {
  send: () => undefined,
  onChange: () => undefined,
  onNote: () => undefined,
}

const EXAMPLE = {
  id: 'song-1',
  guestId: 'g1',
  guestName: 'Ana',
  title: 'Test',
  media: { kind: 'example', id: 'josephine' },
  arrival: 'here',
  cheers: {},
} as unknown as PublicItem

vi.mock('./mp4-sound', () => ({
  readMp4Sound: () => VOICE,
}))

vi.mock('./common', () => ({
  byId: () => ({}),
  loadScript: async () => undefined,
  randomHex: () => 'abcdef012345',
}))

vi.mock('./song-sound', () => ({
  createSongSound: (events: { onEnded(): void }) => {
    soundEnded = events.onEnded
    return {
      load: () => undefined,
      play: () => undefined,
      pause: () => undefined,
      stop: () => undefined,
      position: () => 5,
      seconds: () => 60,
      isOn: () => true,
      isRunning: () => true,
      isWaiting: () => false,
      isPaused: () => false,
      context: () => null,
      setLevel: () => undefined,
      describe: () => '',
    }
  },
}))

beforeEach(() => {
  vi.useFakeTimers()
  soundEnded = null
  vi.stubGlobal('window', {
    ...globalThis,
    PartyStage: {
      start: async () => ({
        song: () => true,
        frame: () => undefined,
        hear: () => undefined,
        listen: () => undefined,
        score: () => null,
        finish: () => ({ voice: 'few', line: 'voice end: 0' }),
        print: () => ({ points: [], faces: [] }),
        idle: () => undefined,
        describe: () => '',
      }),
    },
    AudioContext: function () {},
    setTimeout: globalThis.setTimeout.bind(globalThis),
    clearTimeout: globalThis.clearTimeout.bind(globalThis),
    setInterval: globalThis.setInterval.bind(globalThis),
    clearInterval: globalThis.clearInterval.bind(globalThis),
  })
  vi.stubGlobal('AudioContext', function () {})
  vi.stubGlobal('fetch', async () => ({
    ok: true,
    json: async () => ({ v: 1, kind: 'song', notes: [], lyrics: [] }),
    arrayBuffer: async () => new ArrayBuffer(1),
  }))
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('the notes a TV sends with ?debug=1', () => {
  it('don’t say which song’s file failed', async () => {
    vi.stubGlobal('fetch', async () => ({ ok: false, status: 404 }))
    const notes: string[] = []
    const player = createSongPlayer(
      { ...QUIET, onNote: (line) => notes.push(line) },
      NO_PHONE_SONGS,
      createOriginal(NO_ORIGINAL),
      () => undefined,
      () => undefined,
    )
    player.prepare(EXAMPLE)
    await vi.advanceTimersByTimeAsync(50)
    expect(notes).toEqual(['song file: Error: HTTP 404'])
    player.stop()
  })
})

describe('song ending while the original-singer slider is open', () => {
  it('closes the slider and flushes its pending level immediately when the song ends', async () => {
    const sent: ClientMessage[] = []
    let endedCalls = 0
    const original = createOriginal({
      ...NO_ORIGINAL,
      send: (message) => sent.push(message),
    })
    const player = createSongPlayer(
      {
        ...QUIET,
        onEnded: () => {
          endedCalls += 1
        },
      },
      NO_PHONE_SONGS,
      original,
      () => undefined,
      () => undefined,
    )
    player.prepare(EXAMPLE)
    await vi.advanceTimersByTimeAsync(50)
    player.load(EXAMPLE)
    // What the phones' line is drawn from.
    expect(player.spot()).toEqual({ at: 5, of: 60 })
    await vi.advanceTimersByTimeAsync(150)
    expect(original.view().here).toBe(true)

    // Open slider and step rapidly so 80 is queued inside the 350 ms cooldown.
    original.act('slide') // 50
    original.act('louder') // 60 (sent)
    original.act('louder') // 70 (queued)
    original.act('louder') // 80 (queued)
    expect(original.view()).toMatchObject({
      on: true,
      level: 80,
      hasArrows: true,
    })

    // Song audio finishes before the server replies with the next state.
    soundEnded?.()

    expect(endedCalls).toBe(1)
    expect(original.view()).toMatchObject({
      on: true,
      level: 80,
      hasArrows: false,
    })
    expect(sent[sent.length - 1]).toMatchObject({
      t: 'original',
      on: true,
      level: 80,
    })
    player.stop()
  })
})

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

describe('song ending while the original-singer slider is open', () => {
  it('closes the slider and flushes its pending level immediately when the song ends', async () => {
    const sent: ClientMessage[] = []
    let endedCalls = 0
    const original = createOriginal({
      send: (message) => sent.push(message),
      onChange: () => undefined,
      onNote: () => undefined,
    })
    const player = createSongPlayer(
      {
        onReady: () => undefined,
        onPlaying: () => undefined,
        onPaused: () => undefined,
        onEnded: () => {
          endedCalls += 1
        },
        onRefused: () => undefined,
        onFailed: () => undefined,
        onNote: () => undefined,
      },
      {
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
      },
      original,
      () => undefined,
      () => undefined,
    )
    const item = {
      id: 'song-1',
      guestId: 'g1',
      guestName: 'Ana',
      title: 'Test',
      media: { kind: 'example', id: 'josephine' },
      arrival: 'here',
      cheers: {},
    } as unknown as PublicItem

    player.prepare(item)
    await vi.advanceTimersByTimeAsync(50)
    player.load(item)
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

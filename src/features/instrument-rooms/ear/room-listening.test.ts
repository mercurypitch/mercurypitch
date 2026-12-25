// When a room asks for the microphone, when it lets go, and what the speaker
// may play in between.
import { createRoot, createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as MicManagerModule from '@/lib/mic-manager'

type Listener = (state: { active: boolean; consumers: string[] }) => void

const mic = vi.hoisted(() => ({
  refuses: false,
  holds: [] as string[],
  asked: 0,
  listeners: new Set<Listener>(),
}))
vi.mock('@/lib/mic-manager', async (importOriginal) => ({
  ...(await importOriginal<typeof MicManagerModule>()),
  micManager: {
    acquire: (id: string) => {
      mic.asked += 1
      if (mic.refuses)
        return Promise.reject({ kind: 'permission-denied', message: '' })
      mic.holds.push(id)
      return Promise.resolve({
        getAudioTracks: () => [{ getSettings: () => ({ deviceId: 'in' }) }],
      })
    },
    release: (id: string) => {
      mic.holds = mic.holds.filter((one) => one !== id)
    },
    subscribe: (listener: Listener) => {
      mic.listeners.add(listener)
      return () => mic.listeners.delete(listener)
    },
  },
}))
vi.mock('@/lib/guitar/guitar-input-node', () => ({
  connectGuitarInputWorklet: () => Promise.resolve(null),
}))

import { setAudioRouteForTests } from '@/stores/audio-route-store'
import type { RoomRun } from '../run/room-run'
import type { RoomListening } from './room-listening'
import { createRoomListening } from './room-listening'

const node = () => ({
  connect: () => undefined,
  disconnect: () => undefined,
  frequencyBinCount: 8,
})
const clock = () =>
  ({
    sampleRate: 48_000,
    currentTime: 1,
    createMediaStreamSource: node,
    createAnalyser: node,
  }) as unknown as AudioContext

let context: AudioContext
let listening: RoomListening
let setOnStage: (on: boolean) => void
let setFollows: (on: boolean) => void
let close: () => void
const run = {
  wake: () => Promise.resolve(true),
  context: () => context,
  phase: () => 'playing',
} as unknown as RoomRun

beforeEach(() => {
  mic.refuses = false
  mic.holds = []
  mic.asked = 0
  mic.listeners.clear()
  context = clock()
  createRoot((dispose) => {
    const [onStage, stage] = createSignal(true)
    const [follows, follow] = createSignal(true)
    setOnStage = stage
    setFollows = follow
    close = dispose
    listening = createRoomListening({
      id: 'test-room',
      wanted: createSignal(true),
      onStage,
      follows,
    })
  })
})
afterEach(() => {
  close()
  setAudioRouteForTests(null)
})

describe('the microphone', () => {
  it('is asked for as a song starts, once, and not before', async () => {
    expect(mic.asked).toBe(0)
    await listening.beforePlay(run)
    expect(listening.listening()).toBe(true)
    expect(listening.beforePlay(run)).toBeNull()
    expect(mic.asked).toBe(1)
  })

  it('is let go when the stage is left', async () => {
    await listening.beforePlay(run)
    setOnStage(false)
    expect(mic.holds).toEqual([])
    expect(listening.listening()).toBe(false)
  })

  it('is not asked for again on this stage once refused', async () => {
    mic.refuses = true
    await listening.beforePlay(run)
    expect(listening.ear.why()).toBe('permission-denied')
    expect(listening.beforePlay(run)).toBeNull()
    expect(mic.asked).toBe(1)
    setOnStage(false)
    setOnStage(true)
    await listening.beforePlay(run)
    expect(mic.asked).toBe(2)
  })

  it('stops and starts at its button', async () => {
    await listening.beforePlay(run)
    listening.toggle(run)
    expect(mic.holds).toEqual([])
    expect(listening.beforePlay(run)).toBeNull()
    listening.toggle(run)
    await listening.beforePlay(run)
    expect(listening.listening()).toBe(true)
  })

  it('stays shut for a song it cannot follow, and opens when it can', async () => {
    setFollows(false)
    expect(listening.beforePlay(run)).toBeNull()
    setFollows(true)
    await vi.waitFor(() => expect(listening.listening()).toBe(true))
  })

  it('moves to the new clock when the output changes', async () => {
    await listening.beforePlay(run)
    const before = listening.ear.open()
    context = clock()
    await listening.beforePlay(run)
    expect(listening.ear.open()).not.toBe(before)
    expect(mic.holds).toHaveLength(1)
  })

  it('is given up when another tab takes it, and its button says so', async () => {
    await listening.beforePlay(run)
    expect(listening.isOn(run)).toBe(true)
    for (const tell of mic.listeners) tell({ active: true, consumers: [] })
    expect(listening.listening()).toBe(false)
    expect(listening.isOn(run)).toBe(false)
    // One press has it back.
    listening.toggle(run)
    await vi.waitFor(() => expect(listening.listening()).toBe(true))
  })

  it('is given up when it is unplugged', async () => {
    await listening.beforePlay(run)
    for (const tell of mic.listeners)
      tell({ active: false, consumers: [...mic.holds] })
    expect(listening.listening()).toBe(false)
    expect(mic.holds).toEqual([])
  })

  it('opens though it was stopped and started again while it was opening', async () => {
    const opening = listening.beforePlay(run)
    await Promise.resolve()
    listening.toggle(run)
    listening.toggle(run)
    await opening
    expect(listening.listening()).toBe(true)
    expect(mic.holds).toHaveLength(1)
  })

  it('is not held when the sound cannot take it in', async () => {
    context.createMediaStreamSource = () => {
      throw new Error('closed')
    }
    await listening.beforePlay(run)
    expect(listening.ear.state()).toBe('shut')
    expect(mic.holds).toEqual([])
  })

  it('opens anew where its clock was closed', async () => {
    await listening.beforePlay(run)
    Object.assign(context, { state: 'closed' })
    const reopening = listening.beforePlay(run)
    expect(reopening).not.toBeNull()
    await reopening
    expect(mic.asked).toBe(2)
  })

  it('lets go of what opened after the stage was left', async () => {
    const opening = listening.beforePlay(run)
    setOnStage(false)
    await opening
    expect(listening.listening()).toBe(false)
    expect(mic.holds).toEqual([])
  })
})

describe('what the result says of a run', () => {
  it('is whether the room listened while it played', async () => {
    const [phase, setPhase] = createSignal('ready')
    const played = { ...run, phase } as unknown as RoomRun
    let listened = (): boolean => false
    createRoot((dispose) => {
      listened = listening.during(played)
      close = ((before) => () => {
        dispose()
        before()
      })(close)
    })
    await listening.beforePlay(played)
    setPhase('playing')
    expect(listened()).toBe(true)
    setPhase('ended')
    setOnStage(false)
    expect(listened()).toBe(true)
  })
})

describe('what the speaker plays', () => {
  it('is everything while nobody listens', () => {
    expect(listening.drumsOnly()).toBe(false)
  })

  it.each([
    ['the speaker', 'speaker', true],
    ['a television', 'airplay', true],
    ['headphones', 'headphones', false],
    ['Bluetooth', 'bluetooth', false],
  ] as const)('with the sound in %s', async (_, route, drums) => {
    setAudioRouteForTests(route)
    await listening.beforePlay(run)
    expect(listening.drumsOnly()).toBe(drums)
  })

  it('is taken for the speaker where nobody can say', async () => {
    await listening.beforePlay(run)
    expect(listening.drumsOnly()).toBe(true)
  })
})

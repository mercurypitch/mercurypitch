import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { MicEvents, PhoneMicModule } from '../client/phone-mic-api'

const mic = vi.hoisted(() => ({
  acquire: vi.fn(async () => ({})),
  release: vi.fn(),
  subscribe: () => () => undefined,
}))
vi.mock('@/lib/mic-manager', () => ({ micManager: mic }))
const voices = vi.hoisted(() => ({
  createF0Stream: vi.fn(() => ({
    startTask: () => undefined,
    dispose: () => undefined,
    latestLevel: () => 0.1,
    latestSmoothed: () => ({ t: 1, f0: 440, conf: 0.9 }),
  })),
}))
vi.mock('@/lib/pitch-f0-stream', () => voices)

const channel = {
  readyState: 'open',
  bufferedAmount: 0,
  sent: [] as string[],
  onopen: null as (() => void) | null,
  onclose: null as (() => void) | null,
  send(word: string) {
    this.sent.push(word)
  },
}
const links = vi.fn(function () {
  return {
    createDataChannel: () => channel,
    createOffer: () => new Promise(() => undefined),
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    close: () => undefined,
  }
})
const events: MicEvents = {
  onSignal: () => undefined,
  onNoWay: () => undefined,
  onLink: () => undefined,
  onWay: () => undefined,
  onLevel: () => undefined,
  onStopped: vi.fn(),
}
/** The page's sound, which comes on when the test says so. */
let comesOn: () => void
const sound = {
  resume: () => new Promise<void>((resolve) => (comesOn = resolve)),
  close: async () => undefined,
} as unknown as AudioContext
let listen: PhoneMicModule['listen']
const settle = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 0))

beforeEach(async () => {
  vi.clearAllMocks()
  channel.sent = []
  vi.stubGlobal('window', globalThis)
  vi.stubGlobal('RTCPeerConnection', links)
  await import('./phone-mic')
  listen = (window.PartyPhoneMic as PhoneMicModule).listen
})
afterEach(() => vi.unstubAllGlobals())

it('looks for the TV once it hears', async () => {
  const phone = listen(sound, events, false)
  await settle()
  expect(links).not.toHaveBeenCalled()
  comesOn()
  await settle()
  expect(links).toHaveBeenCalledOnce()
  phone.stop()
})

it('stays off when it was turned off just as the sound came on', async () => {
  const phone = listen(sound, events, false)
  await settle()
  phone.stop()
  comesOn()
  await settle()
  expect(voices.createF0Stream).not.toHaveBeenCalled()
  expect(links).not.toHaveBeenCalled()
  expect(mic.release).toHaveBeenCalledOnce()
  expect(events.onStopped).not.toHaveBeenCalled()
})

it('sends level with each pitch frame and sends bye when stopped by hand', async () => {
  const phone = listen(sound, events, false)
  await settle()
  comesOn()
  await settle()
  await new Promise((resolve) => setTimeout(resolve, 45))
  phone.stop()
  expect(channel.sent.some((word) => word === 'bye')).toBe(true)
  const pitch = channel.sent.find((word) => word.startsWith('['))
  expect(pitch).toBeDefined()
  const parts = JSON.parse(pitch ?? '[]') as number[]
  expect(parts).toHaveLength(3)
  expect(parts[2]).toBeGreaterThan(0.5)
})

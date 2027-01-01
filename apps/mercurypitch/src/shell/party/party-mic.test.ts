// ============================================================
// The phone as the microphone: on by a tap, off with its song
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { MicEvents } from '../../../../../workers/party-worker/client/phone-mic-api'
import { FakeSocket, item, ME, OTHER, settle, state, stubServer, } from './party.test-fixtures'
import { micLevel, micPhase, micTrouble, toggleMic } from './party-mic'
import { joinParty, leaveParty } from './party-session'

vi.mock('@/lib/native-build', () => ({ UVR_ORIGIN: 'https://party.example' }))
vi.mock('../../../../../workers/party-worker/stage/phone-songs', () => ({
  phoneSongs: {
    library: async () => [],
    take: async () => ({ ok: false, problem: 'not_here' }),
    songIds: () => [],
    prune: () => undefined,
    forget: () => undefined,
    send: () => null,
  },
}))

interface Opened {
  events: MicEvents
  needsRelay: boolean
  answers: string[]
  reconnected: number
  stopped: number
}
const opened = vi.hoisted(() => [] as unknown[]) as Opened[]
vi.mock('../../../../../workers/party-worker/stage/phone-mic', () => ({
  phoneMic: {
    listen: (_sound: unknown, events: MicEvents, needsRelay: boolean) => {
      const mic: Opened = {
        events,
        needsRelay,
        answers: [],
        reconnected: 0,
        stopped: 0,
      }
      opened.push(mic)
      return {
        onAnswer: (sdp: string) => mic.answers.push(sdp),
        onRelay: () => undefined,
        reconnect: () => {
          mic.reconnected += 1
        },
        print: () => ({ points: [], faces: [] }),
        stop: () => {
          mic.stopped += 1
        },
      }
    },
  },
}))

/** Every sound the taps made, and whether it was closed again. */
const sounds: { closed: boolean }[] = []
class FakeAudio {
  closed = false
  constructor() {
    sounds.push(this)
  }
  async resume(): Promise<void> {}
  async close(): Promise<void> {
    this.closed = true
  }
}

let socket: FakeSocket
const room = (over: Parameters<typeof state>[0]): void =>
  socket.says({ t: 'state', s: state(over) })

beforeEach(async () => {
  localStorage.clear()
  opened.length = 0
  sounds.length = 0
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  stubServer()
  vi.stubGlobal('AudioContext', FakeAudio)
  await joinParty('ABCD-2345', 'Ana')
  socket = FakeSocket.last
  socket.open()
  socket.says({ t: 'welcome', role: 'guest', guestId: ME, api: '' })
  room({ current: item('a') })
})

afterEach(() => {
  leaveParty()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('the microphone', () => {
  it('makes its sound in the tap, and is on once the TV hears it', async () => {
    toggleMic()
    expect(sounds).toHaveLength(1)
    expect(micPhase()).toBe('opening')
    await settle()
    expect(micPhase()).toBe('joining')

    opened[0].events.onSignal('offer', 1)
    expect(socket.heard('voice')[0]).toMatchObject({
      itemId: 'a',
      n: 1,
      sdp: 'offer',
    })
    socket.says({ t: 'voice', itemId: 'a', n: 1, sdp: 'answer' })
    expect(opened[0].answers).toEqual(['answer'])
    opened[0].events.onLink(true)
    opened[0].events.onLevel(0.4)
    expect([micPhase(), micLevel()]).toEqual(['on', 0.4])
  })

  it('closes with its song, and on a second tap', async () => {
    toggleMic()
    await settle()
    room({ current: item('b', { guestId: OTHER }) })
    expect([micPhase(), opened[0].stopped]).toEqual(['off', 1])

    room({ current: item('c') })
    toggleMic()
    await settle()
    toggleMic()
    expect([micPhase(), opened[1].stopped]).toEqual(['off', 1])
  })

  it('never opens for a song that left while it was being loaded', async () => {
    toggleMic()
    room({ current: null })
    await settle()

    expect(opened).toEqual([])
    expect(micPhase()).toBe('off')
    expect(sounds.every((sound) => sound.closed)).toBe(true)
  })

  it('stays shut on somebody else’s song', () => {
    room({ current: item('b', { guestId: OTHER }) })
    toggleMic()

    expect([micPhase(), sounds.length]).toEqual(['off', 0])
  })

  it('says why it stopped, for the song it stopped with', async () => {
    toggleMic()
    await settle()
    opened[0].events.onStopped('no_tv')

    expect(micPhase()).toBe('off')
    expect(micTrouble()).toEqual({ itemId: 'a', why: 'no_tv' })
  })

  it('finds a TV that reloaded', async () => {
    toggleMic()
    await settle()
    room({ current: item('a'), tvOnline: false })
    room({ current: item('a') })

    expect(opened[0].reconnected).toBe(1)
  })

  it('starts over the relay once its last way was that', async () => {
    toggleMic()
    await settle()
    expect(opened[0].needsRelay).toBe(false)
    opened[0].events.onWay(true)
    toggleMic()
    toggleMic()
    await settle()

    expect(opened[1].needsRelay).toBe(true)
  })
})

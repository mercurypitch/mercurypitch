// ============================================================
// What goes wrong under a room, for the copy tests of its notices
// ============================================================
//
// The engines and the stores under the rooms say a few things of their own,
// over whatever screen is open: the sound that would not start, the sound
// that stopped under an open microphone, the microphone that went away, and
// the melodies, the new best and the imported song the storage would not take. Each is made
// to happen here, by its own code. The tests of the English and of the words in the
// pseudo-language both read what is said from here. The run that did not
// reach the account is held in session-save-failure.test.ts.

import { vi } from 'vitest'
import { AudioEngine } from '@/lib/audio-engine'
import { PracticeEngine } from '@/lib/practice-engine'
import { recordLeapBest, resetLeapStoreForTests } from '@/stores/leap-store'
import { flushLibrarySave, melodyStore } from '@/stores/melody-store'
import { notifications, resetNotifications } from '@/stores/notifications-store'
import { deleteMidiSong, saveMidiSong } from '@/stores/saved-midi-songs-store'

/** Every notice up, in words, then none. */
function said(): string[] {
  const words = notifications().map((note) => note.message)
  resetNotifications()
  return words
}

const settled = async (): Promise<void> => {
  for (let turn = 0; turn < 5; turn += 1) await Promise.resolve()
}

/** An engine whose sound the browser will not start. */
function blockedEngine(): AudioEngine {
  const engine = new AudioEngine()
  const param = {
    value: 0,
    setValueAtTime: () => undefined,
    linearRampToValueAtTime: () => undefined,
    exponentialRampToValueAtTime: () => undefined,
  }
  const node = () => ({
    connect: () => undefined,
    disconnect: () => undefined,
    start: () => undefined,
    stop: () => undefined,
    frequency: param,
    gain: param,
  })
  Object.assign(engine, {
    audioCtx: { currentTime: 0, createOscillator: node, createGain: node },
    metronomeGain: node(),
  })
  vi.spyOn(engine, 'init').mockResolvedValue(undefined)
  vi.spyOn(engine, 'resume').mockRejectedValue(new Error('blocked'))
  return engine
}

/** The practice engine, with its microphone open on `audio`. */
async function listening(
  audio: Partial<Record<keyof AudioEngine, unknown>> = {},
): Promise<PracticeEngine> {
  const practice = new PracticeEngine({
    init: async () => Promise.resolve(),
    resume: async () => Promise.resolve(),
    getSampleRate: () => 44_100,
    getBufferSize: () => 2048,
    startMic: async () => Promise.resolve(true),
    stopMic: () => undefined,
    isMicActive: () => true,
    onMicLost: () => () => undefined,
    getTimeData: () => new Float32Array(2048),
    ...audio,
  } as unknown as AudioEngine)
  await practice.startMic()
  return practice
}

const NO_ROOM = new DOMException('no room left', 'QuotaExceededError')

/** What is said as `save` meets a storage that throws `fault`. */
function saidOver(fault: Error, save: () => void): string[] {
  const refuse = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
    throw fault
  })
  save()
  refuse.mockRestore()
  return said()
}

const saveMelodies = (): void => {
  melodyStore.saveLibrary()
  flushLibrarySave()
}

/** What is said, by what happened. */
export const HAPPENED = {
  'a count-in click the browser blocks': async () => {
    blockedEngine().playClick()
    await settled()
    return said()
  },
  'a metronome click the browser blocks': async () => {
    blockedEngine().playMetronomeClick(true)
    await settled()
    return said()
  },
  'a drum the browser blocks': async () => {
    const engine = blockedEngine()
    // Only the notice is asked for: the drum itself has no context to sound in.
    Object.assign(engine, { audioCtx: null })
    await engine.playDrum('kick')
    return said()
  },
  'a sound that stops under an open microphone': async () => {
    let alive = true
    const practice = await listening({
      resume: async () =>
        alive ? Promise.resolve() : Promise.reject(new Error('interrupted')),
    })
    alive = false
    for (let frame = 0; frame < 10; frame += 1) practice.update()
    await settled()
    return said()
  },
  'a microphone that goes away': async () => {
    let lose = (): void => undefined
    const practice = await listening({
      onMicLost: (left: () => void) => {
        lose = left
        return () => undefined
      },
    })
    const errors: string[] = []
    practice.addCallbacks({
      onMicStateChange: (_, error) => {
        if (error !== undefined) errors.push(error)
      },
    })
    lose()
    return errors
  },
  'melodies over a full storage': async () =>
    Promise.resolve(saidOver(NO_ROOM, saveMelodies)),
  'melodies over a storage that fails': async () =>
    Promise.resolve(saidOver(new Error('the disk is gone'), saveMelodies)),
  'a new best over a full storage': async () => {
    resetLeapStoreForTests()
    const best = { landed: 5, rounds: 6, seconds: 2, at: 1 }
    const words = saidOver(NO_ROOM, () => recordLeapBest('singer', best))
    resetLeapStoreForTests()
    return Promise.resolve(words)
  },
  'an imported song over a full storage': async () => {
    let id = ''
    const words = saidOver(NO_ROOM, () => {
      const song = { bpm: 100, tracks: [] }
      id = saveMidiSong('Goodbye to Spring', song, null, []).id
    })
    // It stays in the list for as long as the app is open: not in the next
    // test's.
    deleteMidiSong(id)
    return Promise.resolve(words)
  },
} satisfies Record<string, () => Promise<string[]>>

export type Happened = keyof typeof HAPPENED

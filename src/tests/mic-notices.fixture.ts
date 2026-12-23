// ============================================================
// A microphone that did not open, for the copy tests of its notices
// ============================================================
//
// Two places tell a singer that the microphone did not open in the words the
// microphone's owner gives it (mic-errors.ts): the practice engine, for the
// Sing room and everything else that sings through it, and the Karaoke
// stage's mixer. Each is made to happen here with each error there is, so
// that the tests of the English and of the words in the pseudo-language read
// what is said from one place.

import { createRoot } from 'solid-js'
import { vi } from 'vitest'
import { usePracticeController } from '@/features/practice/usePracticeController'
import { useStemMixerMicController } from '@/features/stem-mixer/useStemMixerMicController'
import type { AudioEngine } from '@/lib/audio-engine'
import type { MicError } from '@/lib/mic-errors'
import { classifyError, heldElsewhere, NO_CAPTURE, superseded, } from '@/lib/mic-errors'
import { micManager } from '@/lib/mic-manager'
import type { PlaybackRuntime } from '@/lib/playback-runtime'
import { PracticeEngine } from '@/lib/practice-engine'
import { notifications, resetNotifications } from '@/stores/notifications-store'

const named = (name: string, message = ''): MicError =>
  classifyError({ name, message })

/** Every way a microphone does not open, as mic-errors.ts gives it. */
export const FAULTS = {
  'was refused': named('NotAllowedError'),
  'is in use': named('NotReadableError'),
  'is not there': named('NotFoundError'),
  'cannot be asked for': named(NO_CAPTURE),
  'failed with the words of the browser': named('OddError', 'Odd words'),
  'failed with no words': named('OddError'),
  'is held in another tab': heldElsewhere(),
  'was let go before it opened': superseded(),
} satisfies Record<string, MicError>

export type Fault = keyof typeof FAULTS

/** Every notice up, in words, then none. */
function said(): string[] {
  const words = notifications().map((note) => note.message)
  resetNotifications()
  return words
}

/** The practice controller over an engine whose microphone opens so. */
async function singOver(
  startMic: () => Promise<boolean>,
  after: (lose: () => void) => void = () => undefined,
): Promise<string[]> {
  vi.stubGlobal('requestAnimationFrame', () => 0)
  vi.stubGlobal('cancelAnimationFrame', () => undefined)
  let lose = (): void => undefined
  const audioEngine = {
    init: async () => Promise.resolve(),
    resume: async () => Promise.resolve(),
    getSampleRate: () => 44_100,
    getBufferSize: () => 2048,
    startMic,
    onMicLost: (left: () => void) => {
      lose = left
      return () => undefined
    },
    micConsumerId: 'audio-engine-1',
  } as unknown as AudioEngine
  const practiceEngine = new PracticeEngine(audioEngine)
  const dispose = createRoot((disposeRoot) => {
    usePracticeController({
      audioEngine,
      practiceEngine,
      playbackRuntime: {
        on: () => undefined,
        getCurrentBeat: () => 0,
      } as unknown as PlaybackRuntime,
      recording: { processPitchFrame: () => undefined } as never,
      isPlaying: () => false,
      isPaused: () => false,
      editorIsPlaying: () => false,
      singingOnScreen: () => false,
    })
    return disposeRoot
  })
  await practiceEngine.startMic()
  after(() => lose())
  dispose()
  vi.unstubAllGlobals()
  return said()
}

/** What is said where the practice engine's microphone meets `error`. */
export async function practiceSays(error: MicError | null): Promise<string[]> {
  const asked = vi.spyOn(micManager, 'getError').mockReturnValue(error)
  const words = await singOver(async () => Promise.resolve(false))
  asked.mockRestore()
  return words
}

/** What is said where opening it threw, before any microphone was asked for. */
export const practiceSaysOfThrow = async (thrown: unknown): Promise<string[]> =>
  singOver(async () => Promise.reject(thrown))

/** What is said where the microphone went away while it was open. */
export const practiceSaysOfLoss = async (): Promise<string[]> =>
  singOver(
    async () => Promise.resolve(true),
    (lose) => lose(),
  )

/** What the Karaoke stage's microphone says of `error`: a line it keeps. */
export async function stageSays(error: unknown): Promise<string> {
  const asked = vi.spyOn(micManager, 'acquire').mockRejectedValue(error)
  const words = await createRoot(async (dispose) => {
    const mic = useStemMixerMicController({
      getAudioCtx: () => ({ sampleRate: 48_000 }) as AudioContext,
      ensureAudioCtx: () => ({ sampleRate: 48_000 }) as AudioContext,
    })
    await mic.toggleMic()
    const line = mic.micError()
    dispose()
    return line
  })
  asked.mockRestore()
  return words
}

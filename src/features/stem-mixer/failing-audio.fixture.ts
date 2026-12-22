// ============================================================
// The microphone and the key engine, failed by hand, for copy tests
// ============================================================
//
// What the mixer says of either is read by taking it away as the system
// would. A test puts these in place of the two modules:
//
//   vi.mock('@/lib/mic-manager', async () => import('./failing-audio.fixture'))
//   vi.mock('./stem-key-control', async (importOriginal) => {
//     const { failingKeys } = await import('./failing-audio.fixture')
//     return failingKeys(await importOriginal())
//   })
//
// It imports nothing of the app's, so that it can stand in for a module the
// app imports.

import { vi } from 'vitest'

type Listener = (state: unknown) => void
const listeners = new Set<Listener>()
let stream: MediaStream | null = null

/** Stands in for the app's one microphone, the export of the same name. */
export const micManager = {
  acquire: vi.fn(),
  release: vi.fn(),
  getStream: () => stream,
  getResolvedDevice: () => null,
  getPreferredDevice: () => null,
  subscribe: (listener: Listener) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}

/** The next press of the mic button meets a microphone, or a refusal. */
export function nextMic(gives: 'a stream' | 'nothing'): void {
  stream = gives === 'a stream' ? ({} as MediaStream) : null
  if (stream === null) micManager.acquire.mockRejectedValueOnce(undefined)
  else micManager.acquire.mockResolvedValueOnce(stream)
}

/** The system takes the microphone away, with `consumer` still holding it. */
export function loseMic(consumer: string): void {
  stream = null
  const state = {
    active: false,
    error: null,
    consumers: [consumer],
    blockedBy: null,
  }
  for (const tell of listeners) tell(state)
}

type Fail = { onUnavailable: (error: unknown) => void }
let fail = (): void => undefined

/** The key engine's module, with the engine of the last song failable. */
export function failingKeys<T>(actual: T): T {
  const { createStemKeyControl: create } = actual as {
    createStemKeyControl: (deps: Fail) => unknown
  }
  return {
    ...actual,
    createStemKeyControl: (deps: Fail) => {
      fail = () => deps.onUnavailable(new Error('no worklet'))
      return create(deps)
    },
  }
}

/** The key engine of the song made last fails to load. */
export const loseKeys = (): void => fail()

// ============================================================
// A device that imports songs, for the tests of the import's words
// ============================================================
//
// The checks, the queue and the session store in these tests are the app's
// own, over a disk in memory, so a test reads what they say and what they
// keep. What stands outside them answers by hand: the server a song is sent
// to, how long a song is, and the room left on the device. The tests of the
// English and of the words in the pseudo-language put these in the place of
// the real ones.

import { fireEvent, screen } from '@solidjs/testing-library'
import type { UvrSession } from '@/stores/uvr-store'
import { saveAllUvrSessions } from '@/stores/uvr-store'
import { InMemoryAdapter } from '@/tests/utils/in-memory-db'
import { KARAOKE_IMPORTS_KEY, resetImportQueueForTests, } from './karaoke-import-queue'

export const MB = 1024 * 1024

// ── The device ──────────────────────────────────────────────

/** Its disk, which outlives a launch of the app. */
export const disk = new InMemoryAdapter()

/** How long a song is, in seconds, by its file's name; the rest are 200. */
export const lengths = new Map<string, number | null>()

/** No room left on it, until the function this returns is called. */
export function fillDevice(): () => void {
  Object.defineProperty(navigator, 'storage', {
    configurable: true,
    value: { estimate: async () => Promise.resolve({ quota: 0, usage: 0 }) },
  })
  return () => {
    Reflect.deleteProperty(navigator, 'storage')
  }
}

/** A song's file, `bytes` long as it says itself. */
export function song(name: string, bytes = 4 * MB, type = 'audio/mpeg'): File {
  const file = new File([new Uint8Array(1)], name, { type })
  Object.defineProperty(file, 'size', { value: bytes })
  return file
}

/** A song as the session store keeps it: named, and in the state said. */
export function kept(title: string, state: Partial<UvrSession>): UvrSession {
  return {
    sessionId: title,
    status: 'idle',
    progress: 0,
    processingMode: 'server',
    originalFile: {
      name: `${title}.mp3`,
      size: 4 * MB,
      mimeType: 'audio/mpeg',
    },
    createdAt: 1,
    ...state,
  }
}

/** The songs this device has, those of `listed` in the queue, oldest first. */
export function keep(songs: readonly UvrSession[], listed = songs): void {
  saveAllUvrSessions([...songs])
  localStorage.setItem(
    KARAOKE_IMPORTS_KEY,
    JSON.stringify(listed.map((each) => each.sessionId)),
  )
  resetImportQueueForTests()
}

// ── The server ──────────────────────────────────────────────

/** A song on its way up. */
interface Send {
  readonly sessionId: string
  /** So much of it is there, from 0 to 1. */
  readonly up: (share: number) => void
  /** It is not taken: a refusal with its status, or a connection lost. */
  readonly fail: (error: unknown) => void
}

/** The songs sent so far, the last one last. */
export const sends: Send[] = []

/** What the server answers with when it does not take a song. */
export const turnedAway = (status: number): Error =>
  Object.assign(new Error(`HTTP ${status}`), { status })

interface SendOptions {
  readonly signal?: AbortSignal
  readonly onUploadProgress?: (share: number) => void
}

/** The separation pipeline, which sends a song and waits for the server. */
export const pipeline = {
  runUvrPipeline: async (
    _file: File,
    sessionId: string,
    _mode: string,
    _callbacks: unknown,
    options: SendOptions = {},
  ): Promise<void> =>
    new Promise((_, reject) => {
      options.signal?.addEventListener('abort', () => {
        reject(new DOMException('The upload was stopped.', 'AbortError'))
      })
      sends.push({
        sessionId,
        up: (share) => options.onUploadProgress?.(share),
        fail: reject,
      })
    }),
  resumeServerSession: async (): Promise<void> => Promise.resolve(),
}

// ── The singer ──────────────────────────────────────────────

/** Songs picked in Files, for the import on the screen. */
export function pick(...files: readonly File[]): void {
  const input = screen.getByTestId('karaoke-import-input')
  Object.defineProperty(input, 'files', { configurable: true, value: files })
  fireEvent.change(input)
}

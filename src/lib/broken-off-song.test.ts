import { describe, expect, it, vi } from 'vitest'
import type { UvrSession } from '@/stores/uvr-store'
import { BROKEN_OFF_MESSAGE, brokenOffSong, holdSplitLock, splitIsRunning, } from './broken-off-song'

function song(over: Partial<UvrSession> = {}): UvrSession {
  return {
    sessionId: 'song-1',
    status: 'error',
    error: BROKEN_OFF_MESSAGE,
    progress: 12,
    processingMode: 'local',
    createdAt: 1,
    originalFile: { name: 'a.mp3', size: 1, mimeType: 'audio/mpeg' },
    ...over,
  }
}

/** Web Locks, as far as these two functions use them. */
function fakeLocks() {
  const held = new Set<string>()
  return {
    request: vi.fn(
      async (
        name: string,
        options: LockOptions,
        run: () => Promise<unknown>,
      ) => {
        // As the browser does: a taken lock is waited for, unless asked not to.
        if (held.has(name)) {
          if (options.ifAvailable !== true) return new Promise(() => {})
          return run()
        }
        held.add(name)
        try {
          return await run()
        } finally {
          held.delete(name)
        }
      },
    ),
    query: vi.fn(() =>
      Promise.resolve({ held: [...held].map((name) => ({ name })) }),
    ),
  } as unknown as LockManager
}

describe('a first song that a reload broke off', () => {
  it('is the newest one that was being split on this device', () => {
    const older = song({ sessionId: 'older', createdAt: 1 })
    const newer = song({ sessionId: 'newer', createdAt: 2 })
    expect(brokenOffSong([older, newer])?.sessionId).toBe('newer')
  })

  it('is no song that failed for another reason, or was cancelled', () => {
    expect(brokenOffSong([song({ error: 'Storage is full.' })])).toBeNull()
    expect(brokenOffSong([song({ status: 'cancelled' })])).toBeNull()
  })

  it('is not offered to somebody who has a song of their own', () => {
    const done = song({ sessionId: 'done', status: 'completed' })
    expect(brokenOffSong([song(), done])).toBeNull()
  })

  it('takes no account of the example songs', () => {
    const example = song({
      sessionId: 'karaoke-night-demo:x',
      status: 'completed',
    })
    expect(brokenOffSong([song(), example])?.sessionId).toBe('song-1')
  })
})

describe('a song that another tab is splitting', () => {
  it('is known while it runs, and no longer', async () => {
    const locks = fakeLocks()
    let finish = (): void => {}
    const run = holdSplitLock(
      'song-1',
      () => new Promise<void>((resolve) => (finish = resolve)),
      locks,
    )
    expect(await splitIsRunning('song-1', locks)).toBe(true)
    expect(await splitIsRunning('song-2', locks)).toBe(false)
    finish()
    await run
    expect(await splitIsRunning('song-1', locks)).toBe(false)
  })

  it('hands back what the run returns, and its failure', async () => {
    const locks = fakeLocks()
    await expect(holdSplitLock('a', async () => 7, locks)).resolves.toBe(7)
    await expect(
      holdSplitLock('a', () => Promise.reject(new Error('no')), locks),
    ).rejects.toThrow('no')
  })

  it('does not keep a second tab waiting that splits it too', async () => {
    const locks = fakeLocks()
    void holdSplitLock('a', () => new Promise(() => {}), locks)
    await expect(holdSplitLock('a', async () => 7, locks)).resolves.toBe(7)
  })

  it('runs all the same in a browser without locks', async () => {
    await expect(holdSplitLock('a', async () => 7, undefined)).resolves.toBe(7)
    expect(await splitIsRunning('a', undefined)).toBe(false)
  })
})
